import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import Header from '../components/Header';
import Footer from '../components/Footer';
import TemplateCard from '../components/TemplateCard';
import { templates, defaultCV } from '../data/mock';
import { apiCreateCV } from '../lib/api';
import { useAuth } from '../context/AuthContext';
import { useToast } from '../hooks/use-toast';

const categories = [
  { id: 'all', label: 'Tous' },
  { id: 'modern', label: 'Modernes' },
  { id: 'classic', label: 'Classiques' },
  { id: 'creative', label: 'Créatifs' },
  { id: 'simple', label: 'Simples' }
];

const Templates = () => {
  const navigate = useNavigate();
  const { isAuthenticated } = useAuth();
  const { toast } = useToast();
  const [active, setActive] = useState('all');

  const handleUse = async (template) => {
    if (!isAuthenticated) {
      // Save desired template in sessionStorage to use after login
      sessionStorage.setItem('pendingTemplate', template.id);
      navigate('/auth/register');
      return;
    }
    try {
      const id = `builder_${Date.now()}`;
      const cv = await apiCreateCV({ ...defaultCV, id, templateId: template.id, title: `CV ${template.name}` });
      navigate(`/builder/${cv.id}`);
    } catch (e) {
      toast({ title: 'Erreur', description: 'Impossible de créer le CV', variant: 'destructive' });
    }
  };

  return (
    <div className="bg-white min-h-screen">
      <Header />
      <section className="max-w-7xl mx-auto px-4 lg:px-8 py-12">
        <div className="text-center mb-10">
          <h1 className="font-display text-4xl md:text-5xl text-slate-900">Choisis ton modèle</h1>
          <p className="mt-3 text-slate-600">14 designs professionnels, modernes et compatibles ATS</p>
        </div>

        <div className="flex items-center gap-2 overflow-x-auto no-scrollbar pb-4 mb-8 justify-center">
          {categories.map((c) => (
            <button
              key={c.id}
              onClick={() => setActive(c.id)}
              className={`px-5 py-2 rounded-full text-sm font-medium whitespace-nowrap border transition ${
                active === c.id
                  ? 'text-white border-transparent'
                  : 'bg-white text-slate-700 border-slate-200 hover:border-slate-300'
              }`}
              style={active === c.id ? { background: '#2680EB' } : {}}
            >
              {c.label}
            </button>
          ))}
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-6">
          {templates.map((t) => (
            <TemplateCard key={t.id} template={t} onUse={handleUse} onPreview={handleUse} />
          ))}
        </div>
      </section>
      <Footer />
    </div>
  );
};

export default Templates;
