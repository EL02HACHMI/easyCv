import React from 'react';
import { Link } from 'react-router-dom';
import { Facebook, Linkedin, Youtube, FileText } from 'lucide-react';

const Footer = () => {
  return (
    <footer className="bg-slate-900 text-slate-300 mt-24">
      <div className="max-w-7xl mx-auto px-4 lg:px-8 py-14">
        <div className="grid grid-cols-1 md:grid-cols-4 gap-10">
          <div>
            <Link to="/" className="flex items-center gap-2">
              <div className="w-9 h-9 rounded-lg flex items-center justify-center" style={{ background: '#2680EB' }}>
                <FileText className="text-white" size={20} />
              </div>
              <div className="flex items-baseline">
                <span className="font-display text-xl text-white">easy</span>
                <span className="font-display text-xl" style={{ color: '#7AB6FF' }}>CV</span>
              </div>
            </Link>
            <p className="mt-4 text-sm text-slate-400 leading-relaxed">
              Créez un CV professionnel en quelques minutes avec notre créateur IA. +200 modèles, compatibles ATS, téléchargeables au format PDF.
            </p>
            <div className="flex items-center gap-3 mt-5">
              <a href="#" className="w-9 h-9 rounded-full bg-slate-800 hover:bg-slate-700 flex items-center justify-center" aria-label="Facebook">
                <Facebook size={16} />
              </a>
              <a href="#" className="w-9 h-9 rounded-full bg-slate-800 hover:bg-slate-700 flex items-center justify-center" aria-label="LinkedIn">
                <Linkedin size={16} />
              </a>
              <a href="#" className="w-9 h-9 rounded-full bg-slate-800 hover:bg-slate-700 flex items-center justify-center" aria-label="YouTube">
                <Youtube size={16} />
              </a>
            </div>
          </div>

          <div>
            <h4 className="text-white font-semibold mb-4">Créer</h4>
            <ul className="space-y-2 text-sm">
              <li><Link to="/templates" className="hover:text-white">Modèles de CV</Link></li>
              <li><Link to="/templates" className="hover:text-white">CV par métier</Link></li>
              <li><Link to="/templates" className="hover:text-white">CV en anglais</Link></li>
              <li><Link to="/templates" className="hover:text-white">Lettre de motivation</Link></li>
            </ul>
          </div>

          <div>
            <h4 className="text-white font-semibold mb-4">Conseils</h4>
            <ul className="space-y-2 text-sm">
              <li><a href="#" className="hover:text-white">Comment faire un CV</a></li>
              <li><a href="#" className="hover:text-white">Guide ATS</a></li>
              <li><a href="#" className="hover:text-white">Compétences CV</a></li>
              <li><a href="#" className="hover:text-white">Entretien d'embauche</a></li>
            </ul>
          </div>

          <div>
            <h4 className="text-white font-semibold mb-4">Légal</h4>
            <ul className="space-y-2 text-sm">
              <li><a href="#" className="hover:text-white">Mentions légales</a></li>
              <li><a href="#" className="hover:text-white">Conditions générales</a></li>
              <li><a href="#" className="hover:text-white">Politique de confidentialité</a></li>
              <li><a href="#" className="hover:text-white">Politique de cookies</a></li>
            </ul>
          </div>
        </div>

        <div className="mt-12 pt-6 border-t border-slate-800 flex flex-col md:flex-row items-center justify-between gap-3">
          <p className="text-sm text-slate-500">© {new Date().getFullYear()} easyCV. Tous droits réservés.</p>
          <p className="text-sm text-slate-500">Fait avec soin pour les chercheurs d'emploi</p>
        </div>
      </div>
    </footer>
  );
};

export default Footer;
