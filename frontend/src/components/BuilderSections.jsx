import React from 'react';
import { Plus, Trash2, ChevronDown, ChevronUp, Sparkles } from 'lucide-react';
import { Input } from './ui/input';
import { Textarea } from './ui/textarea';
import { Button } from './ui/button';
import { Slider } from './ui/slider';
import { Checkbox } from './ui/checkbox';
import { Label } from './ui/label';

const CollapseSection = ({ title, open, onToggle, children, action }) => (
  <div className="rounded-xl border border-slate-200 bg-white">
    <div className="flex items-center justify-between px-4 py-3 cursor-pointer" onClick={onToggle}>
      <h3 className="font-semibold text-slate-900 uppercase text-sm tracking-wider flex items-center gap-2">
        {open ? <ChevronUp size={16} /> : <ChevronDown size={16} />}
        {title}
      </h3>
      <div className="flex items-center gap-2">{action}</div>
    </div>
    {open && <div className="px-4 pb-4 pt-1">{children}</div>}
  </div>
);

export const ContactSection = ({ data, onChange, open, onToggle, onAIClick }) => {
  const c = data.contact;
  const update = (field, value) => onChange({ ...data, contact: { ...c, [field]: value } });
  const onPhoto = (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => update('photo', reader.result);
    reader.readAsDataURL(file);
  };
  return (
    <CollapseSection title="Contact" open={open} onToggle={onToggle}>
      <div className="flex gap-4 mb-3">
        <label className="relative w-24 h-24 rounded-full overflow-hidden bg-slate-100 cursor-pointer flex items-center justify-center group">
          {c.photo ? (
            <img src={c.photo} alt="profil" className="w-full h-full object-cover" />
          ) : (
            <span className="text-slate-400 text-xs text-center">Ajouter<br />photo</span>
          )}
          <div className="absolute bottom-0 right-0 w-7 h-7 rounded-full text-white flex items-center justify-center" style={{ background: '#2680EB' }}><Plus size={14} /></div>
          <input type="file" accept="image/*" className="hidden" onChange={onPhoto} />
        </label>
        <div className="flex-1 space-y-3">
          <Input placeholder="Prénom" value={c.firstName} onChange={(e) => update('firstName', e.target.value)} />
          <Input placeholder="Nom" value={c.lastName} onChange={(e) => update('lastName', e.target.value)} />
        </div>
      </div>
      <label className="flex items-center gap-2 text-sm text-slate-700 mb-3">
        <Checkbox checked={c.showPhoto} onCheckedChange={(v) => update('showPhoto', !!v)} />
        <span>Afficher la photo sur le CV</span>
      </label>
      <div className="grid grid-cols-2 gap-3">
        <Input placeholder="Intitulé du poste" value={c.jobTitle} onChange={(e) => update('jobTitle', e.target.value)} />
        <Input placeholder="Date de naissance (DD/MM/YYYY)" value={c.birthDate} onChange={(e) => update('birthDate', e.target.value)} />
        <Input placeholder="E-mail" value={c.email} onChange={(e) => update('email', e.target.value)} />
        <Input placeholder="Téléphone" value={c.phone} onChange={(e) => update('phone', e.target.value)} />
        <Input placeholder="Ville" value={c.city} onChange={(e) => update('city', e.target.value)} />
        <Input placeholder="Permis de conduire" value={c.drivingLicense} onChange={(e) => update('drivingLicense', e.target.value)} />
      </div>
    </CollapseSection>
  );
};

export const ProfileSection = ({ data, onChange, open, onToggle, onAIClick, aiBusy }) => (
  <CollapseSection title="Profil professionnel" open={open} onToggle={onToggle}
    action={
      <Button size="sm" variant="ghost" onClick={(e) => { e.stopPropagation(); onAIClick(); }} disabled={aiBusy} className="text-blue-600 hover:bg-blue-50">
        <Sparkles size={14} className="mr-1" /> {aiBusy ? 'IA...' : 'IA'}
      </Button>
    }
  >
    <Textarea
      placeholder="Décrivez votre profil professionnel en quelques lignes..."
      value={data.profile}
      onChange={(e) => onChange({ ...data, profile: e.target.value })}
      rows={5}
    />
  </CollapseSection>
);

