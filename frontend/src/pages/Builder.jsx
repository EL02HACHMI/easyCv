import React, { useState, useEffect, useRef } from 'react';
import { useParams, useNavigate, Link } from 'react-router-dom';
import { Pencil, ChevronDown, Download, Sparkles, ShieldCheck, FileText, Languages, Wand2, Briefcase, Settings, X, Upload, Lightbulb, Palette, Menu, Save } from 'lucide-react';
import { Button } from '../components/ui/button';
import { Input } from '../components/ui/input';
import {
  ContactSection, ProfileSection, ExperienceSection, EducationSection,
  SkillsSection, LanguagesSection, HobbiesSection, SocialsSection
} from '../components/BuilderSections';
import CVPreview from '../components/CVPreview';
import { templates, sampleCV, defaultCV } from '../data/mock';
import { getCV, saveCV } from '../lib/cvStorage';
import { useToast } from '../hooks/use-toast';
import {
  DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuTrigger
} from '../components/ui/dropdown-menu';
import { Dialog, DialogContent } from '../components/ui/dialog';

const tabs = [
  { id: 'edit', label: 'Modifier', icon: FileText },
  { id: 'design', label: 'Design', icon: Palette },
  { id: 'ats', label: 'Test ATS', icon: ShieldCheck },
  { id: 'fix', label: 'Corriger', icon: Wand2 },
  { id: 'translate', label: 'Traduire', icon: Languages },
  { id: 'jobmatch', label: 'Job Match', icon: Briefcase }
];

