import os
import json
from typing import Dict, Any
from emergentintegrations.llm.chat import LlmChat, UserMessage

LLM_KEY = os.environ.get('EMERGENT_LLM_KEY')
DEFAULT_MODEL = ('openai', 'gpt-4o-mini')  # fast and reliable for short generations


def _make_chat(session_id: str, system_message: str, model=None):
    provider, name = model or DEFAULT_MODEL
    return LlmChat(api_key=LLM_KEY, session_id=session_id, system_message=system_message).with_model(provider, name)


async def generate_profile(contact: Dict[str, Any], experiences: list, language: str) -> str:
    job = contact.get('jobTitle') or 'Professionnel'
    exp_text = '\n'.join([f"- {e.get('jobTitle', '')} chez {e.get('company', '')}" for e in experiences[:3]])
    sys = (
        f"Tu es un coach RH expert en rédaction de CV. Réponds dans la langue : {language}. "
        f"Rédige un profil professionnel court (3 à 5 phrases, 60-90 mots). "
        f"Mets en avant les forces, valeurs et résultats. Pas d'émoji. Pas de mise en page."
    )
    user = (
        f"Métier visé : {job}\n"
        f"Prénom : {contact.get('firstName', '')}\n"
        f"Expériences récentes :\n{exp_text or 'Aucune'}\n\n"
        f"Rédige uniquement le paragraphe du profil professionnel."
    )
    chat = _make_chat('profile_' + (contact.get('email') or 'anon'), sys)
    resp = await chat.send_message(UserMessage(text=user))
    return resp.strip()


async def generate_experience(job_title: str, company: str, location: str, language: str) -> str:
    sys = (
        f"Tu es un coach RH. Réponds dans la langue : {language}. "
        f"Rédige une description d'expérience professionnelle pour un CV : 3 à 5 puces commençant par '•', "
        f"chacune avec un verbe d'action fort, des résultats quantifiés si possible, sans intro ni conclusion."
    )
    user = f"Poste : {job_title}\nEntreprise : {company}\nLieu : {location}\n\nGenère uniquement les puces."
    chat = _make_chat('exp_' + job_title[:20], sys)
    resp = await chat.send_message(UserMessage(text=user))
    return resp.strip()


async def correct_text(text: str, language: str) -> str:
    sys = (
        f"Tu es un correcteur orthographique et grammatical en {language}. "
        f"Corrige le texte fourni. Conserve le sens, le ton et la structure (puces, sauts de ligne). "
        f"Retourne UNIQUEMENT le texte corrigé, sans commentaires."
    )
    chat = _make_chat('correct_' + str(hash(text))[:8], sys)
    resp = await chat.send_message(UserMessage(text=text))
    return resp.strip()


async def ats_analyze(cv: Dict[str, Any]) -> Dict[str, Any]:
    sys = (
        "Tu es un expert ATS (Applicant Tracking Systems). Analyse le CV JSON fourni. "
        "Réponds STRICTEMENT en JSON valide avec la structure suivante: "
        "{\"score\": int (0-100), \"recommendations\": [string, string, string], \"strengths\": [string, string]}. "
        "Évalue : structure, mots-clés, lisibilité, quantification, formatage. Pas de markdown, juste du JSON pur."
    )
    chat = _make_chat('ats_' + (cv.get('id') or 'x'), sys)
    # Create a serializable copy of CV without datetime fields
    cv_copy = dict(cv)
    cv_copy.pop('createdAt', None)
    cv_copy.pop('updatedAt', None)
    resp = await chat.send_message(UserMessage(text=json.dumps(cv_copy, ensure_ascii=False)[:6000]))
    raw = resp.strip()
    # Try to extract JSON
    if raw.startswith('```'):
        raw = raw.split('```')[1]
        if raw.startswith('json'):
            raw = raw[4:]
    try:
        data = json.loads(raw)
        score = int(data.get('score', 75))
        return {
            'score': max(0, min(100, score)),
            'recommendations': data.get('recommendations', [])[:5],
            'strengths': data.get('strengths', [])[:5],
        }
    except Exception:
        return {'score': 75, 'recommendations': ["Ajoutez plus de mots-clés sectoriels", "Quantifiez vos résultats", "Utilisez des verbes d'action"], 'strengths': ["Structure claire"]}


