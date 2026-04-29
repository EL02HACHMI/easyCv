import React, { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Plus, Trash2, FileText, Pencil, Calendar, Loader2 } from 'lucide-react';
import { Button } from '../components/ui/button';
import Header from '../components/Header';
import Footer from '../components/Footer';
import { useAuth } from '../context/AuthContext';
import { apiListCVs, apiCreateCV, apiDeleteCV } from '../lib/api';
import { defaultCV, templates } from '../data/mock';
import { useToast } from '../hooks/use-toast';

const Dashboard = () => {
  const navigate = useNavigate();
  const { isAuthenticated, loading: authLoading } = useAuth();
  const { toast } = useToast();
  const [cvs, setCvs] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!authLoading && !isAuthenticated) {
      navigate('/auth/login');
      return;
    }
    if (isAuthenticated) {
      apiListCVs()
        .then((data) => setCvs(data || []))
        .catch(() => toast({ title: 'Erreur', description: 'Impossible de charger les CV', variant: 'destructive' }))
        .finally(() => setLoading(false));
    }
  }, [isAuthenticated, authLoading]);

  const handleNew = async () => {
    try {
      const id = `builder_${Date.now()}`;
      const cv = await apiCreateCV({ ...defaultCV, id });
      navigate(`/builder/${cv.id}`);
    } catch (e) {
      toast({ title: 'Erreur', variant: 'destructive' });
    }
  };

  const handleDelete = async (id) => {
    try {
      await apiDeleteCV(id);
      setCvs(cvs.filter(c => c.id !== id));
      toast({ title: 'CV supprimé' });
    } catch (e) {
      toast({ title: 'Erreur', variant: 'destructive' });
    }
  };

  const getTemplate = (id) => templates.find((t) => t.id === id) || templates[0];

  return (
    <div className="min-h-screen bg-slate-50">
      <Header />
      <section className="max-w-7xl mx-auto px-4 lg:px-8 py-12">
        <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4 mb-8">
          <div>
            <h1 className="font-display text-3xl text-slate-900">Mon espace</h1>
            <p className="text-slate-600 mt-1">Gérez et personnalisez vos CV</p>
          </div>
          <div className="flex gap-3">
            <Button onClick={() => navigate('/templates')} variant="outline" className="rounded-full px-5">Choisir un modèle</Button>
            <Button onClick={handleNew} className="rounded-full px-5 text-white" style={{ background: '#2680EB' }}>
              <Plus size={16} className="mr-1" /> Nouveau CV
            </Button>
          </div>
        </div>

        {loading ? (
          <div className="flex justify-center py-16"><Loader2 className="animate-spin text-blue-500" size={32} /></div>
        ) : cvs.length === 0 ? (
          <div className="rounded-2xl bg-white border border-slate-200 p-12 text-center">
            <div className="w-16 h-16 rounded-full bg-blue-50 flex items-center justify-center mx-auto mb-4">
              <FileText size={28} style={{ color: '#2680EB' }} />
            </div>
            <h3 className="font-display text-xl text-slate-900">Aucun CV pour le moment</h3>
            <p className="text-slate-600 mt-2">Créez votre premier CV en quelques minutes</p>
            <Button onClick={handleNew} className="mt-6 rounded-full px-6 text-white" style={{ background: '#2680EB' }}>
              Créer mon premier CV
            </Button>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
            {cvs.map((cv) => {
              const tpl = getTemplate(cv.templateId);
              return (
                <div key={cv.id} className="rounded-2xl bg-white border border-slate-200 overflow-hidden hover-lift">
                  <div className="aspect-[3/4] bg-slate-100 overflow-hidden">
                    <img src={tpl.image} alt={tpl.name} className="w-full h-full object-cover" />
                  </div>
                  <div className="p-4">
                    <p className="font-semibold text-slate-900 truncate">{cv.title || 'CV sans titre'}</p>
                    <p className="text-xs text-slate-500 mt-1 flex items-center gap-1"><Calendar size={12} /> Modifié le {cv.updatedAt ? new Date(cv.updatedAt).toLocaleDateString('fr-FR') : '-'}</p>
                    <div className="flex gap-2 mt-4">
                      <Button onClick={() => navigate(`/builder/${cv.id}`)} className="flex-1 rounded-full text-white" style={{ background: '#2680EB' }}>
                        <Pencil size={14} className="mr-1" /> Modifier
                      </Button>
                      <Button onClick={() => handleDelete(cv.id)} variant="outline" className="rounded-full px-3" aria-label="Supprimer">
                        <Trash2 size={14} className="text-red-500" />
                      </Button>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </section>
      <Footer />
    </div>
  );
};

export default Dashboard;
