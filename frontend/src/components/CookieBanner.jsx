import React, { useState, useEffect } from 'react';
import { Button } from './ui/button';
import { cookieMessage } from '../data/mock';

const CookieBanner = () => {
  const [visible, setVisible] = useState(false);

  useEffect(() => {
    const accepted = localStorage.getItem('easycv_cookie_accepted');
    if (!accepted) setVisible(true);
  }, []);

  if (!visible) return null;

  const handleAccept = () => {
    localStorage.setItem('easycv_cookie_accepted', 'true');
    setVisible(false);
  };

  return (
    <div className="fixed bottom-0 left-0 right-0 bg-white border-t border-slate-200 shadow-2xl z-50">
      <div className="max-w-7xl mx-auto px-4 lg:px-8 py-4 flex flex-col md:flex-row items-start md:items-center justify-between gap-4">
        <p className="text-sm text-slate-700 max-w-3xl leading-relaxed">
          {cookieMessage}
        </p>
        <div className="flex items-center gap-3 shrink-0">
          <button className="text-sm text-slate-600 hover:text-slate-900 underline" onClick={handleAccept}>
            Paramètres
          </button>
          <Button onClick={handleAccept} className="text-white rounded-full px-5" style={{ background: '#2680EB' }}>
            Accepter et fermer
          </Button>
        </div>
      </div>
    </div>
  );
};

export default CookieBanner;
