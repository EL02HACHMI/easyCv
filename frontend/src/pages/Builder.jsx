import React, { useState, useEffect, useRef } from 'react';
import { useParams, useNavigate, Link } from 'react-router-dom';
import { Pencil, ChevronDown, Download, Sparkles, ShieldCheck, FileText, Languages, Wand2, Briefcase, Save, Upload, Lightbulb, Palette, Loader2 } from 'lucide-react';
import { Button } from '../components/ui/button';
import { Input } from '../components/ui/input';
import {
  ContactSection, ProfileSection, ExperienceSection, EducationSection,
  SkillsSection, LanguagesSection, HobbiesSection, SocialsSection
} from '../components/BuilderSections';
import CVPreview from '../components/CVPreview';
import { templates, sampleCV, defaultCV } from '../data/mock';
import { apiGetCV, apiUpdateCV, apiCreateCV, apiAIProfile, apiAIExperience, apiAIATS, apiAICorrect, apiAITranslate, apiAIJobMatch, apiDownloadPDF, apiImportPDF } from '../lib/api';
import { useAuth } from '../context/AuthContext';
import { useToast } from '../hooks/use-toast';
import { getErrorMessage } from '../lib/errors';
import AIAssistant from '../components/AIAssistant';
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
  const { isAuthenticated, loading: authLoading } = useAuth();
  const { toast } = useToast();
  const [data, setData] = useState(null);
  const [activeTab, setActiveTab] = useState('edit');
  const [showOnboard, setShowOnboard] = useState(false);
  const [openSections, setOpenSections] = useState({ contact: true, profile: false, experiences: false, educations: false, skills: false, languages: false, hobbies: false, socials: false });
  const [titleEdit, setTitleEdit] = useState(false);
  const [aiBusy, setAiBusy] = useState(false);
  const [pdfBusy, setPdfBusy] = useState(false);
  const [savingState, setSavingState] = useState('saved'); // 'saved' | 'saving'
  const isFirstLoad = useRef(true);
  const fileInputRef = useRef(null);

  useEffect(() => {
    if (!authLoading && !isAuthenticated) { navigate('/auth/login'); return; }
    if (isAuthenticated) {
      apiGetCV(id)
        .then((cv) => {
          setData(cv);
          if (!cv.contact?.firstName && !cv.profile) setShowOnboard(true);
        })
        .catch(async () => {
          // Not found, create
          try {
            const cv = await apiCreateCV({ ...defaultCV, id });
            setData(cv);
            setShowOnboard(true);
          } catch (e) {
            toast({ title: 'Erreur', description: 'Impossible de charger ce CV', variant: 'destructive' });
            navigate('/dashboard');
          }
        });
    }
  }, [id, isAuthenticated, authLoading]);

  // Auto-save on data change (debounced)
  useEffect(() => {
    if (!data) return;
    if (isFirstLoad.current) { isFirstLoad.current = false; return; }
    setSavingState('saving');
    const t = setTimeout(() => {
      apiUpdateCV(data.id, data)
        .then(() => setSavingState('saved'))
        .catch(() => setSavingState('saved'));
    }, 800);
    return () => clearTimeout(t);
  }, [data]);

  if (!data) {
    return <div className="min-h-screen flex items-center justify-center"><Loader2 className="animate-spin text-blue-500" size={32} /></div>;
  }

  const template = templates.find((t) => t.id === data.templateId) || templates[0];

  const toggleSection = (key) => setOpenSections((prev) => ({ ...prev, [key]: !prev[key] }));

  const startFromScratch = () => setShowOnboard(false);
  const startFromAI = () => {
    setShowOnboard(false);
    setData({ ...sampleCV, id: data.id, templateId: data.templateId, title: data.title });
    toast({ title: 'CV de démonstration chargé', description: 'Personnalisez-le avec vos informations.' });
  };
  const startFromUpload = () => {
    setShowOnboard(false);
    fileInputRef.current?.click();
  };

  const handlePdfImport = async (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    e.target.value = '';
    setAiBusy(true);
    toast({ title: 'Analyse du CV en cours...', description: "L'IA extrait vos informations, patientez ~10 secondes." });
    try {
      const parsed = await apiImportPDF(file, data.language);
      setData((d) => ({
        ...d,
        contact: { ...d.contact, ...parsed.contact },
        profile: parsed.profile || d.profile,
        experiences: parsed.experiences?.length ? parsed.experiences : d.experiences,
        educations: parsed.educations?.length ? parsed.educations : d.educations,
        skills: parsed.skills?.length ? parsed.skills : d.skills,
        languages: parsed.languages?.length ? parsed.languages : d.languages,
        hobbies: parsed.hobbies?.length ? parsed.hobbies : d.hobbies,
        socials: parsed.socials?.length ? parsed.socials : d.socials,
      }));
      toast({ title: 'CV importé !', description: 'Vérifiez et complétez les informations extraites.' });
    } catch (err) {
      toast({ title: 'Échec import', description: getErrorMessage(err, "Impossible de lire ce PDF"), variant: 'destructive' });
    } finally { setAiBusy(false); }
  };

  const handleAIProfile = async () => {
    setAiBusy(true);
    try {
      const res = await apiAIProfile({ contact: data.contact, experiences: data.experiences, language: data.language });
      setData((d) => ({ ...d, profile: res.text }));
      toast({ title: 'Profil généré par IA' });
    } catch (e) {
      toast({ title: 'Erreur IA', description: getErrorMessage(e, 'Réessayez'), variant: 'destructive' });
    } finally { setAiBusy(false); }
  };

  const handleAIExperience = async (expId) => {
    const exp = data.experiences.find(e => e.id === expId);
    if (!exp) return;
    setAiBusy(true);
    try {
      const res = await apiAIExperience({ jobTitle: exp.jobTitle || 'Poste', company: exp.company, location: exp.location, language: data.language });
      setData((d) => ({
        ...d,
        experiences: d.experiences.map((e) => e.id === expId ? { ...e, description: res.text } : e)
      }));
      toast({ title: 'Description générée' });
    } catch (e) {
      toast({ title: 'Erreur IA', variant: 'destructive' });
    } finally { setAiBusy(false); }
  };

  const handleDirectDownload = async () => {
    setPdfBusy(true);
    try {
      await apiUpdateCV(data.id, data);
      const blob = await apiDownloadPDF(data.id);
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = `${(data.title || 'CV').replace(/[^a-z0-9-_ ]/gi, '_')}.pdf`;
      document.body.appendChild(a); a.click(); a.remove();
      URL.revokeObjectURL(url);
      toast({ title: 'PDF téléchargé' });
    } catch (e) {
      toast({ title: 'Erreur', description: getErrorMessage(e, 'Échec du téléchargement'), variant: 'destructive' });
    } finally { setPdfBusy(false); }
  };

  const goPlan = () => navigate(`/plan/byCurriculum/${data.id}`);

  const handleTemplateChange = (tplId) => setData((d) => ({ ...d, templateId: tplId }));

  return (
    <div className="min-h-screen bg-slate-50">
      <header className="bg-white border-b border-slate-200 sticky top-0 z-30">
        <div className="px-4 lg:px-6 h-16 flex items-center justify-between gap-3">
          <div className="flex items-center gap-3">
            <Link to="/dashboard" className="flex items-center gap-2 mr-4">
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
            <Button onClick={handleDirectDownload} disabled={pdfBusy} className="rounded-full text-white" style={{ background: '#2680EB' }}>
              {pdfBusy ? <Loader2 className="animate-spin mr-2" size={16} /> : <Download size={16} className="mr-2" />}
              Télécharger CV
            </Button>
          </div>
        </div>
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

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-0">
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

          {activeTab === 'design' && <DesignPanel templateId={data.templateId} onChange={handleTemplateChange} />}
          {activeTab === 'ats' && <ATSPanel data={data} />}
          {activeTab === 'fix' && <FixPanel data={data} setData={setData} />}
          {activeTab === 'translate' && <TranslatePanel data={data} setData={setData} />}
          {activeTab === 'jobmatch' && <JobMatchPanel data={data} />}
        </div>

        <div className="relative bg-slate-100 min-h-[calc(100vh-128px)] p-4 lg:p-8">
          <div className="absolute top-3 right-4 text-xs font-medium z-10 inline-flex items-center gap-1.5">
            <span className={`w-2 h-2 rounded-full ${savingState === 'saving' ? 'bg-amber-500 animate-pulse' : 'bg-emerald-500'}`} />
            <span className={savingState === 'saving' ? 'text-amber-600' : 'text-emerald-600'}>
              {savingState === 'saving' ? 'Enregistrement...' : 'Enregistré'}
            </span>
          </div>
          <div className="max-w-[640px] mx-auto cv-shadow cv-paper rounded-md">
            <CVPreview data={data} template={template} />
          </div>
        </div>
      </div>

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
                <p className="text-sm text-slate-500">Importe ton fichier PDF, l'IA extraira tes informations.</p>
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

      <input ref={fileInputRef} type="file" accept="application/pdf,.pdf" className="hidden" onChange={handlePdfImport} />

      <AIAssistant cv={data} />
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
  const [result, setResult] = useState(null);
  const [busy, setBusy] = useState(false);
  const { toast } = useToast();

  const run = async () => {
    setBusy(true);
    try {
      const r = await apiAIATS(data);
      setResult(r);
    } catch (e) {
      toast({ title: 'Erreur ATS', variant: 'destructive' });
    } finally { setBusy(false); }
  };

  const score = result?.score ?? 0;

  return (
    <div className="space-y-4">
      <div className="rounded-2xl p-6 bg-white border border-slate-200">
        <div className="flex items-center gap-4">
          <div className="relative w-20 h-20">
            <svg viewBox="0 0 36 36" className="w-full h-full">
              <path d="M18 2.0845 a 15.9155 15.9155 0 1 0 0 31.831 a 15.9155 15.9155 0 1 0 0 -31.831" fill="none" stroke="#E5E7EB" strokeWidth="3" />
              <path d="M18 2.0845 a 15.9155 15.9155 0 1 0 0 31.831 a 15.9155 15.9155 0 1 0 0 -31.831" fill="none" stroke="#2680EB" strokeWidth="3" strokeDasharray={`${score}, 100`} />
            </svg>
            <div className="absolute inset-0 flex items-center justify-center font-bold text-slate-900">{result ? score : '?'}</div>
          </div>
          <div>
            <h3 className="font-semibold text-slate-900">Score ATS</h3>
            <p className="text-sm text-slate-600">{result ? (score >= 70 ? 'Compatible' : 'À améliorer') : 'Lancez l\'analyse pour obtenir votre score'}</p>
            <Button onClick={run} disabled={busy} size="sm" className="mt-3 rounded-full text-white" style={{ background: '#2680EB' }}>
              {busy ? <Loader2 className="animate-spin mr-1" size={12} /> : <Sparkles size={12} className="mr-1" />} Analyser
            </Button>
          </div>
        </div>
      </div>
      {result?.recommendations?.length > 0 && (
        <div className="rounded-2xl p-5 bg-white border border-slate-200">
          <h4 className="font-semibold text-slate-900 mb-3">Recommandations</h4>
          <ul className="space-y-2 text-sm text-slate-700">
            {result.recommendations.map((r, i) => (
              <li key={i} className="flex gap-2"><Lightbulb size={16} className="shrink-0 mt-0.5 text-amber-500" /> {r}</li>
            ))}
          </ul>
        </div>
      )}
      {result?.strengths?.length > 0 && (
        <div className="rounded-2xl p-5 bg-emerald-50 border border-emerald-200">
          <h4 className="font-semibold text-emerald-900 mb-3">Points forts</h4>
          <ul className="space-y-1 text-sm text-emerald-800">
            {result.strengths.map((s, i) => <li key={i}>✓ {s}</li>)}
          </ul>
        </div>
      )}
    </div>
  );
};

