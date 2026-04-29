import React, { useState, useEffect } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { FileText, Mail, Lock, User, Eye, EyeOff, Loader2 } from 'lucide-react';
import { Button } from '../components/ui/button';
import { Input } from '../components/ui/input';
import { Checkbox } from '../components/ui/checkbox';
import { useAuth } from '../context/AuthContext';
import { useToast } from '../hooks/use-toast';
import { getErrorMessage } from '../lib/errors';

const Register = () => {
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [accept, setAccept] = useState(false);
  const [showPwd, setShowPwd] = useState(false);
  const [busy, setBusy] = useState(false);
  const { registerWithEmail, loginWithGoogleSession } = useAuth();
  const navigate = useNavigate();
  const { toast } = useToast();

  useEffect(() => {
    const hash = window.location.hash;
    if (hash && hash.includes('session_id=')) {
      const params = new URLSearchParams(hash.slice(1));
      const session_id = params.get('session_id');
      if (session_id) {
        setBusy(true);
        loginWithGoogleSession(session_id)
          .then(() => {
            window.history.replaceState(null, '', window.location.pathname);
            navigate('/templates');
          })
          .catch(() => toast({ title: 'Erreur', description: 'Échec connexion Google', variant: 'destructive' }))
          .finally(() => setBusy(false));
      }
    }
  }, []);

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!name || !email || !password) { toast({ title: 'Champs requis', variant: 'destructive' }); return; }
    if (!accept) { toast({ title: 'Conditions', description: 'Veuillez accepter les conditions', variant: 'destructive' }); return; }
    setBusy(true);
    try {
      await registerWithEmail(name, email, password);
      toast({ title: 'Compte créé', description: 'Bienvenue dans easyCV !' });
      navigate('/templates');
    } catch (err) {
      toast({ title: 'Erreur', description: getErrorMessage(err, 'Inscription échouée'), variant: 'destructive' });
    } finally { setBusy(false); }
  };

  const handleGoogle = () => {
    const redirect = `${window.location.origin}/auth/register`;
    window.location.href = `https://auth.emergentagent.com/?redirect=${encodeURIComponent(redirect)}`;
  };

  return (
    <div className="min-h-screen flex flex-col bg-white">
      <div className="px-4 lg:px-8 h-16 flex items-center border-b border-slate-100">
        <Link to="/" className="flex items-center gap-2">
          <div className="w-9 h-9 rounded-lg flex items-center justify-center" style={{ background: '#2680EB' }}>
            <FileText className="text-white" size={20} />
          </div>
          <div className="flex items-baseline">
            <span className="font-display text-xl text-slate-900">easy</span>
            <span className="font-display text-xl" style={{ color: '#2680EB' }}>CV</span>
          </div>
        </Link>
      </div>

      <div className="flex-1 flex items-center justify-center px-4 py-12">
        <div className="w-full max-w-md">
          <h1 className="font-display text-3xl text-slate-900 text-center">Créer mon compte</h1>
          <p className="text-center text-slate-500 mt-2">Commencez à créer votre CV en quelques minutes</p>

          <div className="mt-8 space-y-3">
            <button
              disabled={busy}
              onClick={handleGoogle}
              className="w-full flex items-center justify-center gap-3 border border-slate-300 rounded-full py-3 hover:bg-slate-50 disabled:opacity-50"
            >
              <svg className="w-5 h-5" viewBox="0 0 48 48"><path fill="#FFC107" d="M43.6 20.5H42V20H24v8h11.3c-1.6 4.7-6.1 8-11.3 8-6.6 0-12-5.4-12-12s5.4-12 12-12c3.1 0 5.9 1.2 8 3.1l5.7-5.7C34 6.1 29.3 4 24 4 12.9 4 4 12.9 4 24s8.9 20 20 20 20-8.9 20-20c0-1.3-.1-2.4-.4-3.5z" /><path fill="#FF3D00" d="M6.3 14.7l6.6 4.8C14.7 16 19 13 24 13c3.1 0 5.9 1.2 8 3.1l5.7-5.7C34 6.1 29.3 4 24 4 16.3 4 9.7 8.3 6.3 14.7z" /><path fill="#4CAF50" d="M24 44c5.2 0 9.9-2 13.4-5.2l-6.2-5.2C29 35 26.6 36 24 36c-5.2 0-9.6-3.3-11.3-7.9l-6.5 5C9.5 39.6 16.2 44 24 44z" /><path fill="#1976D2" d="M43.6 20.5H42V20H24v8h11.3c-.8 2.3-2.2 4.2-4.1 5.6l6.2 5.2C40.8 35.5 44 30.2 44 24c0-1.3-.1-2.4-.4-3.5z" /></svg>
              <span className="text-slate-700 font-medium">S'inscrire avec Google</span>
            </button>
          </div>

          <div className="flex items-center gap-3 my-6">
            <div className="flex-1 h-px bg-slate-200" />
            <span className="text-sm text-slate-400">ou</span>
            <div className="flex-1 h-px bg-slate-200" />
          </div>

          <form onSubmit={handleSubmit} className="space-y-4">
            <div className="relative">
              <User className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" size={18} />
              <Input type="text" placeholder="Nom complet" value={name} onChange={(e) => setName(e.target.value)} className="pl-10 h-12 rounded-xl" />
            </div>
            <div className="relative">
              <Mail className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" size={18} />
              <Input type="email" placeholder="E-mail" value={email} onChange={(e) => setEmail(e.target.value)} className="pl-10 h-12 rounded-xl" />
            </div>
            <div className="relative">
              <Lock className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" size={18} />
              <Input type={showPwd ? 'text' : 'password'} placeholder="Mot de passe (min. 6 caractères)" value={password} onChange={(e) => setPassword(e.target.value)} className="pl-10 pr-10 h-12 rounded-xl" />
              <button type="button" onClick={() => setShowPwd(!showPwd)} className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600">
                {showPwd ? <EyeOff size={18} /> : <Eye size={18} />}
              </button>
            </div>

            <label className="flex items-start gap-2 text-sm text-slate-600 cursor-pointer">
              <Checkbox checked={accept} onCheckedChange={(v) => setAccept(!!v)} className="mt-0.5" />
              <span>J'accepte les <a href="#" className="underline">conditions générales</a> et la <a href="#" className="underline">politique de confidentialité</a>.</span>
            </label>

            <Button type="submit" disabled={busy} className="w-full h-12 rounded-full text-white font-semibold disabled:opacity-50" style={{ background: '#2680EB' }}>
              {busy ? <Loader2 className="animate-spin" size={18} /> : 'Créer mon compte'}
            </Button>
          </form>

          <p className="text-center text-slate-500 text-sm mt-8">
            Déjà inscrit ?{' '}
            <Link to="/auth/login" className="font-semibold" style={{ color: '#2680EB' }}>
              Se connecter
            </Link>
          </p>
        </div>
      </div>
    </div>
  );
};

export default Register;
