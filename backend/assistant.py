"""AI Assistant chat — friendly CV coach using the LLM."""
import os
from typing import List, Dict
from emergentintegrations.llm.chat import LlmChat, UserMessage

LLM_KEY = os.environ.get('EMERGENT_LLM_KEY')


SYSTEM_PROMPT = (
    "Tu es Alex, un coach RH expert qui aide l'utilisateur à améliorer son CV sur la plateforme easyCV. "
    "Tu réponds dans la langue de l'utilisateur (par défaut : français). "
    "Tu es chaleureux, concis et orienté résultats. Réponds en max 4-5 phrases. "
    "Tu peux donner des conseils sur : la rédaction (verbes d'action, quantification), "
    "la mise en page, l'optimisation ATS, les sections à inclure selon le métier ou le pays, "
    "et la stratégie de candidature. Si l'utilisateur demande de générer du texte, donne-lui "
    "directement un exemple court qu'il peut copier dans son CV. Pas d'emojis."
)


async def assistant_reply(session_id: str, message: str, cv_context: Dict | None = None) -> str:
    chat = LlmChat(api_key=LLM_KEY, session_id=f'assistant_{session_id}', system_message=SYSTEM_PROMPT).with_model('openai', 'gpt-4o-mini')
    if cv_context:
        ctx = (
            f"Contexte du CV de l'utilisateur :\n"
            f"- Métier visé : {cv_context.get('jobTitle', '')}\n"
            f"- Profil : {(cv_context.get('profile') or '')[:300]}\n"
            f"- Nombre d'expériences : {len(cv_context.get('experiences', []))}\n"
            f"- Compétences : {', '.join([s.get('name', '') for s in cv_context.get('skills', [])[:8]])}\n\n"
            f"Question utilisateur : {message}"
        )
        prompt = ctx
    else:
        prompt = message
    resp = await chat.send_message(UserMessage(text=prompt))
    return resp.strip()