const FixPanel = ({ data, setData }) => {
  const [busy, setBusy] = useState(false);
  const { toast } = useToast();

  const correctAll = async () => {
    setBusy(true);
    try {
      const next = { ...data };
      if (data.profile) {
        const r = await apiAICorrect({ text: data.profile, language: data.language });
        next.profile = r.text;
      }
      next.experiences = [];
      for (const e of data.experiences) {
        if (e.description) {
          const r = await apiAICorrect({ text: e.description, language: data.language });
          next.experiences.push({ ...e, description: r.text });
        } else {
          next.experiences.push(e);
        }
      }
      setData(next);
      toast({ title: 'Texte corrigé', description: 'Le contenu de votre CV a été corrigé par l\'IA.' });
    } catch (e) {
      toast({ title: 'Erreur', variant: 'destructive' });
    } finally { setBusy(false); }
  };

  return (
    <div className="rounded-2xl p-6 bg-white border border-slate-200">
      <div className="flex items-center gap-3 mb-3">
        <div className="w-10 h-10 rounded-lg bg-blue-50 flex items-center justify-center"><Wand2 size={20} style={{ color: '#2680EB' }} /></div>
        <h3 className="font-semibold text-slate-900">Correction automatique</h3>
      </div>
      <p className="text-sm text-slate-600">Notre IA détecte et corrige automatiquement les fautes d'orthographe et de grammaire dans votre CV.</p>
      <Button onClick={correctAll} disabled={busy} className="mt-4 rounded-full text-white" style={{ background: '#2680EB' }}>
        {busy ? <Loader2 className="animate-spin mr-2" size={14} /> : <Sparkles size={14} className="mr-2" />} Lancer la correction
      </Button>
    </div>
  );
};

