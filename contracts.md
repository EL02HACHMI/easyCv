# easyCV — API Contracts & Integration Plan

## Auth
- `POST /api/auth/register` — body `{ name, email, password }` → `{ token, user }`
- `POST /api/auth/login` — body `{ email, password }` → `{ token, user }`
- `POST /api/auth/google` — body `{ id_token | session_id }` (uses Emergent auth) → `{ token, user }`
- `GET /api/auth/me` — header `Authorization: Bearer <token>` → `{ user }`

## CVs (auth required)
- `GET /api/cvs` → `[ CV ]`
- `GET /api/cvs/:id` → `CV`
- `POST /api/cvs` → body `CV` → `CV`
- `PUT /api/cvs/:id` → body `CV` → `CV`
- `DELETE /api/cvs/:id` → `{ ok }`

CV shape (mirror `defaultCV` in mock.js):
```
{ id, ownerId, title, language, templateId, contact: {...}, profile, experiences[], educations[], skills[], languages[], hobbies[], socials[], createdAt, updatedAt }
```

## AI (auth required, Emergent LLM key)
- `POST /api/ai/profile` — body `{ contact, experiences, language }` → `{ text }`
- `POST /api/ai/experience` — body `{ jobTitle, company, language }` → `{ text }`
- `POST /api/ai/ats` — body `{ cv }` → `{ score, recommendations[] }`
- `POST /api/ai/correct` — body `{ text, language }` → `{ text }`
- `POST /api/ai/translate` — body `{ cv, targetLanguage }` → `{ cv }` (translated)
- `POST /api/ai/jobmatch` — body `{ cv, jobDescription }` → `{ score, missingKeywords[], advice[] }`

## PDF
- `POST /api/cvs/:id/pdf` (auth) → returns `application/pdf` stream

## Frontend integration
- `lib/api.js` axios instance with base = `${REACT_APP_BACKEND_URL}/api` and Bearer token from localStorage.
- `AuthContext` keeps `{ token, user }` in localStorage `easycv_user`.
- Builder will call `PUT /api/cvs/:id` debounced (replace localStorage save).
- Dashboard fetches `GET /api/cvs`.
- Builder AI buttons replaced with real endpoint calls.
- Plan page download calls `POST /api/cvs/:id/pdf` and triggers browser file download (preview only — payment is mocked).

## Replace in frontend mock.js → real API
- `getAllCVs()`, `getCV(id)`, `saveCV()`, `deleteCV()` in `lib/cvStorage.js` → become axios calls.
- `handleAIProfile`, `handleAIExperience` in `Builder.jsx` → real `/api/ai/*` calls.

## Auth strategy
- Custom JWT (HS256, secret in env) for email/password.
- Emergent Auth (Google) using session_id from redirect URL — `/auth/profile` endpoint exchanged once.
- All `/api/*` other than `/api/auth/*` and `/api/health` require Bearer token.

## Env
- Backend `.env` already has `EMERGENT_LLM_KEY`, plus add `JWT_SECRET`.
- Frontend `.env` keeps `REACT_APP_BACKEND_URL`.
