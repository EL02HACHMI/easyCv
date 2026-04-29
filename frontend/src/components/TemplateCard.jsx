import React from 'react';
import { Star, Eye } from 'lucide-react';

const TemplateCard = ({ template, onUse, onPreview }) => {
  return (
    <div className="group relative rounded-2xl overflow-hidden bg-white border border-slate-200 hover-lift">
      {template.isPremium && (
        <div className="absolute top-3 right-3 z-10 w-9 h-9 rounded-full premium-badge flex items-center justify-center shadow-md">
          <Star size={16} fill="currentColor" />
        </div>
      )}
      <div className="aspect-[3/4] overflow-hidden bg-slate-50 relative">
        <img
          src={template.image}
          alt={`Modèle ${template.name}`}
          loading="lazy"
          className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-105"
        />
        <div className="absolute inset-0 bg-slate-900/0 group-hover:bg-slate-900/40 transition-colors flex items-end justify-center p-4">
          <div className="flex gap-2 w-full opacity-0 group-hover:opacity-100 transition-opacity translate-y-2 group-hover:translate-y-0">
            <button
              onClick={() => onPreview && onPreview(template)}
              className="flex-1 bg-white text-slate-900 rounded-full py-2 px-3 text-sm font-medium hover:bg-slate-100 inline-flex items-center justify-center gap-1.5"
            >
              <Eye size={14} /> Aperçu
            </button>
            <button
              onClick={() => onUse && onUse(template)}
              className="flex-1 text-white rounded-full py-2 px-3 text-sm font-semibold hover:opacity-90"
              style={{ background: '#2680EB' }}
            >
              Utiliser
            </button>
          </div>
        </div>
      </div>
      <div className="p-4 text-center">
        <h3 className="font-display text-lg text-slate-900">{template.name}</h3>
      </div>
    </div>
  );
};

export default TemplateCard;