const TranslatePanel = ({ data, setData }) => {
  const [busy, setBusy] = useState(false);
  const { toast } = useToast();

  const translate = async (lang) => {
    setBusy(true);
    try {
      const r = await apiAITranslate(data, lang);
      if (r?.cv) {
        setData({ ...r.cv, id: data.id, ownerId: data.ownerId });
        toast({ title: 'CV traduit', description: `Traduit vers ${lang}` });
      }
    } catch (e) {
      toast({ title: 'Erreur traduction', variant: 'destructive' });
    } finally { setBusy(false); }
  };

  return (
    <div className="rounded-2xl p-6 bg-white border border-slate-200">
      <div className="flex items-center gap-3 mb-3">
        <div className="w-10 h-10 rounded-lg bg-blue-50 flex items-center justify-center"><Languages size={20} style={{ color: '#2680EB' }} /></div>
        <h3 className="font-semibold text-slate-900">Traduire le CV</h3>
      </div>
      <p className="text-sm text-slate-600 mb-4">Traduisez votre CV en quelques secondes pour postuler à l'étranger.</p>
      <div className="grid grid-cols-2 gap-3">
        {['English', 'Español', 'Deutsch', 'Italiano'].map((l) => (
          <Button key={l} variant="outline" disabled={busy} className="rounded-full justify-start" onClick={() => translate(l)}>
            {busy ? <Loader2 className="animate-spin mr-2" size={14} /> : null} {l}
          </Button>
        ))}
      </div>
    </div>
  );
};

