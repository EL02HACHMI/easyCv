from typing import List, Optional
from pydantic import BaseModel, Field, field_validator
from datetime import datetime
import uuid
import re


def _id():
    return str(uuid.uuid4())


_EMAIL_RE = re.compile(r'^[A-Za-z0-9._%+-]+@[A-Za-z0-9.-]+\.[A-Za-z]{2,}$')


def _validate_email(v: str) -> str:
    if not isinstance(v, str) or not _EMAIL_RE.match(v.strip()):
        raise ValueError("Email invalide")
    return v.strip().lower()


# Auth models
class RegisterReq(BaseModel):
    name: str
    email: str
    password: str

    @field_validator('email')
    @classmethod
    def _email(cls, v):
        return _validate_email(v)


class LoginReq(BaseModel):
    email: str
    password: str

    @field_validator('email')
    @classmethod
    def _email(cls, v):
        return _validate_email(v)


class GoogleSessionReq(BaseModel):
    session_id: str


class UserPublic(BaseModel):
    id: str
    name: str
    email: str
    provider: str = 'email'


class AuthResponse(BaseModel):
    token: str
    user: UserPublic


# CV sub-models
class Contact(BaseModel):
    photo: str = ''
    showPhoto: bool = False
    firstName: str = ''
    lastName: str = ''
    jobTitle: str = ''
    birthDate: str = ''
    email: str = ''
    phone: str = ''
    address: str = ''
    city: str = ''
    drivingLicense: str = ''


class Experience(BaseModel):
    id: str = Field(default_factory=lambda: f'exp_{_id()[:8]}')
    jobTitle: str = ''
    company: str = ''
    location: str = ''
    startDate: str = ''
    endDate: str = ''
    description: str = ''


class Education(BaseModel):
    id: str = Field(default_factory=lambda: f'edu_{_id()[:8]}')
    degree: str = ''
    school: str = ''
    location: str = ''
    startDate: str = ''
    endDate: str = ''
    description: str = ''


class Skill(BaseModel):
    id: str = Field(default_factory=lambda: f's_{_id()[:8]}')
    name: str = ''
    level: int = 80


class Language(BaseModel):
    id: str = Field(default_factory=lambda: f'l_{_id()[:8]}')
    name: str = ''
    level: str = ''


class Hobby(BaseModel):
    id: str = Field(default_factory=lambda: f'h_{_id()[:8]}')
    name: str = ''


class Social(BaseModel):
    id: str = Field(default_factory=lambda: f'so_{_id()[:8]}')
    platform: str = ''
    url: str = ''


class CV(BaseModel):
    id: str = Field(default_factory=lambda: f'builder_{int(datetime.utcnow().timestamp() * 1000)}')
    ownerId: Optional[str] = None
    title: str = 'CV Prénom Nom'
    language: str = 'Français'
    templateId: str = 'moderne'
    contact: Contact = Field(default_factory=Contact)
    profile: str = ''
    experiences: List[Experience] = []
    educations: List[Education] = []
    skills: List[Skill] = []
    languages: List[Language] = []
    hobbies: List[Hobby] = []
    socials: List[Social] = []
    createdAt: Optional[datetime] = None
    updatedAt: Optional[datetime] = None


# AI request models
class AIProfileReq(BaseModel):
    contact: Contact
    experiences: List[Experience] = []
    language: str = 'Français'


class AIExperienceReq(BaseModel):
    jobTitle: str
    company: str = ''
    location: str = ''
    language: str = 'Français'


class AICorrectReq(BaseModel):
    text: str
    language: str = 'Français'


class AIATSReq(BaseModel):
    cv: CV


class AITranslateReq(BaseModel):
    cv: CV
    targetLanguage: str  # 'English', 'Español', 'Deutsch', etc.


class AIJobMatchReq(BaseModel):
    cv: CV
    jobDescription: str