const Builder = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const { toast } = useToast();
  const [data, setData] = useState(null);
  const [activeTab, setActiveTab] = useState('edit');
  const [showOnboard, setShowOnboard] = useState(false);
  const [openSections, setOpenSections] = useState({ contact: true, profile: false, experiences: false, educations: false, skills: false, languages: false, hobbies: false, socials: false });
  const [titleEdit, setTitleEdit] = useState(false);
  const [aiBusy, setAiBusy] = useState(false);

  useEffect(() => {
    const existing = getCV(id);
    if (existing && (existing.contact?.firstName || existing.profile)) {
      setData(existing);
    } else if (existing) {
      setData(existing);
      setShowOnboard(true);
    } else {
      const fresh = { ...defaultCV, id };
      saveCV(fresh);
      setData(fresh);
      setShowOnboard(true);
    }
  }, [id]);

  // Auto-save on data change
  useEffect(() => {
    if (data) {
      const t = setTimeout(() => saveCV(data), 600);
      return () => clearTimeout(t);
    }
  }, [data]);

  if (!data) return <div className="min-h-screen flex items-center justify-center">Chargement...</div>;

  const template = templates.find((t) => t.id === data.templateId) || templates[0];

  const toggleSection = (key) => setOpenSections((prev) => ({ ...prev, [key]: !prev[key] }));

  const startFromScratch = () => { setShowOnboard(false); };
  const startFromAI = () => {
    setShowOnboard(false);
    setData({ ...sampleCV, id: data.id, templateId: data.templateId, title: data.title });
    toast({ title: 'CV de démonstration chargé', description: 'Personnalisez-le avec vos informations.' });
  };
  const startFromUpload = () => {
    setShowOnboard(false);
    toast({ title: 'Bientôt disponible', description: "L'import de CV PDF arrive prochainement." });
  };

  const handleAIProfile = async () => {
    setAiBusy(true);
    setTimeout(() => {
      const c = data.contact;
      const fake = `${c.jobTitle || 'Professionnel'} confirmé avec une solide expérience dans son domaine. Reconnu pour ses compétences analytiques, sa rigueur et son sens du résultat. Capable de mener des projets complexes avec efficacité tout en collaborant avec des équipes pluridisciplinaires.`;
      setData((d) => ({ ...d, profile: fake }));
      setAiBusy(false);
      toast({ title: 'Profil généré par IA' });
    }, 1100);
  };

  const handleAIExperience = (expId) => {
    setAiBusy(true);
    setTimeout(() => {
      setData((d) => ({
        ...d,
        experiences: d.experiences.map((e) => e.id === expId ? {
          ...e,
          description: `• Pilotage de projets stratégiques avec un impact direct sur la performance de l'équipe.\n• Mise en place de processus optimisés et de tableaux de bord de suivi.\n• Collaboration étroite avec les parties prenantes pour atteindre les objectifs fixés.`
        } : e)
      }));
      setAiBusy(false);
      toast({ title: 'Description générée' });
    }, 1000);
  };

  const handleDownload = () => {
    navigate(`/plan/byCurriculum/${data.id}`);
  };

  const handleTemplateChange = (tplId) => {
    setData((d) => ({ ...d, templateId: tplId }));
  };

  return (
    <div className="min-h-screen bg-slate-50">
      {/* Top bar */}
      <header className="bg-white border-b border-slate-200 sticky top-0 z-30">
        <div className="px-4 lg:px-6 h-16 flex items-center justify-between gap-3">
          <div className="flex items-center gap-3">
            <Link to="/" className="flex items-center gap-2 mr-4">
              <div className="w-9 h-9 rounded-lg flex items-center justify-center" style={{ background: '#2680EB' }}>
                <FileText className="text-white" size={20} />
              </div>
              <div className="flex items-baseline">
                <span className="font-display text-xl text-slate-900">easy</span>
                <span className="font-display text-xl" style={{ color: '#2680EB' }}>CV</span>
              </div>
            </Link>
            <div className="hidden md:flex items-center gap-2">
              <span className="text-sm text-slate-500">Titre :</span>
              {titleEdit ? (
                <Input
                  autoFocus
                  value={data.title}
                  onChange={(e) => setData({ ...data, title: e.target.value })}
                  onBlur={() => setTitleEdit(false)}
                  onKeyDown={(e) => e.key === 'Enter' && setTitleEdit(false)}
                  className="h-8 text-sm w-56"
                />
              ) : (
                <button onClick={() => setTitleEdit(true)} className="flex items-center gap-1 text-sm font-semibold text-slate-900 hover:text-blue-600">
                  {data.title} <Pencil size={12} />
                </button>
              )}
            </div>
            <div className="hidden lg:flex items-center gap-2 ml-4">
              <span className="text-sm text-slate-500">Langue du CV :</span>
              <DropdownMenu>
                <DropdownMenuTrigger asChild>
                  <button className="flex items-center gap-1 text-sm font-semibold text-slate-900">
                    <span className="mr-1">🇫🇷</span> {data.language} <ChevronDown size={14} />
                  </button>
                </DropdownMenuTrigger>
                <DropdownMenuContent>
                  {[
                    { code: 'fr', name: 'Français', flag: '🇫🇷' },
                    { code: 'en', name: 'English', flag: '🇬🇧' },
                    { code: 'es', name: 'Español', flag: '🇪🇸' },
                    { code: 'de', name: 'Deutsch', flag: '🇩🇪' }
                  ].map((l) => (
                    <DropdownMenuItem key={l.code} onClick={() => setData({ ...data, language: l.name })}>
                      <span className="mr-2">{l.flag}</span> {l.name}
                    </DropdownMenuItem>
                  ))}
                </DropdownMenuContent>
              </DropdownMenu>
            </div>
          </div>
          <div className="flex items-center gap-2">
            <Button onClick={() => { saveCV(data); toast({ title: 'CV enregistré' }); }} variant="outline" className="rounded-full hidden md:inline-flex">
              <Save size={14} className="mr-1" /> Enregistrer
            </Button>
            <Button onClick={handleDownload} className="rounded-full text-white" style={{ background: '#2680EB' }}>
              <Download size={16} className="mr-2" /> Télécharger CV
            </Button>
          </div>
        </div>
        {/* Tabs */}
        <div className="px-4 lg:px-6 border-t border-slate-100 overflow-x-auto no-scrollbar">
          <div className="flex items-center gap-1">
            {tabs.map((t) => {
              const Icon = t.icon;
              const active = activeTab === t.id;
              return (
                <button
                  key={t.id}
                  onClick={() => setActiveTab(t.id)}
                  className={`px-4 py-3 inline-flex items-center gap-2 text-sm font-medium whitespace-nowrap ${active ? 'text-blue-600 tab-active' : 'text-slate-600 hover:text-slate-900'}`}
                >
                  <Icon size={15} /> {t.label}
                </button>
              );
            })}
          </div>
        </div>
      </header>

      {/* Main grid */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-0">
        {/* Left: form / tools */}
        <div className="p-4 lg:p-6 space-y-3 max-h-[calc(100vh-128px)] overflow-y-auto">
          {activeTab === 'edit' && (
            <>
              <ContactSection data={data} onChange={setData} open={openSections.contact} onToggle={() => toggleSection('contact')} />
              <ProfileSection data={data} onChange={setData} open={openSections.profile} onToggle={() => toggleSection('profile')} onAIClick={handleAIProfile} aiBusy={aiBusy} />
              <ExperienceSection data={data} onChange={setData} open={openSections.experiences} onToggle={() => toggleSection('experiences')} onAIExperience={handleAIExperience} aiBusy={aiBusy} />
              <EducationSection data={data} onChange={setData} open={openSections.educations} onToggle={() => toggleSection('educations')} />
              <SkillsSection data={data} onChange={setData} open={openSections.skills} onToggle={() => toggleSection('skills')} />
              <LanguagesSection data={data} onChange={setData} open={openSections.languages} onToggle={() => toggleSection('languages')} />
              <HobbiesSection data={data} onChange={setData} open={openSections.hobbies} onToggle={() => toggleSection('hobbies')} />
              <SocialsSection data={data} onChange={setData} open={openSections.socials} onToggle={() => toggleSection('socials')} />
            </>
          )}

          {activeTab === 'design' && (
            <DesignPanel templateId={data.templateId} onChange={handleTemplateChange} />
          )}
          {activeTab === 'ats' && <ATSPanel data={data} />}
          {activeTab === 'fix' && <FixPanel data={data} setData={setData} />}
          {activeTab === 'translate' && <TranslatePanel data={data} setData={setData} />}
          {activeTab === 'jobmatch' && <JobMatchPanel />}
        </div>

        {/* Right: CV preview */}
        <div className="relative bg-slate-100 min-h-[calc(100vh-128px)] p-4 lg:p-8">
          <div className="absolute top-3 right-4 text-xs text-blue-600 font-medium z-10 inline-flex items-center gap-1">
            <span className="w-2 h-2 rounded-full bg-blue-500 animate-pulse" /> Enregistrement automatique
          </div>
          <div className="max-w-[640px] mx-auto cv-shadow cv-paper rounded-md">
            <CVPreview data={data} template={template} />
          </div>
        </div>
      </div>

      {/* Onboarding Modal */}
      <Dialog open={showOnboard} onOpenChange={setShowOnboard}>
        <DialogContent className="sm:max-w-[500px] rounded-2xl">
          <h3 className="font-display text-2xl text-slate-900 text-center mb-6">Comment créer ton CV ?</h3>
          <div className="space-y-3">
            <button onClick={startFromScratch} className="w-full text-left flex items-center gap-3 p-4 border border-slate-200 rounded-xl hover:border-blue-500 transition">
              <div className="w-10 h-10 rounded-lg bg-blue-50 flex items-center justify-center"><Pencil size={18} style={{ color: '#2680EB' }} /></div>
              <div>
                <p className="font-semibold text-slate-900">À partir de zéro</p>
                <p className="text-sm text-slate-500">Crée ton CV de A à Z en remplissant chaque rubrique.</p>
              </div>
            </button>
            <button onClick={startFromUpload} className="w-full text-left flex items-center gap-3 p-4 border border-slate-200 rounded-xl hover:border-blue-500 transition">
              <div className="w-10 h-10 rounded-lg bg-blue-50 flex items-center justify-center"><Upload size={18} style={{ color: '#2680EB' }} /></div>
              <div>
                <p className="font-semibold text-slate-900">Avec un ancien CV</p>
                <p className="text-sm text-slate-500">Importe ton fichier PDF pour le mettre à jour.</p>
              </div>
            </button>
            <button onClick={startFromAI} className="w-full text-left flex items-center gap-3 p-4 border border-slate-200 rounded-xl hover:border-blue-500 transition">
              <div className="w-10 h-10 rounded-lg bg-blue-50 flex items-center justify-center"><Sparkles size={18} style={{ color: '#2680EB' }} /></div>
              <div>
                <p className="font-semibold text-slate-900">En utilisant l'IA</p>
                <p className="text-sm text-slate-500">Charge un exemple complet et personnalise-le.</p>
              </div>
            </button>
          </div>
        </DialogContent>
      </Dialog>
    </div>
  );
};

