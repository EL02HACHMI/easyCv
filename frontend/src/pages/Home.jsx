import React from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { Sparkles, CheckCircle2, SpellCheck, Languages, Star, ArrowRight } from 'lucide-react';
import Header from '../components/Header';
import Footer from '../components/Footer';
import TemplateCard from '../components/TemplateCard';
import { Button } from '../components/ui/button';
import { templates, testimonials, partnerLogos } from '../data/mock';
import { apiCreateCV } from '../lib/api';
import { useAuth } from '../context/AuthContext';
import { defaultCV } from '../data/mock';

const Home = () => {
  const navigate = useNavigate();
  const { isAuthenticated } = useAuth();

  const handleUseTemplate = async (template) => {
    if (!isAuthenticated) {
      sessionStorage.setItem('pendingTemplate', template.id);
      navigate('/auth/register');
      return;
    }
    try {
      const id = `builder_${Date.now()}`;
      const cv = await apiCreateCV({ ...defaultCV, id, templateId: template.id, title: `CV ${template.name}` });
      navigate(`/builder/${cv.id}`);
    } catch (_) {
      navigate('/templates');
    }
  };

  return (
    <div className="bg-white min-h-screen">
      <Header />

      {/* Hero */}
      <section className="relative overflow-hidden">
        <div className="absolute inset-0 -z-10" style={{ background: 'radial-gradient(1200px 500px at 80% -10%, rgba(38,128,235,0.08), transparent 60%), radial-gradient(800px 400px at 0% 100%, rgba(38,128,235,0.06), transparent 60%)' }} />
        <div className="max-w-7xl mx-auto px-4 lg:px-8 pt-16 lg:pt-24 pb-16">
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-12 items-center">
            <div>
              <div className="inline-flex items-center gap-2 px-3 py-1.5 rounded-full bg-blue-50 text-sm text-blue-700 font-medium mb-6">
                <Sparkles size={14} /> Rédaction par IA • Compatible ATS
              </div>
              <h1 className="font-display text-4xl md:text-6xl text-slate-900 leading-[1.05]">
                Créez un CV professionnel
                <span className="block text-gradient">en quelques minutes</span>
              </h1>
              <p className="mt-6 text-lg text-slate-600 max-w-xl leading-relaxed">
                Sélectionnez un modèle, laissez l'IA rédiger votre contenu et téléchargez votre CV au format PDF haute qualité. Compatible avec les filtres ATS des recruteurs.
              </p>
              <div className="mt-8 flex flex-col sm:flex-row items-stretch sm:items-center gap-3">
                <Link to="/templates">
                  <Button className="text-white rounded-full px-7 py-6 text-base font-semibold w-full sm:w-auto" style={{ background: '#2680EB' }}>
                    Créer mon CV avec l'IA <ArrowRight className="ml-2" size={18} />
                  </Button>
                </Link>
                <Link to="/templates">
                  <Button variant="outline" className="rounded-full px-7 py-6 text-base font-semibold border-slate-300 w-full sm:w-auto">
                    Voir les modèles
                  </Button>
                </Link>
              </div>
              <div className="mt-8 flex items-center gap-6">
                <div className="flex items-center gap-1">
                  {[...Array(5)].map((_, i) => (
                    <Star key={i} size={18} fill="#FFB800" stroke="#FFB800" />
                  ))}
                </div>
                <p className="text-sm text-slate-600">
                  <span className="font-semibold text-slate-900">4,9/5</span> sur Trustpilot • +2 840 500 CV créés
                </p>
              </div>
            </div>

            <div className="relative">
              <div className="relative aspect-[4/5] rounded-2xl overflow-hidden cv-shadow bg-white">
                <img
                  src="https://images.unsplash.com/photo-1586281380349-632531db7ed4?w=900&q=80"
                  alt="Aperçu CV easyCV"
                  className="w-full h-full object-cover"
                />
              </div>
              <div className="absolute -left-6 -bottom-6 bg-white rounded-xl p-4 shadow-xl border border-slate-100 flex items-center gap-3">
                <div className="w-10 h-10 rounded-full bg-emerald-100 flex items-center justify-center">
                  <CheckCircle2 className="text-emerald-600" size={20} />
                </div>
                <div>
                  <p className="text-xs text-slate-500">Score ATS</p>
                  <p className="font-bold text-slate-900">94 / 100</p>
                </div>
              </div>
              <div className="absolute -right-4 -top-4 bg-white rounded-xl p-4 shadow-xl border border-slate-100 flex items-center gap-3">
                <div className="w-10 h-10 rounded-full bg-blue-100 flex items-center justify-center">
                  <Sparkles className="text-blue-600" size={20} />
                </div>
                <div>
                  <p className="text-xs text-slate-500">IA</p>
                  <p className="font-bold text-slate-900">Texte généré</p>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Partners */}
      <section className="py-10 border-y border-slate-100 bg-slate-50/50">
        <div className="max-w-7xl mx-auto px-4 lg:px-8">
          <p className="text-center text-sm text-slate-500 mb-6">Vous aussi, intégrez de grandes entreprises*</p>
          <div className="flex flex-wrap items-center justify-center gap-8 md:gap-14 opacity-70">
            {partnerLogos.map((p) => (
              <img key={p.name} src={p.logo} alt={p.name} className="h-7 md:h-8" />
            ))}
          </div>
        </div>
      </section>

      {/* How it works */}
      <section id="how" className="py-20">
        <div className="max-w-7xl mx-auto px-4 lg:px-8">
          <div className="text-center mb-12">
            <h2 className="font-display text-3xl md:text-4xl text-slate-900">Créer un CV en 3 étapes</h2>
            <p className="mt-3 text-slate-600">Simple, rapide et professionnel</p>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            {[
              { step: 1, title: 'Choisissez un modèle', desc: 'Plus de 14 designs professionnels adaptés à votre profil et secteur.' },
              { step: 2, title: 'Personnalisez avec l\'IA', desc: 'Remplissez chaque section, l\'IA rédige et optimise votre contenu.' },
              { step: 3, title: 'Téléchargez en PDF', desc: 'Exportez votre CV en PDF haute qualité, prêt à envoyer.' }
            ].map((s) => (
              <div key={s.step} className="p-7 rounded-2xl border border-slate-200 bg-white hover-lift">
                <div className="w-10 h-10 rounded-full text-white flex items-center justify-center font-bold mb-4" style={{ background: '#2680EB' }}>
                  {s.step}
                </div>
                <h3 className="font-display text-xl text-slate-900">{s.title}</h3>
                <p className="mt-2 text-slate-600 text-sm leading-relaxed">{s.desc}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Templates preview */}
      <section className="py-16 bg-slate-50">
        <div className="max-w-7xl mx-auto px-4 lg:px-8">
          <div className="flex items-end justify-between mb-10">
            <div>
              <h2 className="font-display text-3xl md:text-4xl text-slate-900">Choisissez un modèle</h2>
              <p className="mt-2 text-slate-600">Modèles modernes, élégants et compatibles ATS</p>
            </div>
            <Link to="/templates" className="text-sm font-medium" style={{ color: '#2680EB' }}>Voir tous les modèles <ArrowRight size={14} className="inline" /></Link>
          </div>
          <div className="grid grid-cols-2 md:grid-cols-4 gap-5">
            {templates.slice(0, 8).map((t) => (
              <TemplateCard key={t.id} template={t} onUse={handleUseTemplate} onPreview={handleUseTemplate} />
            ))}
          </div>
        </div>
      </section>

      {/* Features */}
      <section id="features" className="py-20">
        <div className="max-w-7xl mx-auto px-4 lg:px-8">
          <div className="text-center mb-12">
            <h2 className="font-display text-3xl md:text-4xl text-slate-900">Toutes les fonctionnalités IA</h2>
            <p className="mt-3 text-slate-600">Un accompagnement complet pour votre candidature</p>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-5">
            {[
              { icon: Sparkles, title: 'Rédaction par IA', desc: 'L\'IA propose des formulations professionnelles selon votre profil.' },
              { icon: CheckCircle2, title: 'Compatible ATS', desc: 'Vérification automatique pour passer les filtres des recruteurs.' },
              { icon: SpellCheck, title: 'Correction', desc: 'Correcteur intégré pour un texte impeccable sans fautes.' },
              { icon: Languages, title: 'Traduction', desc: 'Traduisez votre CV en anglais, espagnol et autres langues.' }
            ].map((f, i) => (
              <div key={i} className="p-6 rounded-2xl border border-slate-200 bg-white hover-lift">
                <div className="w-12 h-12 rounded-xl flex items-center justify-center mb-4" style={{ background: 'rgba(38,128,235,0.1)' }}>
                  <f.icon size={22} style={{ color: '#2680EB' }} />
                </div>
                <h3 className="font-semibold text-slate-900">{f.title}</h3>
                <p className="mt-2 text-sm text-slate-600 leading-relaxed">{f.desc}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Testimonials */}
      <section className="py-20 bg-slate-50">
        <div className="max-w-7xl mx-auto px-4 lg:px-8">
          <div className="text-center mb-12">
            <h2 className="font-display text-3xl md:text-4xl text-slate-900">Ce que disent nos utilisateurs</h2>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            {testimonials.map((t) => (
              <div key={t.id} className="p-7 rounded-2xl bg-white border border-slate-200">
                <div className="flex items-center gap-1 mb-4">
                  {[...Array(5)].map((_, i) => (
                    <Star key={i} size={16} fill="#FFB800" stroke="#FFB800" />
                  ))}
                </div>
                <p className="text-slate-700 leading-relaxed text-sm">“{t.text}”</p>
                <div className="mt-5 flex items-center gap-3">
                  <img src={t.avatar} alt={t.name} className="w-11 h-11 rounded-full object-cover" />
                  <div>
                    <p className="font-semibold text-slate-900 text-sm">{t.name}</p>
                    <p className="text-xs text-slate-500">{t.role}</p>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* CTA */}
      <section className="py-20">
        <div className="max-w-5xl mx-auto px-4 lg:px-8">
          <div className="rounded-3xl p-10 md:p-14 text-center" style={{ background: 'linear-gradient(135deg, #EAF2FE 0%, #F8FBFF 100%)' }}>
            <h2 className="font-display text-3xl md:text-4xl text-slate-900">Prêt à créer votre CV ?</h2>
            <p className="mt-3 text-slate-600 max-w-xl mx-auto">Commencez gratuitement, choisissez un modèle et laissez l'IA faire le reste.</p>
            <Link to="/templates">
              <Button className="mt-8 text-white rounded-full px-8 py-6 text-base font-semibold" style={{ background: '#2680EB' }}>
                Créer mon CV maintenant <ArrowRight className="ml-2" size={18} />
              </Button>
            </Link>
          </div>
        </div>
      </section>

      {/* FAQ */}
      <section id="faq" className="py-16 bg-slate-50">
        <div className="max-w-4xl mx-auto px-4 lg:px-8">
          <h2 className="font-display text-3xl md:text-4xl text-slate-900 text-center mb-10">Questions fréquentes</h2>
          <div className="space-y-3">
            {[
              { q: 'Comment créer un CV avec l\'intelligence artificielle ?', a: 'Choisissez un modèle, ajoutez vos informations et laissez l\'IA générer du contenu adapté et percutant pour chaque section.' },
              { q: 'Mes CV sont-ils compatibles ATS ?', a: 'Oui, tous nos modèles sont conçus pour passer les filtres ATS utilisés par les logiciels de recrutement.' },
              { q: 'Combien de temps pour créer mon CV ?', a: 'La plupart de nos utilisateurs créent leur CV en moins de 10 minutes grâce à notre interface guidée.' },
              { q: 'Puis-je modifier mon CV après l\'avoir généré ?', a: 'Bien sûr. Chaque CV est entièrement personnalisable : design, photo, expériences, compétences…' }
            ].map((item, i) => (
              <details key={i} className="group rounded-xl border border-slate-200 bg-white p-5">
                <summary className="font-semibold text-slate-900 cursor-pointer list-none flex justify-between items-center">
                  {item.q}
                  <span className="ml-4 text-slate-400 group-open:rotate-45 transition-transform text-2xl leading-none">+</span>
                </summary>
                <p className="mt-3 text-slate-600 text-sm leading-relaxed">{item.a}</p>
              </details>
            ))}
          </div>
        </div>
      </section>

      <Footer />
    </div>
  );
};

export default Home;
