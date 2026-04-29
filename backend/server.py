from fastapi import FastAPI, APIRouter, Depends, HTTPException, status, Response, UploadFile, File, Form
from fastapi.responses import StreamingResponse
from dotenv import load_dotenv
from starlette.middleware.cors import CORSMiddleware
from motor.motor_asyncio import AsyncIOMotorClient
import os
import logging
from pathlib import Path
from datetime import datetime
from typing import List, Optional, Dict, Any
import uuid
import httpx
import io

from pydantic import BaseModel

ROOT_DIR = Path(__file__).parent
load_dotenv(ROOT_DIR / '.env')

from models import (
    RegisterReq, LoginReq, GoogleSessionReq, AuthResponse, UserPublic,
    CV, AIProfileReq, AIExperienceReq, AICorrectReq, AIATSReq, AITranslateReq, AIJobMatchReq
)
from auth import hash_password, verify_password, create_token, get_current_user_id
from llm_service import (
    generate_profile, generate_experience, correct_text,
    ats_analyze, translate_cv, jobmatch
)
from pdf_service import cv_to_pdf

# MongoDB connection
mongo_url = os.environ['MONGO_URL']
client = AsyncIOMotorClient(mongo_url)
db = client[os.environ['DB_NAME']]

# Create the main app without a prefix
app = FastAPI(title='easyCV API')
api_router = APIRouter(prefix='/api')


# ----------- Health -----------
@api_router.get('/')
async def root():
    return {'message': 'easyCV API', 'status': 'ok'}


@api_router.get('/health')
async def health():
    return {'ok': True, 'time': datetime.utcnow().isoformat()}


# ----------- Auth -----------
def _public_user(doc) -> UserPublic:
    return UserPublic(id=doc['id'], name=doc.get('name', ''), email=doc.get('email', ''), provider=doc.get('provider', 'email'))


@api_router.post('/auth/register', response_model=AuthResponse)
async def register(req: RegisterReq):
    existing = await db.users.find_one({'email': req.email.lower()})
    if existing:
        raise HTTPException(status_code=400, detail='Cet email est déjà utilisé')
    user_id = str(uuid.uuid4())
    user = {
        'id': user_id,
        'name': req.name,
        'email': req.email.lower(),
        'password': hash_password(req.password),
        'provider': 'email',
        'createdAt': datetime.utcnow(),
    }
    await db.users.insert_one(user)
    token = create_token(user_id)
    return AuthResponse(token=token, user=_public_user(user))


@api_router.post('/auth/login', response_model=AuthResponse)
async def login(req: LoginReq):
    user = await db.users.find_one({'email': req.email.lower()})
    if not user or not user.get('password') or not verify_password(req.password, user['password']):
        raise HTTPException(status_code=401, detail='Email ou mot de passe incorrect')
    token = create_token(user['id'])
    return AuthResponse(token=token, user=_public_user(user))


@api_router.post('/auth/google', response_model=AuthResponse)
async def google_auth(req: GoogleSessionReq):
    # Use Emergent Auth: exchange session_id for user data
    try:
        async with httpx.AsyncClient(timeout=15.0) as cli:
            r = await cli.get(
                'https://demobackend.emergentagent.com/auth/v1/env/oauth/session-data',
                headers={'X-Session-ID': req.session_id}
            )
            if r.status_code != 200:
                raise HTTPException(status_code=401, detail='Session Google invalide')
            data = r.json()
    except HTTPException:
        raise
    except Exception as e:
        raise HTTPException(status_code=502, detail=f'Erreur Emergent Auth: {e}')

    email = (data.get('email') or '').lower()
    name = data.get('name') or email.split('@')[0]
    if not email:
        raise HTTPException(status_code=400, detail='Email manquant dans la session')

    user = await db.users.find_one({'email': email})
    if not user:
        user_id = str(uuid.uuid4())
        user = {
            'id': user_id,
            'name': name,
            'email': email,
            'picture': data.get('picture', ''),
            'provider': 'google',
            'createdAt': datetime.utcnow(),
        }
        await db.users.insert_one(user)
    token = create_token(user['id'])
    return AuthResponse(token=token, user=_public_user(user))


@api_router.get('/auth/me', response_model=UserPublic)
async def me(user_id: str = Depends(get_current_user_id)):
    user = await db.users.find_one({'id': user_id})
    if not user:
        raise HTTPException(status_code=404, detail='Utilisateur introuvable')
    return _public_user(user)


# ----------- CVs -----------
def _serialize(cv_doc):
    cv_doc.pop('_id', None)
    if isinstance(cv_doc.get('createdAt'), datetime):
        cv_doc['createdAt'] = cv_doc['createdAt'].isoformat()
    if isinstance(cv_doc.get('updatedAt'), datetime):
        cv_doc['updatedAt'] = cv_doc['updatedAt'].isoformat()
    return cv_doc


@api_router.get('/cvs')
async def list_cvs(user_id: str = Depends(get_current_user_id)):
    docs = await db.cvs.find({'ownerId': user_id}).sort('updatedAt', -1).to_list(200)
    return [_serialize(d) for d in docs]


@api_router.get('/cvs/{cv_id}')
async def get_cv(cv_id: str, user_id: str = Depends(get_current_user_id)):
    doc = await db.cvs.find_one({'id': cv_id, 'ownerId': user_id})
    if not doc:
        raise HTTPException(status_code=404, detail='CV introuvable')
    return _serialize(doc)


