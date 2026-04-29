import React, { useState } from 'react';
import { useNavigate, useParams, Link } from 'react-router-dom';
import { Check, ChevronLeft, Sparkles, Shield, Zap, FileText, Download, Loader2 } from 'lucide-react';
import { Button } from '../components/ui/button';
import { plans } from '../data/mock';
import { useToast } from '../hooks/use-toast';
import { apiDownloadPDF } from '../lib/api';
import { useAuth } from '../context/AuthContext';

const Plan = () => {
  const navigate = useNavigate();
  const { id } = useParams();
  const { isAuthenticated } = useAuth();
  const { toast } = useToast();
  const [busy, setBusy] = useState(false);

  const handleSelect = async (plan) => {
    if (!isAuthenticated) {
      navigate('/auth/login');
      return;
    }
    // Payment disabled - direct PDF download
    setBusy(true);
    try {
      const blob = await apiDownloadPDF(id);
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = `easyCV-${id}.pdf`;
      document.body.appendChild(a); a.click(); a.remove();
      URL.revokeObjectURL(url);
      toast({ title: 'PDF téléchargé', description: 'Le paiement est désactivé pendant la phase de démo.' });
    } catch (e) {
      toast({ title: 'Erreur', description: 'Impossible de télécharger le PDF', variant: 'destructive' });
    } finally { setBusy(false); }
  };

  return (
    <div className="min-h-screen bg-white">
      <header className="border-b border-slate-200 bg-white sticky top-0 z-30">
        <div className="max-w-7xl mx-auto px-4 lg:px-8 h-16 flex items-center justify-between">
          <Link to="/" className="flex items-center gap-2">
            <div className="w-9 h-9 rounded-lg flex items-center justify-center" style={{ background: '#2680EB' }}>
              <FileText className="text-white" size={20} />
            </div>
            <div className="flex items-baseline">
              <span className="font-display text-xl text-slate-900">easy</span>
              <span className="font-display text-xl" style={{ color: '#2680EB' }}>CV</span>
            </div>
          </Link>
          <button onClick={() => navigate(`/builder/${id}`)} className="text-sm text-slate-600 hover:text-slate-900 inline-flex items-center gap-1">
            <ChevronLeft size={16} /> Retour à mon CV
          </button>
        </div>
      </header>

      <section className="max-w-6xl mx-auto px-4 lg:px-8 pt-12 pb-6 text-center">
        <div className="inline-flex items-center gap-2 px-3 py-1.5 rounded-full bg-blue-50 text-sm text-blue-700 font-medium mb-5">
          <Sparkles size={14} /> Votre CV est prêt
        </div>
        <h1 className="font-display text-4xl md:text-5xl text-slate-900">Télécharge ton CV en PDF</h1>
        <p className="mt-4 text-slate-600 max-w-2xl mx-auto leading-relaxed">
          Choisis le plan qui te correspond pour télécharger ton CV en PDF haute qualité, profiter de tous les modèles premium et des fonctionnalités IA illimitées.
        </p>
      </section>

      <section className="max-w-6xl mx-auto px-4 lg:px-8 py-10">
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          {plans.map((plan) => (
            <div
              key={plan.id}
              className={`relative rounded-3xl p-7 bg-white border ${plan.highlight ? 'border-transparent shadow-2xl' : 'border-slate-200'}`}
              style={plan.highlight ? { boxShadow: '0 20px 60px rgba(38,128,235,0.18)', borderColor: '#2680EB' } : {}}
            >
              {plan.badge && (
                <div className="absolute -top-3 left-1/2 -translate-x-1/2 px-4 py-1.5 rounded-full text-xs font-semibold text-white"
                  style={{ background: plan.highlight ? '#2680EB' : '#0F172A' }}>
                  {plan.badge}
                </div>
              )}
              <h3 className="font-display text-2xl text-slate-900">{plan.name}</h3>
              <div className="mt-4 flex items-baseline gap-1">
                <span className="text-4xl font-bold text-slate-900">{plan.price}</span>
                <span className="text-slate-500 text-sm">{plan.priceSuffix}</span>
              </div>
              <p className="text-xs text-slate-500 mt-1">{plan.fullPrice}</p>

              <Button
                onClick={() => handleSelect(plan)}
                disabled={busy}
                className={`mt-6 w-full h-12 rounded-full font-semibold ${plan.highlight ? 'text-white' : 'bg-slate-900 text-white hover:bg-slate-800'}`}
                style={plan.highlight ? { background: '#2680EB' } : {}}
              >
                {busy ? <Loader2 className="animate-spin" size={16} /> : plan.cta}
              </Button>

              <ul className="mt-6 space-y-3">
                {plan.features.map((f, i) => (
                  <li key={i} className="flex items-start gap-2 text-sm text-slate-700">
                    <Check size={16} className="mt-0.5 shrink-0" style={{ color: '#2680EB' }} />
                    <span>{f}</span>
                  </li>
                ))}
              </ul>
            </div>
          ))}
        </div>

        <div className="mt-10 rounded-2xl p-6 bg-emerald-50 border border-emerald-200 text-center">
          <p className="text-sm text-emerald-900 mb-3">✓ <strong>Paiement désactivé</strong> — Téléchargez votre CV en PDF gratuitement pendant la phase de démo.</p>
          <Button onClick={() => handleSelect({ name: 'Démo' })} disabled={busy} className="rounded-full text-white" style={{ background: '#10B981' }}>
            {busy ? <Loader2 className="animate-spin mr-2" size={14} /> : <Download size={14} className="mr-2" />} Télécharger le PDF maintenant
          </Button>
        </div>

        <div className="mt-12 grid grid-cols-1 md:grid-cols-3 gap-4">
          {[
            { icon: Shield, title: 'Paiement sécurisé', desc: 'Toutes les transactions sont chiffrées' },
            { icon: Zap, title: 'Annulation facile', desc: 'Résiliation à tout moment, sans frais cachés' },
            { icon: Sparkles, title: 'IA premium', desc: 'Accès aux dernières technologies de rédaction' }
          ].map((b, i) => (
            <div key={i} className="rounded-2xl border border-slate-200 p-5 flex items-start gap-3">
              <div className="w-10 h-10 rounded-lg flex items-center justify-center" style={{ background: 'rgba(38,128,235,0.1)' }}>
                <b.icon size={18} style={{ color: '#2680EB' }} />
              </div>
              <div>
                <p className="font-semibold text-slate-900">{b.title}</p>
                <p className="text-sm text-slate-600 mt-0.5">{b.desc}</p>
              </div>
            </div>
          ))}
        </div>

        <p className="mt-10 text-center text-sm text-slate-500">
          En continuant, tu acceptes nos <a href="#" className="underline">CGU</a> et notre <a href="#" className="underline">politique de confidentialité</a>.
        </p>
      </section>
    </div>
  );
};

export default Plan;