export const ExperienceSection = ({ data, onChange, open, onToggle, onAIExperience, aiBusy }) => {
  const add = () => onChange({
    ...data,
    experiences: [...data.experiences, { id: `exp_${Date.now()}`, jobTitle: '', company: '', location: '', startDate: '', endDate: '', description: '' }]
  });
  const update = (id, field, value) => onChange({
    ...data,
    experiences: data.experiences.map(e => e.id === id ? { ...e, [field]: value } : e)
  });
  const remove = (id) => onChange({ ...data, experiences: data.experiences.filter(e => e.id !== id) });
  return (
    <CollapseSection title="Expériences professionnelles" open={open} onToggle={onToggle}>
      {data.experiences.map((e) => (
        <div key={e.id} className="border border-slate-200 rounded-lg p-3 mb-3 space-y-2">
          <div className="flex justify-between items-center">
            <p className="text-xs text-slate-500">Expérience</p>
            <div className="flex gap-2">
              <Button size="sm" variant="ghost" onClick={() => onAIExperience(e.id)} disabled={aiBusy} className="text-blue-600">
                <Sparkles size={12} className="mr-1" /> IA
              </Button>
              <button onClick={() => remove(e.id)} className="text-red-500 hover:text-red-700"><Trash2 size={14} /></button>
            </div>
          </div>
          <Input placeholder="Intitulé du poste" value={e.jobTitle} onChange={(ev) => update(e.id, 'jobTitle', ev.target.value)} />
          <div className="grid grid-cols-2 gap-2">
            <Input placeholder="Entreprise" value={e.company} onChange={(ev) => update(e.id, 'company', ev.target.value)} />
            <Input placeholder="Lieu" value={e.location} onChange={(ev) => update(e.id, 'location', ev.target.value)} />
          </div>
          <div className="grid grid-cols-2 gap-2">
            <Input placeholder="Date de début" value={e.startDate} onChange={(ev) => update(e.id, 'startDate', ev.target.value)} />
            <Input placeholder="Date de fin" value={e.endDate} onChange={(ev) => update(e.id, 'endDate', ev.target.value)} />
          </div>
          <Textarea placeholder="Description (utilisez • pour les puces)" value={e.description} onChange={(ev) => update(e.id, 'description', ev.target.value)} rows={4} />
        </div>
      ))}
      <Button onClick={add} variant="outline" className="w-full rounded-full"><Plus size={14} className="mr-1" /> Ajouter une expérience</Button>
    </CollapseSection>
  );
};

export const EducationSection = ({ data, onChange, open, onToggle }) => {
  const add = () => onChange({
    ...data,
    educations: [...data.educations, { id: `edu_${Date.now()}`, degree: '', school: '', location: '', startDate: '', endDate: '', description: '' }]
  });
  const update = (id, field, value) => onChange({
    ...data,
    educations: data.educations.map(e => e.id === id ? { ...e, [field]: value } : e)
  });
  const remove = (id) => onChange({ ...data, educations: data.educations.filter(e => e.id !== id) });
  return (
    <CollapseSection title="Formation" open={open} onToggle={onToggle}>
      {data.educations.map((e) => (
        <div key={e.id} className="border border-slate-200 rounded-lg p-3 mb-3 space-y-2">
          <div className="flex justify-end"><button onClick={() => remove(e.id)} className="text-red-500"><Trash2 size={14} /></button></div>
          <Input placeholder="Diplôme" value={e.degree} onChange={(ev) => update(e.id, 'degree', ev.target.value)} />
          <div className="grid grid-cols-2 gap-2">
            <Input placeholder="École / Université" value={e.school} onChange={(ev) => update(e.id, 'school', ev.target.value)} />
            <Input placeholder="Lieu" value={e.location} onChange={(ev) => update(e.id, 'location', ev.target.value)} />
          </div>
          <div className="grid grid-cols-2 gap-2">
            <Input placeholder="Début" value={e.startDate} onChange={(ev) => update(e.id, 'startDate', ev.target.value)} />
            <Input placeholder="Fin" value={e.endDate} onChange={(ev) => update(e.id, 'endDate', ev.target.value)} />
          </div>
          <Textarea placeholder="Description" value={e.description} onChange={(ev) => update(e.id, 'description', ev.target.value)} rows={2} />
        </div>
      ))}
      <Button onClick={add} variant="outline" className="w-full rounded-full"><Plus size={14} className="mr-1" /> Ajouter une formation</Button>
    </CollapseSection>
  );
};