const DesignPanel = ({ templateId, onChange }) => (
  <div>
    <h3 className="font-semibold text-slate-900 mb-3">Choisir le design du CV</h3>
    <div className="grid grid-cols-2 gap-3">
      {templates.map((t) => (
        <button
          key={t.id}
          onClick={() => onChange(t.id)}
          className={`relative rounded-xl overflow-hidden border-2 transition ${templateId === t.id ? 'border-blue-500 shadow-md' : 'border-transparent hover:border-slate-200'}`}
        >
          <img src={t.image} alt={t.name} className="w-full aspect-[3/4] object-cover" />
          <p className="py-2 text-sm font-medium text-slate-900 bg-white">{t.name}</p>
        </button>
      ))}
    </div>
  </div>
);

const ATSPanel = ({ data }) => {
  const [score] = React.useState(82);
  return (
    <div className="space-y-4">
      <div className="rounded-2xl p-6 bg-white border border-slate-200">
        <div className="flex items-center gap-4">
          <div className="relative w-20 h-20">
            <svg viewBox="0 0 36 36" className="w-full h-full">
              <path d="M18 2.0845 a 15.9155 15.9155 0 1 0 0 31.831 a 15.9155 15.9155 0 1 0 0 -31.831" fill="none" stroke="#E5E7EB" strokeWidth="3" />
              <path d="M18 2.0845 a 15.9155 15.9155 0 1 0 0 31.831 a 15.9155 15.9155 0 1 0 0 -31.831" fill="none" stroke="#2680EB" strokeWidth="3" strokeDasharray={`${score}, 100`} />
            </svg>
            <div className="absolute inset-0 flex items-center justify-center font-bold text-slate-900">{score}</div>
          </div>
          <div>
            <h3 className="font-semibold text-slate-900">Score ATS</h3>
            <p className="text-sm text-slate-600">Votre CV est <span className="font-semibold text-blue-600">compatible</span> avec les filtres ATS</p>
          </div>
        </div>
      </div>
      <div className="rounded-2xl p-5 bg-white border border-slate-200">
        <h4 className="font-semibold text-slate-900 mb-3">Recommandations</h4>
        <ul className="space-y-2 text-sm text-slate-700">
          <li className="flex gap-2"><Lightbulb size={16} className="shrink-0 mt-0.5 text-amber-500" /> Ajoutez plus de mots-clés spécifiques au métier visé.</li>
          <li className="flex gap-2"><Lightbulb size={16} className="shrink-0 mt-0.5 text-amber-500" /> Utilisez des verbes d'action en début de phrase.</li>
          <li className="flex gap-2"><Lightbulb size={16} className="shrink-0 mt-0.5 text-amber-500" /> Quantifiez vos résultats avec des chiffres.</li>
        </ul>
      </div>
    </div>
  );
};

