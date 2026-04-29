import React from 'react';
import { Mail, Phone, MapPin, Calendar, IdCard, Linkedin, Globe } from 'lucide-react';

// Helper to render contact line
const Line = ({ icon: Icon, children, color }) => {
  if (!children) return null;
  return (
    <div className="flex items-start gap-2 text-[10px] leading-snug">
      <Icon size={11} style={{ color }} className="shrink-0 mt-0.5" />
      <span>{children}</span>
    </div>
  );
};

const SectionTitle = ({ children, color, variant = 'default' }) => {
  if (variant === 'band') {
    return (
      <div className="text-[11px] font-bold tracking-widest uppercase mb-2 px-2 py-1 inline-block" style={{ background: color, color: '#fff' }}>
        {children}
      </div>
    );
  }
  if (variant === 'underline') {
    return (
      <div className="text-[11px] font-bold tracking-widest uppercase mb-2 pb-1 border-b" style={{ color, borderColor: color }}>
        {children}
      </div>
    );
  }
  return (
    <div className="text-[11px] font-bold tracking-widest uppercase mb-2" style={{ color }}>
      {children}
    </div>
  );
};

const Bullets = ({ text }) => {
  if (!text) return null;
  return text.split('\n').filter(Boolean).map((line, i) => (
    <p key={i} className="text-[9.5px] text-slate-700 leading-snug mt-0.5">{line}</p>
  ));
};

// Modern template (split-corner with black triangle)
const ModernTemplate = ({ data, color, accent }) => (
  <div className="w-full h-full bg-white text-slate-900 relative">
    <div className="absolute top-0 left-0 w-[35%] aspect-square" style={{ background: color, clipPath: 'polygon(0 0, 100% 0, 0 100%)' }} />
    <div className="relative grid grid-cols-12 gap-3 p-6">
      <div className="col-span-5 pt-12">
        {data.contact.showPhoto && data.contact.photo && (
          <div className="w-24 h-24 rounded-full overflow-hidden border-4 border-white shadow mb-3">
            <img src={data.contact.photo} alt="" className="w-full h-full object-cover" />
          </div>
        )}
        <h1 className="font-display text-[22px] leading-tight">{data.contact.firstName || 'Prénom'}<br /><span>{data.contact.lastName || 'Nom'}</span></h1>
        <p className="text-[11px] mt-1 text-slate-600 italic">{data.contact.jobTitle}</p>

        <div className="mt-4">
          <SectionTitle color={color}>Contact</SectionTitle>
          <div className="space-y-1">
            <Line icon={Phone} color={color}>{data.contact.phone}</Line>
            <Line icon={Mail} color={color}>{data.contact.email}</Line>
            <Line icon={MapPin} color={color}>{data.contact.city}</Line>
            <Line icon={Calendar} color={color}>{data.contact.birthDate}</Line>
            <Line icon={IdCard} color={color}>{data.contact.drivingLicense}</Line>
          </div>
        </div>

        {data.profile && (
          <div className="mt-4">
            <SectionTitle color={color}>Profil professionnel</SectionTitle>
            <p className="text-[9.5px] text-slate-700 leading-relaxed">{data.profile}</p>
          </div>
        )}

        {data.skills.length > 0 && (
          <div className="mt-4">
            <SectionTitle color={color}>Compétences</SectionTitle>
            <div className="grid grid-cols-2 gap-x-3 gap-y-1">
              {data.skills.map((s) => (
                <div key={s.id}>
                  <p className="text-[10px] font-semibold">{s.name}</p>
                  <div className="h-1 bg-slate-200 rounded-full overflow-hidden mt-0.5"><div className="h-full" style={{ background: color, width: `${s.level}%` }} /></div>
                </div>
              ))}
            </div>
          </div>
        )}

        {data.languages.length > 0 && (
          <div className="mt-4">
            <SectionTitle color={color}>Langues</SectionTitle>
            <div className="space-y-1">
              {data.languages.map((l) => (
                <div key={l.id} className="flex justify-between text-[10px]">
                  <span className="font-semibold">{l.name}</span>
                  <span className="text-slate-500">{l.level}</span>
                </div>
              ))}
            </div>
          </div>
        )}

        {data.hobbies.length > 0 && (
          <div className="mt-4">
            <SectionTitle color={color}>Centres d'intérêt</SectionTitle>
            <p className="text-[10px] text-slate-700">{data.hobbies.map(h => h.name).join(' • ')}</p>
          </div>
        )}
      </div>

      <div className="col-span-7">
        {data.experiences.length > 0 && (
          <div>
            <SectionTitle color={color} variant="underline">Expériences professionnelles</SectionTitle>
            <div className="space-y-3">
              {data.experiences.map((e) => (
                <div key={e.id}>
                  <p className="text-[11px] font-bold">{e.jobTitle}</p>
                  <p className="text-[10px] text-slate-600">{e.company} {e.location && `| ${e.location}`}</p>
                  <p className="text-[9px] text-slate-500 italic">{e.startDate} — {e.endDate}</p>
                  <div className="mt-1"><Bullets text={e.description} /></div>
                </div>
              ))}
            </div>
          </div>
        )}

        {data.educations.length > 0 && (
          <div className="mt-4">
            <SectionTitle color={color} variant="underline">Formation</SectionTitle>
            <div className="space-y-3">
              {data.educations.map((e) => (
                <div key={e.id}>
                  <p className="text-[11px] font-bold">{e.degree}</p>
                  <p className="text-[10px] text-slate-600">{e.school} {e.location && `| ${e.location}`}</p>
                  <p className="text-[9px] text-slate-500 italic">{e.startDate} — {e.endDate}</p>
                  <div className="mt-1"><Bullets text={e.description} /></div>
                </div>
              ))}
            </div>
          </div>
        )}

        {data.socials.length > 0 && (
          <div className="mt-4">
            <SectionTitle color={color} variant="underline">Réseaux</SectionTitle>
            <div className="space-y-1">
              {data.socials.map((s) => (
                <div key={s.id} className="flex items-center gap-1.5 text-[10px]">
                  {s.platform === 'LinkedIn' ? <Linkedin size={10} /> : <Globe size={10} />}
                  <span>{s.url}</span>
                </div>
              ))}
            </div>
          </div>
        )}
      </div>
    </div>
  </div>
);