const JobMatchPanel = ({ data }) => {
  const [job, setJob] = useState('');
  const [result, setResult] = useState(null);
  const [busy, setBusy] = useState(false);
  const { toast } = useToast();

  const analyze = async () => {
    if (!job.trim()) { toast({ title: 'Collez une offre', variant: 'destructive' }); return; }
    setBusy(true);
    try {
      const r = await apiAIJobMatch(data, job);
      setResult(r);
    } catch (e) {
      toast({ title: 'Erreur', variant: 'destructive' });
    } finally { setBusy(false); }
  };

  return (
    <div className="space-y-4">
      <div className="rounded-2xl p-6 bg-white border border-slate-200">
        <div className="flex items-center gap-3 mb-3">
          <div className="w-10 h-10 rounded-lg bg-blue-50 flex items-center justify-center"><Briefcase size={20} style={{ color: '#2680EB' }} /></div>
          <h3 className="font-semibold text-slate-900">Job Match</h3>
        </div>
        <p className="text-sm text-slate-600">Collez une offre d'emploi pour obtenir un score de compatibilité et des conseils.</p>
        <textarea value={job} onChange={(e) => setJob(e.target.value)} placeholder="Collez ici la description du poste..." rows={6} className="mt-4 w-full p-3 rounded-xl border border-slate-200 text-sm focus:outline-none focus:border-blue-500" />
        <Button onClick={analyze} disabled={busy} className="mt-3 rounded-full text-white" style={{ background: '#2680EB' }}>
          {busy ? <Loader2 className="animate-spin mr-2" size={14} /> : <Sparkles size={14} className="mr-2" />} Analyser l'offre
        </Button>
      </div>
      {result && (
        <>
          <div className="rounded-2xl p-5 bg-white border border-slate-200">
            <p className="text-sm text-slate-500">Score de compatibilité</p>
            <div className="flex items-baseline gap-2 mt-1">
              <span className="text-4xl font-bold" style={{ color: '#2680EB' }}>{result.score}</span>
              <span className="text-slate-500">/ 100</span>
            </div>
            <div className="h-2 bg-slate-100 rounded-full mt-3 overflow-hidden">
              <div className="h-full rounded-full" style={{ width: `${result.score}%`, background: '#2680EB' }} />
            </div>
          </div>
          {result.matchedSkills?.length > 0 && (
            <div className="rounded-2xl p-5 bg-emerald-50 border border-emerald-200">
              <h4 className="font-semibold text-emerald-900 mb-2">Compétences correspondantes</h4>
              <div className="flex flex-wrap gap-2">{result.matchedSkills.map((s, i) => <span key={i} className="px-2.5 py-1 rounded-full bg-white text-emerald-700 text-xs font-medium border border-emerald-200">{s}</span>)}</div>
            </div>
          )}
          {result.missingKeywords?.length > 0 && (
            <div className="rounded-2xl p-5 bg-amber-50 border border-amber-200">
              <h4 className="font-semibold text-amber-900 mb-2">Mots-clés manquants</h4>
              <div className="flex flex-wrap gap-2">{result.missingKeywords.map((s, i) => <span key={i} className="px-2.5 py-1 rounded-full bg-white text-amber-700 text-xs font-medium border border-amber-200">{s}</span>)}</div>
            </div>
          )}
          {result.advice?.length > 0 && (
            <div className="rounded-2xl p-5 bg-white border border-slate-200">
              <h4 className="font-semibold text-slate-900 mb-2">Conseils</h4>
              <ul className="space-y-1 text-sm text-slate-700">{result.advice.map((a, i) => <li key={i} className="flex gap-2"><Lightbulb size={14} className="shrink-0 mt-0.5 text-amber-500" /> {a}</li>)}</ul>
            </div>
          )}
        </>
      )}
    </div>
  );
};

export default Builder;