export const SkillsSection = ({ data, onChange, open, onToggle }) => {
  const add = () => onChange({ ...data, skills: [...data.skills, { id: `s_${Date.now()}`, name: '', level: 80 }] });
  const update = (id, field, value) => onChange({ ...data, skills: data.skills.map(s => s.id === id ? { ...s, [field]: value } : s) });
  const remove = (id) => onChange({ ...data, skills: data.skills.filter(s => s.id !== id) });
  return (
    <CollapseSection title="Compétences" open={open} onToggle={onToggle}>
      {data.skills.map((s) => (
        <div key={s.id} className="flex items-center gap-2 mb-2">
          <Input placeholder="Compétence" value={s.name} onChange={(e) => update(s.id, 'name', e.target.value)} className="flex-1" />
          <div className="w-32"><Slider value={[s.level]} max={100} step={5} onValueChange={(v) => update(s.id, 'level', v[0])} /></div>
          <span className="text-xs text-slate-500 w-10">{s.level}%</span>
          <button onClick={() => remove(s.id)} className="text-red-500"><Trash2 size={14} /></button>
        </div>
      ))}
      <Button onClick={add} variant="outline" className="w-full rounded-full mt-2"><Plus size={14} className="mr-1" /> Ajouter une compétence</Button>
    </CollapseSection>
  );
};

export const LanguagesSection = ({ data, onChange, open, onToggle }) => {
  const add = () => onChange({ ...data, languages: [...data.languages, { id: `l_${Date.now()}`, name: '', level: 'Courant' }] });
  const update = (id, field, value) => onChange({ ...data, languages: data.languages.map(l => l.id === id ? { ...l, [field]: value } : l) });
  const remove = (id) => onChange({ ...data, languages: data.languages.filter(l => l.id !== id) });
  return (
    <CollapseSection title="Langues" open={open} onToggle={onToggle}>
      {data.languages.map((l) => (
        <div key={l.id} className="flex items-center gap-2 mb-2">
          <Input placeholder="Langue" value={l.name} onChange={(e) => update(l.id, 'name', e.target.value)} className="flex-1" />
          <Input placeholder="Niveau" value={l.level} onChange={(e) => update(l.id, 'level', e.target.value)} className="flex-1" />
          <button onClick={() => remove(l.id)} className="text-red-500"><Trash2 size={14} /></button>
        </div>
      ))}
      <Button onClick={add} variant="outline" className="w-full rounded-full mt-2"><Plus size={14} className="mr-1" /> Ajouter une langue</Button>
    </CollapseSection>
  );
};

export const HobbiesSection = ({ data, onChange, open, onToggle }) => {
  const add = () => onChange({ ...data, hobbies: [...data.hobbies, { id: `h_${Date.now()}`, name: '' }] });
  const update = (id, value) => onChange({ ...data, hobbies: data.hobbies.map(h => h.id === id ? { ...h, name: value } : h) });
  const remove = (id) => onChange({ ...data, hobbies: data.hobbies.filter(h => h.id !== id) });
  return (
    <CollapseSection title="Centres d'intérêt" open={open} onToggle={onToggle}>
      {data.hobbies.map((h) => (
        <div key={h.id} className="flex items-center gap-2 mb-2">
          <Input placeholder="Centre d'intérêt" value={h.name} onChange={(e) => update(h.id, e.target.value)} className="flex-1" />
          <button onClick={() => remove(h.id)} className="text-red-500"><Trash2 size={14} /></button>
        </div>
      ))}
      <Button onClick={add} variant="outline" className="w-full rounded-full mt-2"><Plus size={14} className="mr-1" /> Ajouter</Button>
    </CollapseSection>
  );
};

export const SocialsSection = ({ data, onChange, open, onToggle }) => {
  const add = () => onChange({ ...data, socials: [...data.socials, { id: `so_${Date.now()}`, platform: 'LinkedIn', url: '' }] });
  const update = (id, field, value) => onChange({ ...data, socials: data.socials.map(s => s.id === id ? { ...s, [field]: value } : s) });
  const remove = (id) => onChange({ ...data, socials: data.socials.filter(s => s.id !== id) });
  return (
    <CollapseSection title="Réseaux sociaux" open={open} onToggle={onToggle}>
      {data.socials.map((s) => (
        <div key={s.id} className="flex items-center gap-2 mb-2">
          <Input placeholder="Plateforme" value={s.platform} onChange={(e) => update(s.id, 'platform', e.target.value)} className="w-32" />
          <Input placeholder="URL" value={s.url} onChange={(e) => update(s.id, 'url', e.target.value)} className="flex-1" />
          <button onClick={() => remove(s.id)} className="text-red-500"><Trash2 size={14} /></button>
        </div>
      ))}
      <Button onClick={add} variant="outline" className="w-full rounded-full mt-2"><Plus size={14} className="mr-1" /> Ajouter un réseau</Button>
    </CollapseSection>
  );
};