// Sidebar template (left or right colored sidebar)
const SidebarTemplate = ({ data, color, accent, side = 'left' }) => {
  const Sidebar = (
    <div className="col-span-4 text-white p-4 space-y-4" style={{ background: color }}>
      {data.contact.showPhoto && data.contact.photo && (
        <div className="w-24 h-24 rounded-full overflow-hidden border-4 border-white/20 mx-auto">
          <img src={data.contact.photo} alt="" className="w-full h-full object-cover" />
        </div>
      )}
      <div>
        <h1 className="font-display text-[18px] leading-tight">{data.contact.firstName || 'Prénom'} {data.contact.lastName || 'Nom'}</h1>
        <p className="text-[10px] mt-1 opacity-80">{data.contact.jobTitle}</p>
      </div>
      <div>
        <p className="text-[10px] font-bold uppercase tracking-wider mb-1.5 border-b border-white/20 pb-1">Contact</p>
        <div className="space-y-1 text-[9.5px] opacity-90">
          {data.contact.phone && <p>{data.contact.phone}</p>}
          {data.contact.email && <p className="break-all">{data.contact.email}</p>}
          {data.contact.city && <p>{data.contact.city}</p>}
          {data.contact.birthDate && <p>{data.contact.birthDate}</p>}
        </div>
      </div>
      {data.skills.length > 0 && (
        <div>
          <p className="text-[10px] font-bold uppercase tracking-wider mb-1.5 border-b border-white/20 pb-1">Compétences</p>
          <div className="space-y-1.5">
            {data.skills.map((s) => (
              <div key={s.id}>
                <p className="text-[9.5px]">{s.name}</p>
                <div className="h-1 bg-white/20 rounded-full overflow-hidden mt-0.5"><div className="h-full bg-white" style={{ width: `${s.level}%` }} /></div>
              </div>
            ))}
          </div>
        </div>
      )}
      {data.languages.length > 0 && (
        <div>
          <p className="text-[10px] font-bold uppercase tracking-wider mb-1.5 border-b border-white/20 pb-1">Langues</p>
          <div className="space-y-0.5 text-[9.5px]">
            {data.languages.map((l) => <p key={l.id}><span className="font-semibold">{l.name}</span> — {l.level}</p>)}
          </div>
        </div>
      )}
      {data.hobbies.length > 0 && (
        <div>
          <p className="text-[10px] font-bold uppercase tracking-wider mb-1.5 border-b border-white/20 pb-1">Intérêts</p>
          <p className="text-[9.5px] opacity-90">{data.hobbies.map(h => h.name).join(', ')}</p>
        </div>
      )}
    </div>
  );

  const Main = (
    <div className="col-span-8 p-5 bg-white">
      {data.profile && (
        <div className="mb-4">
          <SectionTitle color={color} variant="underline">Profil professionnel</SectionTitle>
          <p className="text-[10px] leading-relaxed text-slate-700">{data.profile}</p>
        </div>
      )}
      {data.experiences.length > 0 && (
        <div className="mb-4">
          <SectionTitle color={color} variant="underline">Expériences</SectionTitle>
          <div className="space-y-3">
            {data.experiences.map((e) => (
              <div key={e.id}>
                <p className="text-[11px] font-bold">{e.jobTitle}</p>
                <p className="text-[10px]" style={{ color }}>{e.company} {e.location && `• ${e.location}`}</p>
                <p className="text-[9px] text-slate-500 italic">{e.startDate} — {e.endDate}</p>
                <div className="mt-1"><Bullets text={e.description} /></div>
              </div>
            ))}
          </div>
        </div>
      )}
      {data.educations.length > 0 && (
        <div className="mb-4">
          <SectionTitle color={color} variant="underline">Formation</SectionTitle>
          <div className="space-y-2">
            {data.educations.map((e) => (
              <div key={e.id}>
                <p className="text-[11px] font-bold">{e.degree}</p>
                <p className="text-[10px]" style={{ color }}>{e.school}</p>
                <p className="text-[9px] text-slate-500 italic">{e.startDate} — {e.endDate}</p>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );

  return (
    <div className="w-full h-full grid grid-cols-12">
      {side === 'left' ? <>{Sidebar}{Main}</> : <>{Main}{Sidebar}</>}
    </div>
  );
};

// Header band template
const HeaderBandTemplate = ({ data, color, accent }) => (
  <div className="w-full h-full bg-white">
    <div className="p-5 text-white" style={{ background: color }}>
      <div className="flex items-center gap-4">
        {data.contact.showPhoto && data.contact.photo && (
          <div className="w-20 h-20 rounded-full overflow-hidden border-2 border-white/30">
            <img src={data.contact.photo} alt="" className="w-full h-full object-cover" />
          </div>
        )}
        <div className="flex-1">
          <h1 className="font-display text-[22px] leading-tight">{data.contact.firstName || 'Prénom'} {data.contact.lastName || 'Nom'}</h1>
          <p className="text-[11px] opacity-90 mt-0.5">{data.contact.jobTitle}</p>
          <div className="flex flex-wrap gap-x-3 gap-y-0.5 mt-2 text-[9.5px] opacity-90">
            {data.contact.email && <span>{data.contact.email}</span>}
            {data.contact.phone && <span>{data.contact.phone}</span>}
            {data.contact.city && <span>{data.contact.city}</span>}
          </div>
        </div>
      </div>
    </div>
    <div className="p-5 grid grid-cols-12 gap-4">
      <div className="col-span-8 space-y-4">
        {data.profile && (<div><SectionTitle color={color} variant="underline">Profil</SectionTitle><p className="text-[10px] text-slate-700 leading-relaxed">{data.profile}</p></div>)}
        {data.experiences.length > 0 && (
          <div>
            <SectionTitle color={color} variant="underline">Expériences</SectionTitle>
            <div className="space-y-3">
              {data.experiences.map((e) => (
                <div key={e.id}>
                  <p className="text-[11px] font-bold">{e.jobTitle}</p>
                  <p className="text-[10px]" style={{ color: accent }}>{e.company} • {e.location}</p>
                  <p className="text-[9px] text-slate-500 italic">{e.startDate} — {e.endDate}</p>
                  <div className="mt-1"><Bullets text={e.description} /></div>
                </div>
              ))}
            </div>
          </div>
        )}
        {data.educations.length > 0 && (
          <div>
            <SectionTitle color={color} variant="underline">Formation</SectionTitle>
            <div className="space-y-2">{data.educations.map((e) => (
              <div key={e.id}>
                <p className="text-[11px] font-bold">{e.degree}</p>
                <p className="text-[10px]" style={{ color: accent }}>{e.school}</p>
                <p className="text-[9px] text-slate-500 italic">{e.startDate} — {e.endDate}</p>
              </div>
            ))}</div>
          </div>
        )}
      </div>
      <div className="col-span-4 space-y-4">
        {data.skills.length > 0 && (
          <div>
            <SectionTitle color={color} variant="underline">Compétences</SectionTitle>
            <div className="space-y-1">{data.skills.map((s) => (
              <div key={s.id}><p className="text-[9.5px]">{s.name}</p><div className="h-1 bg-slate-200 rounded-full overflow-hidden mt-0.5"><div className="h-full" style={{ background: accent, width: `${s.level}%` }} /></div></div>
            ))}</div>
          </div>
        )}
        {data.languages.length > 0 && (
          <div>
            <SectionTitle color={color} variant="underline">Langues</SectionTitle>
            <div className="space-y-0.5 text-[9.5px]">{data.languages.map((l) => <p key={l.id}><span className="font-semibold">{l.name}</span><br /><span className="text-slate-500">{l.level}</span></p>)}</div>
          </div>
        )}
        {data.hobbies.length > 0 && (
          <div>
            <SectionTitle color={color} variant="underline">Intérêts</SectionTitle>
            <p className="text-[9.5px] text-slate-700">{data.hobbies.map(h => h.name).join(', ')}</p>
          </div>
        )}
      </div>
    </div>
  </div>
);

// Classic / minimaliste
const ClassicTemplate = ({ data, color, accent }) => (
  <div className="w-full h-full bg-white p-7">
    <div className="text-center pb-4 border-b-2" style={{ borderColor: color }}>
      {data.contact.showPhoto && data.contact.photo && (
        <div className="w-20 h-20 rounded-full overflow-hidden mx-auto mb-2">
          <img src={data.contact.photo} alt="" className="w-full h-full object-cover" />
        </div>
      )}
      <h1 className="font-display text-[24px] tracking-wide" style={{ color }}>{data.contact.firstName || 'PRÉNOM'} {data.contact.lastName || 'NOM'}</h1>
      <p className="text-[11px] mt-1 text-slate-600 uppercase tracking-widest">{data.contact.jobTitle}</p>
      <div className="flex justify-center flex-wrap gap-x-3 mt-2 text-[9.5px] text-slate-600">
        {data.contact.email && <span>{data.contact.email}</span>}
        {data.contact.phone && <span>• {data.contact.phone}</span>}
        {data.contact.city && <span>• {data.contact.city}</span>}
      </div>
    </div>

    {data.profile && (
      <div className="mt-4">
        <SectionTitle color={color}>Profil</SectionTitle>
        <p className="text-[10px] text-slate-700 leading-relaxed">{data.profile}</p>
      </div>
    )}

    {data.experiences.length > 0 && (
      <div className="mt-4">
        <SectionTitle color={color}>Expériences professionnelles</SectionTitle>
        <div className="space-y-3">{data.experiences.map((e) => (
          <div key={e.id}>
            <div className="flex justify-between">
              <p className="text-[11px] font-bold">{e.jobTitle}</p>
              <p className="text-[9px] text-slate-500">{e.startDate} — {e.endDate}</p>
            </div>
            <p className="text-[10px]" style={{ color: accent }}>{e.company} • {e.location}</p>
            <div className="mt-1"><Bullets text={e.description} /></div>
          </div>
        ))}</div>
      </div>
    )}

    {data.educations.length > 0 && (
      <div className="mt-4">
        <SectionTitle color={color}>Formation</SectionTitle>
        <div className="space-y-2">{data.educations.map((e) => (
          <div key={e.id}>
            <div className="flex justify-between">
              <p className="text-[11px] font-bold">{e.degree}</p>
              <p className="text-[9px] text-slate-500">{e.startDate} — {e.endDate}</p>
            </div>
            <p className="text-[10px]" style={{ color: accent }}>{e.school} • {e.location}</p>
          </div>
        ))}</div>
      </div>
    )}

    <div className="mt-4 grid grid-cols-2 gap-4">
      {data.skills.length > 0 && (
        <div>
          <SectionTitle color={color}>Compétences</SectionTitle>
          <div className="text-[10px] text-slate-700 space-y-0.5">{data.skills.map(s => <p key={s.id}>• {s.name}</p>)}</div>
        </div>
      )}
      {data.languages.length > 0 && (
        <div>
          <SectionTitle color={color}>Langues</SectionTitle>
          <div className="text-[10px] text-slate-700 space-y-0.5">{data.languages.map(l => <p key={l.id}><span className="font-semibold">{l.name}</span> — {l.level}</p>)}</div>
        </div>
      )}
    </div>
  </div>
);

const CVPreview = ({ data, template }) => {
  const color = template.primary;
  const accent = template.accent;
  switch (template.layout) {
    case 'sidebar-left':
      return <SidebarTemplate data={data} color={color} accent={accent} side="left" />;
    case 'sidebar-right':
      return <SidebarTemplate data={data} color={color} accent={accent} side="right" />;
    case 'header-band':
      return <HeaderBandTemplate data={data} color={color} accent={accent} />;
    case 'classic':
      return <ClassicTemplate data={data} color={color} accent={accent} />;
    case 'split-corner':
    default:
      return <ModernTemplate data={data} color={color} accent={accent} />;
  }
};

export default CVPreview;
