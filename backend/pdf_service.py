from io import BytesIO
from reportlab.lib.pagesizes import A4
from reportlab.lib.styles import getSampleStyleSheet, ParagraphStyle
from reportlab.lib.units import mm
from reportlab.lib.colors import HexColor
from reportlab.platypus import SimpleDocTemplate, Paragraph, Spacer, Table, TableStyle
from reportlab.lib.enums import TA_LEFT, TA_CENTER
from typing import Dict, Any


TEMPLATES_COLORS = {
    'moderne': '#000000',
    'elegant': '#7C5C3E',
    'creatif': '#1F3A52',
    'professionnel': '#143C5C',
    'dynamique': '#0E7C7B',
    'sophistique': '#A89F8E',
    'colore': '#F2D24A',
    'original': '#3E5C76',
    'efficace': '#1F2937',
    'corporate': '#0B3D62',
    'audacieux': '#7B1E3A',
    'minimaliste': '#1F1F1F',
    'intemporel': '#3F3F3F',
    'innovant': '#1F4E5F',
    'canadien': '#C8102E',
    'americain': '#1F2937',
    'britannique': '#1F3A52',
    'allemand': '#0F172A',
    'suisse': '#DC2626',
    'tech': '#6366F1',
    'executive': '#1E293B',
}


def _para(text, style):
    return Paragraph((text or '').replace('\n', '<br/>'), style)


def cv_to_pdf(cv: Dict[str, Any]) -> bytes:
    buf = BytesIO()
    doc = SimpleDocTemplate(
        buf, pagesize=A4,
        leftMargin=18*mm, rightMargin=18*mm, topMargin=18*mm, bottomMargin=18*mm,
        title=cv.get('title', 'CV')
    )
    color_hex = TEMPLATES_COLORS.get(cv.get('templateId', 'moderne'), '#143C5C')
    color = HexColor(color_hex if not color_hex.startswith('#F') else '#1F1F1F')  # fallback for too-light colors

    styles = getSampleStyleSheet()
    name_style = ParagraphStyle('Name', parent=styles['Title'], fontName='Helvetica-Bold', fontSize=22, leading=26, textColor=color, alignment=TA_LEFT, spaceAfter=2)
    role_style = ParagraphStyle('Role', parent=styles['Normal'], fontName='Helvetica-Oblique', fontSize=11, textColor=HexColor('#475569'), spaceAfter=8)
    section_style = ParagraphStyle('Section', parent=styles['Heading2'], fontName='Helvetica-Bold', fontSize=11, textColor=color, spaceBefore=10, spaceAfter=4, leading=14)
    body_style = ParagraphStyle('Body', parent=styles['Normal'], fontName='Helvetica', fontSize=9.5, textColor=HexColor('#0f172a'), leading=13, spaceAfter=2)
    sub_style = ParagraphStyle('Sub', parent=styles['Normal'], fontName='Helvetica-Bold', fontSize=10, textColor=HexColor('#0f172a'), leading=12, spaceAfter=1)
    meta_style = ParagraphStyle('Meta', parent=styles['Normal'], fontName='Helvetica-Oblique', fontSize=8.5, textColor=HexColor('#64748b'), spaceAfter=2)

    story = []

    contact = cv.get('contact', {})
    name = f"{contact.get('firstName', '')} {contact.get('lastName', '')}".strip() or 'Prénom Nom'
    story.append(Paragraph(name, name_style))
    if contact.get('jobTitle'):
        story.append(Paragraph(contact['jobTitle'], role_style))

    contact_bits = []
    for k in ('email', 'phone', 'city', 'birthDate', 'drivingLicense'):
        if contact.get(k):
            contact_bits.append(contact[k])
    if contact_bits:
        story.append(Paragraph(' • '.join(contact_bits), meta_style))

    # Profile
    if cv.get('profile'):
        story.append(Paragraph('PROFIL PROFESSIONNEL', section_style))
        story.append(_para(cv['profile'], body_style))

    # Experiences
    if cv.get('experiences'):
        story.append(Paragraph('EXPÉRIENCES PROFESSIONNELLES', section_style))
        for e in cv['experiences']:
            story.append(Paragraph(e.get('jobTitle', ''), sub_style))
            line = ' • '.join([x for x in [e.get('company', ''), e.get('location', '')] if x])
            if line:
                story.append(Paragraph(line, meta_style))
            dates = ' — '.join([x for x in [e.get('startDate', ''), e.get('endDate', '')] if x])
            if dates:
                story.append(Paragraph(dates, meta_style))
            if e.get('description'):
                story.append(_para(e['description'], body_style))
            story.append(Spacer(1, 4))

    # Education
    if cv.get('educations'):
        story.append(Paragraph('FORMATION', section_style))
        for e in cv['educations']:
            story.append(Paragraph(e.get('degree', ''), sub_style))
            line = ' • '.join([x for x in [e.get('school', ''), e.get('location', '')] if x])
            if line:
                story.append(Paragraph(line, meta_style))
            dates = ' — '.join([x for x in [e.get('startDate', ''), e.get('endDate', '')] if x])
            if dates:
                story.append(Paragraph(dates, meta_style))
            if e.get('description'):
                story.append(_para(e['description'], body_style))
            story.append(Spacer(1, 4))

    # Two columns: skills + languages
    left = []
    right = []
    if cv.get('skills'):
        left.append(Paragraph('COMPÉTENCES', section_style))
        for s in cv['skills']:
            left.append(Paragraph(f"• {s.get('name', '')}", body_style))
    if cv.get('languages'):
        right.append(Paragraph('LANGUES', section_style))
        for l in cv['languages']:
            right.append(Paragraph(f"<b>{l.get('name', '')}</b> — {l.get('level', '')}", body_style))
    if left or right:
        if not left: left = [Spacer(1, 1)]
        if not right: right = [Spacer(1, 1)]
        tbl = Table([[left, right]], colWidths=[88*mm, 88*mm])
        tbl.setStyle(TableStyle([('VALIGN', (0,0), (-1,-1), 'TOP'), ('LEFTPADDING', (0,0), (-1,-1), 0), ('RIGHTPADDING', (0,0), (-1,-1), 0)]))
        story.append(tbl)

    # Hobbies & Socials
    if cv.get('hobbies'):
        story.append(Paragraph('CENTRES D\'INTÉRÊT', section_style))
        story.append(Paragraph(', '.join([h.get('name', '') for h in cv['hobbies']]), body_style))
    if cv.get('socials'):
        story.append(Paragraph('RÉSEAUX SOCIAUX', section_style))
        for s in cv['socials']:
            story.append(Paragraph(f"{s.get('platform', '')} : {s.get('url', '')}", body_style))

    doc.build(story)
    buf.seek(0)
    return buf.read()
