import React, { useState } from 'react';
import { Link, useNavigate, useLocation } from 'react-router-dom';
import { Menu, X, FileText } from 'lucide-react';
import { Button } from './ui/button';
import { useAuth } from '../context/AuthContext';

const Header = ({ variant = 'default' }) => {
  const [mobileOpen, setMobileOpen] = useState(false);
  const { user, isAuthenticated, logout } = useAuth();
  // user shape from backend: { id, name, email, provider }
  const navigate = useNavigate();
  const location = useLocation();

  const onBuilderPage = location.pathname.startsWith('/builder');

  return (
    <header className="w-full bg-white border-b border-slate-200 sticky top-0 z-40">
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

        {!onBuilderPage && (
          <nav className="hidden md:flex items-center gap-8">
            <Link to="/templates" className="text-slate-700 hover:text-slate-900 text-sm font-medium">Modèles</Link>
            <Link to="/#features" className="text-slate-700 hover:text-slate-900 text-sm font-medium">Fonctionnalités</Link>
            <Link to="/#how" className="text-slate-700 hover:text-slate-900 text-sm font-medium">Comment ça marche</Link>
            <Link to="/#faq" className="text-slate-700 hover:text-slate-900 text-sm font-medium">FAQ</Link>
          </nav>
        )}

        <div className="hidden md:flex items-center gap-3">
          {isAuthenticated ? (
            <>
              <Link to="/dashboard">
                <Button variant="outline" className="rounded-full">Mon espace</Button>
              </Link>
              <Button
                onClick={() => { logout(); navigate('/'); }}
                variant="ghost"
                className="rounded-full"
              >
                Déconnexion
              </Button>
              <div className="w-9 h-9 rounded-full bg-slate-200 flex items-center justify-center text-sm font-semibold text-slate-700">
                {user?.name?.[0]?.toUpperCase() || 'U'}
              </div>
            </>
          ) : (
            <>
              <Link to="/auth/login">
                <Button variant="outline" className="rounded-full px-6 border-slate-300">Se connecter</Button>
              </Link>
              <Link to="/auth/register">
                <Button className="rounded-full px-6 text-white" style={{ background: '#2680EB' }}>Créer un compte</Button>
              </Link>
            </>
          )}
        </div>

        <button className="md:hidden p-2" onClick={() => setMobileOpen(!mobileOpen)} aria-label="Menu">
          {mobileOpen ? <X size={22} /> : <Menu size={22} />}
        </button>
      </div>

      {mobileOpen && (
        <div className="md:hidden border-t border-slate-200 bg-white">
          <div className="px-4 py-4 flex flex-col gap-3">
            <Link to="/templates" onClick={() => setMobileOpen(false)} className="text-slate-700 py-2">Modèles</Link>
            <Link to="/#features" onClick={() => setMobileOpen(false)} className="text-slate-700 py-2">Fonctionnalités</Link>
            <Link to="/#faq" onClick={() => setMobileOpen(false)} className="text-slate-700 py-2">FAQ</Link>
            <div className="flex flex-col gap-2 pt-2 border-t border-slate-100">
              {isAuthenticated ? (
                <>
                  <Link to="/dashboard"><Button variant="outline" className="w-full">Mon espace</Button></Link>
                  <Button onClick={() => { logout(); navigate('/'); }} variant="ghost" className="w-full">Déconnexion</Button>
                </>
              ) : (
                <>
                  <Link to="/auth/login"><Button variant="outline" className="w-full">Se connecter</Button></Link>
                  <Link to="/auth/register"><Button className="w-full text-white" style={{ background: '#2680EB' }}>Créer un compte</Button></Link>
                </>
              )}
            </div>
          </div>
        </div>
      )}
    </header>
  );
};

export default Header;