async def translate_cv(cv: Dict[str, Any], target_language: str) -> Dict[str, Any]:
    """Translate text fields of the CV."""
    sys = (
        f"Tu es un traducteur professionnel. Traduis tous les textes fournis vers la langue : {target_language}. "
        f"Conserve le formatage (puces, sauts de ligne). Réponds en JSON pur, même structure que l'entrée."
    )
    payload = {
        'profile': cv.get('profile', ''),
        'contact': {'jobTitle': cv.get('contact', {}).get('jobTitle', '')},
        'experiences': [{'id': e.get('id'), 'jobTitle': e.get('jobTitle', ''), 'description': e.get('description', '')} for e in cv.get('experiences', [])],
        'educations': [{'id': e.get('id'), 'degree': e.get('degree', ''), 'description': e.get('description', '')} for e in cv.get('educations', [])],
        'skills': [{'id': s.get('id'), 'name': s.get('name', '')} for s in cv.get('skills', [])],
        'hobbies': [{'id': h.get('id'), 'name': h.get('name', '')} for h in cv.get('hobbies', [])],
    }
    chat = _make_chat('trans_' + (cv.get('id') or 'x'), sys)
    resp = await chat.send_message(UserMessage(text=json.dumps(payload, ensure_ascii=False)))
    raw = resp.strip()
    if raw.startswith('```'):
        raw = raw.split('```')[1]
        if raw.startswith('json'):
            raw = raw[4:]
    try:
        data = json.loads(raw)
    except Exception:
        return cv
    new_cv = dict(cv)
    new_cv['profile'] = data.get('profile', cv.get('profile', ''))
    new_cv['language'] = target_language
    if 'jobTitle' in data.get('contact', {}):
        new_cv['contact'] = {**cv.get('contact', {}), 'jobTitle': data['contact']['jobTitle']}
    # Map back arrays by id
    def merge_by_id(orig, transl):
        idx = {t['id']: t for t in transl}
        return [{**o, **{k: idx[o['id']].get(k, o.get(k, '')) for k in idx[o['id']].keys() if k != 'id'}} if o.get('id') in idx else o for o in orig]
    if 'experiences' in data:
        new_cv['experiences'] = merge_by_id(cv.get('experiences', []), data['experiences'])
    if 'educations' in data:
        new_cv['educations'] = merge_by_id(cv.get('educations', []), data['educations'])
    if 'skills' in data:
        new_cv['skills'] = merge_by_id(cv.get('skills', []), data['skills'])
    if 'hobbies' in data:
        new_cv['hobbies'] = merge_by_id(cv.get('hobbies', []), data['hobbies'])
    return new_cv


async def jobmatch(cv: Dict[str, Any], job_description: str) -> Dict[str, Any]:
    sys = (
        "Tu es un expert recrutement. Compare le CV (JSON) à l'offre d'emploi. "
        "Réponds STRICTEMENT en JSON pur : "
        "{\"score\": 0-100, \"missingKeywords\": [string], \"advice\": [string], \"matchedSkills\": [string]}."
    )
    user = (
        f"Offre :\n{job_description[:3000]}\n\n"
        f"CV (extrait) :\n{json.dumps({'profile': cv.get('profile', ''), 'contact': {'jobTitle': cv.get('contact', {}).get('jobTitle', '')}, 'experiences': cv.get('experiences', []), 'skills': cv.get('skills', [])}, ensure_ascii=False)[:4000]}"
    )
    chat = _make_chat('match_' + (cv.get('id') or 'x'), sys)
    resp = await chat.send_message(UserMessage(text=user))
    raw = resp.strip()
    if raw.startswith('```'):
        raw = raw.split('```')[1]
        if raw.startswith('json'):
            raw = raw[4:]
    try:
        data = json.loads(raw)
        return {
            'score': max(0, min(100, int(data.get('score', 60)))),
            'missingKeywords': data.get('missingKeywords', [])[:10],
            'advice': data.get('advice', [])[:5],
            'matchedSkills': data.get('matchedSkills', [])[:10],
        }
    except Exception:
        return {'score': 60, 'missingKeywords': [], 'advice': ["Personnalisez votre CV pour cette offre"], 'matchedSkills': []}
