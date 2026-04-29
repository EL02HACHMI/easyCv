"""PDF import — extract text from uploaded PDF and structure it via LLM."""
import json
from io import BytesIO
from typing import Dict, Any
from pypdf import PdfReader
from emergentintegrations.llm.chat import LlmChat, UserMessage
import os

LLM_KEY = os.environ.get('EMERGENT_LLM_KEY')


def extract_text_from_pdf(file_bytes: bytes) -> str:
    """Extract raw text from a PDF byte-stream."""
    try:
        reader = PdfReader(BytesIO(file_bytes))
        chunks = []
        for page in reader.pages:
            text = page.extract_text() or ''
            if text.strip():
                chunks.append(text)
        return '\n'.join(chunks)[:8000]
    except Exception as e:
        raise ValueError(f"Impossible de lire le PDF: {e}")


async def parse_cv_text_to_structure(text: str, language: str = 'Français') -> Dict[str, Any]:
    """Use the LLM to convert raw CV text into the easyCV CV structure."""
    sys = (
        f"Tu es un parseur de CV expert. Tu reçois le texte brut d'un CV et tu dois retourner "
        f"STRICTEMENT un JSON valide (pas de markdown) avec la structure suivante : "
        '{"contact": {"firstName": "", "lastName": "", "jobTitle": "", "email": "", "phone": "", '
        '"city": "", "birthDate": "", "drivingLicense": ""}, "profile": "", '
        '"experiences": [{"id": "exp_1", "jobTitle": "", "company": "", "location": "", "startDate": "", "endDate": "", "description": ""}], '
        '"educations": [{"id": "edu_1", "degree": "", "school": "", "location": "", "startDate": "", "endDate": "", "description": ""}], '
        '"skills": [{"id": "s_1", "name": "", "level": 80}], '
        '"languages": [{"id": "l_1", "name": "", "level": ""}], '
        '"hobbies": [{"id": "h_1", "name": ""}], '
        '"socials": [{"id": "so_1", "platform": "", "url": ""}]} . '
        f"Langue de sortie : {language}. Garde les puces (•) si présentes dans la description. Pas de commentaires."
    )
    chat = LlmChat(api_key=LLM_KEY, session_id='import_pdf', system_message=sys).with_model('openai', 'gpt-4o-mini')
    resp = await chat.send_message(UserMessage(text=text))
    raw = resp.strip()
    if raw.startswith('```'):
        raw = raw.split('```')[1]
        if raw.startswith('json'):
            raw = raw[4:]
    try:
        data = json.loads(raw)
    except Exception:
        data = {}
    # Normalize: ensure required keys exist
    base = {
        'contact': {
            'firstName': '', 'lastName': '', 'jobTitle': '', 'email': '', 'phone': '',
            'city': '', 'birthDate': '', 'drivingLicense': '', 'address': '', 'photo': '', 'showPhoto': False
        },
        'profile': '',
        'experiences': [], 'educations': [], 'skills': [],
        'languages': [], 'hobbies': [], 'socials': [],
    }
    if 'contact' in data and isinstance(data['contact'], dict):
        base['contact'].update({k: v for k, v in data['contact'].items() if isinstance(v, (str, bool))})
    base['profile'] = data.get('profile', '') or ''
    for key in ('experiences', 'educations', 'skills', 'languages', 'hobbies', 'socials'):
        items = data.get(key, [])
        if isinstance(items, list):
            base[key] = items
    return base


async def import_cv_from_pdf(file_bytes: bytes, language: str = 'Français') -> Dict[str, Any]:
    text = extract_text_from_pdf(file_bytes)
    if not text.strip():
        raise ValueError("Le PDF semble vide ou illisible")
    structured = await parse_cv_text_to_structure(text, language)
    return structured