@api_router.post('/cvs')
async def create_cv(cv: CV, user_id: str = Depends(get_current_user_id)):
    data = cv.dict()
    data['ownerId'] = user_id
    now = datetime.utcnow()
    data['createdAt'] = now
    data['updatedAt'] = now
    await db.cvs.insert_one(data)
    return _serialize(data)


@api_router.put('/cvs/{cv_id}')
async def update_cv(cv_id: str, cv: CV, user_id: str = Depends(get_current_user_id)):
    existing = await db.cvs.find_one({'id': cv_id, 'ownerId': user_id})
    data = cv.dict()
    data['id'] = cv_id
    data['ownerId'] = user_id
    data['updatedAt'] = datetime.utcnow()
    if not existing:
        data['createdAt'] = datetime.utcnow()
        await db.cvs.insert_one(data)
    else:
        data['createdAt'] = existing.get('createdAt', datetime.utcnow())
        await db.cvs.update_one({'id': cv_id, 'ownerId': user_id}, {'$set': data})
    return _serialize(data)


@api_router.delete('/cvs/{cv_id}')
async def delete_cv(cv_id: str, user_id: str = Depends(get_current_user_id)):
    res = await db.cvs.delete_one({'id': cv_id, 'ownerId': user_id})
    if res.deleted_count == 0:
        raise HTTPException(status_code=404, detail='CV introuvable')
    return {'ok': True}


@api_router.post('/cvs/{cv_id}/pdf')
async def cv_pdf(cv_id: str, user_id: str = Depends(get_current_user_id)):
    doc = await db.cvs.find_one({'id': cv_id, 'ownerId': user_id})
    if not doc:
        raise HTTPException(status_code=404, detail='CV introuvable')
    doc.pop('_id', None)
    pdf_bytes = cv_to_pdf(doc)
    filename = (doc.get('title') or 'CV').replace('/', '_').replace(' ', '_') + '.pdf'
    return StreamingResponse(
        io.BytesIO(pdf_bytes),
        media_type='application/pdf',
        headers={'Content-Disposition': f'attachment; filename="{filename}"'}
    )


# ----------- AI -----------
@api_router.post('/ai/profile')
async def ai_profile(req: AIProfileReq, user_id: str = Depends(get_current_user_id)):
    text = await generate_profile(req.contact.dict(), [e.dict() for e in req.experiences], req.language)
    return {'text': text}


@api_router.post('/ai/experience')
async def ai_experience(req: AIExperienceReq, user_id: str = Depends(get_current_user_id)):
    text = await generate_experience(req.jobTitle, req.company, req.location, req.language)
    return {'text': text}


@api_router.post('/ai/correct')
async def ai_correct(req: AICorrectReq, user_id: str = Depends(get_current_user_id)):
    text = await correct_text(req.text, req.language)
    return {'text': text}


@api_router.post('/ai/ats')
async def ai_ats(req: AIATSReq, user_id: str = Depends(get_current_user_id)):
    return await ats_analyze(req.cv.dict())


@api_router.post('/ai/translate')
async def ai_translate(req: AITranslateReq, user_id: str = Depends(get_current_user_id)):
    new_cv = await translate_cv(req.cv.dict(), req.targetLanguage)
    return {'cv': new_cv}


@api_router.post('/ai/jobmatch')
async def ai_jobmatch(req: AIJobMatchReq, user_id: str = Depends(get_current_user_id)):
    return await jobmatch(req.cv.dict(), req.jobDescription)


# ----------- AI Assistant chat -----------
class AssistantReq(BaseModel):
    session_id: str
    message: str
    cv_context: Optional[Dict[str, Any]] = None


@api_router.post('/ai/assistant')
async def ai_assistant(req: AssistantReq, user_id: str = Depends(get_current_user_id)):
    text = await assistant_reply(req.session_id, req.message, req.cv_context)
    return {'text': text}


# ----------- PDF import -----------
@api_router.post('/cvs/import-pdf')
async def cvs_import_pdf(
    file: UploadFile = File(...),
    language: str = Form('Français'),
    user_id: str = Depends(get_current_user_id)
):
    if file.content_type not in ('application/pdf', 'application/octet-stream') and not (file.filename or '').lower().endswith('.pdf'):
        raise HTTPException(status_code=400, detail='Veuillez fournir un fichier PDF')
    contents = await file.read()
    if len(contents) < 100:
        raise HTTPException(status_code=400, detail='PDF vide ou invalide')
    if len(contents) > 10 * 1024 * 1024:
        raise HTTPException(status_code=400, detail='PDF trop volumineux (max 10 Mo)')
    try:
        structured = await import_cv_from_pdf(contents, language)
    except ValueError as ve:
        raise HTTPException(status_code=400, detail=str(ve))
    except Exception as e:
        raise HTTPException(status_code=500, detail=f'Erreur de parsing: {e}')
    return structured


# ----------- Mount -----------
app.include_router(api_router)

app.add_middleware(
    CORSMiddleware,
    allow_credentials=True,
    allow_origins=['*'],
    allow_methods=['*'],
    allow_headers=['*'],
)

logging.basicConfig(level=logging.INFO, format='%(asctime)s - %(name)s - %(levelname)s - %(message)s')
logger = logging.getLogger(__name__)


@app.on_event('shutdown')
async def shutdown_db_client():
    client.close()