const FixPanel = () => (
  <div className="rounded-2xl p-6 bg-white border border-slate-200">
    <div className="flex items-center gap-3 mb-3">
      <div className="w-10 h-10 rounded-lg bg-blue-50 flex items-center justify-center"><Wand2 size={20} style={{ color: '#2680EB' }} /></div>
      <h3 className="font-semibold text-slate-900">Correction automatique</h3>
    </div>
    <p className="text-sm text-slate-600">Notre IA détecte et corrige automatiquement les fautes d'orthographe et de grammaire dans votre CV.</p>
    <Button className="mt-4 rounded-full text-white" style={{ background: '#2680EB' }}><Sparkles size={14} className="mr-2" /> Lancer la correction</Button>
  </div>
);

const TranslatePanel = ({ data, setData }) => (
  <div className="rounded-2xl p-6 bg-white border border-slate-200">
    <div className="flex items-center gap-3 mb-3">
      <div className="w-10 h-10 rounded-lg bg-blue-50 flex items-center justify-center"><Languages size={20} style={{ color: '#2680EB' }} /></div>
      <h3 className="font-semibold text-slate-900">Traduire le CV</h3>
    </div>
    <p className="text-sm text-slate-600 mb-4">Traduisez votre CV en quelques secondes pour postuler à l'étranger.</p>
    <div className="grid grid-cols-2 gap-3">
      {[{ code: 'en', label: 'English' }, { code: 'es', label: 'Español' }, { code: 'de', label: 'Deutsch' }, { code: 'it', label: 'Italiano' }].map((l) => (
        <Button key={l.code} variant="outline" className="rounded-full justify-start" onClick={() => setData({ ...data, language: l.label })}>
          {l.label}
        </Button>
      ))}
    </div>
  </div>
);

const JobMatchPanel = () => (
  <div className="rounded-2xl p-6 bg-white border border-slate-200">
    <div className="flex items-center gap-3 mb-3">
      <div className="w-10 h-10 rounded-lg bg-blue-50 flex items-center justify-center"><Briefcase size={20} style={{ color: '#2680EB' }} /></div>
      <h3 className="font-semibold text-slate-900">Job Match</h3>
    </div>
    <p className="text-sm text-slate-600">Collez une offre d'emploi et obtenez un score de compatibilité + des conseils pour adapter votre CV.</p>
    <textarea placeholder="Collez ici la description du poste..." rows={6} className="mt-4 w-full p-3 rounded-xl border border-slate-200 text-sm focus:outline-none focus:border-blue-500" />
    <Button className="mt-3 rounded-full text-white" style={{ background: '#2680EB' }}><Sparkles size={14} className="mr-2" /> Analyser l'offre</Button>
  </div>
);

export default Builder;
