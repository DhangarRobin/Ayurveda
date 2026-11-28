import { useState } from 'react';
import { ChevronDown, ChevronRight } from 'lucide-react';
import { Badge } from './ui';
import { inr } from '../utils/format';
import { useLanguage } from '../context/LanguageContext';

function Node({ n, depth }) {
  const { t } = useLanguage();
  const [open, setOpen] = useState(depth < 2);
  const has = n.children?.length > 0;
  return (
    <li>
      <div className="flex items-center gap-3 rounded-xl border border-slate-200 bg-white px-3 py-2.5">
        {has ? (
          <button onClick={() => setOpen(!open)} className="text-slate-400 hover:text-navy-700" aria-label={t(open ? 'Collapse' : 'Expand')}>
            {open ? <ChevronDown className="h-4 w-4" /> : <ChevronRight className="h-4 w-4" />}
          </button>
        ) : (
          <span className="w-4" />
        )}
        <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-navy-800 text-sm font-bold text-gold-400">{n.name[0]}</span>
        <div className="min-w-0 flex-1">
          <p className="truncate text-sm font-bold text-navy-800">
            {n.name} <span className="font-medium text-slate-400">{n.id}</span>
            {n.blocked && <span className="ml-2 text-xs font-semibold text-red-600">{t('Blocked')}</span>}
          </p>
          <p className="text-xs text-slate-500">
            {t(n.levelName)}
            {n.percent != null && ` ${t('at')} ${n.percent}%`}
            {n.business != null && `, ${t('business')} ${inr(n.business)}`}
          </p>
        </div>
        {has && <Badge tone="blue">{t(`${n.children.length} direct`)}</Badge>}
      </div>
      {has && open && (
        <ul className="ml-5 mt-2 space-y-2 border-l-2 border-slate-200 pl-4">
          {n.children.map((c) => (
            <Node key={c.id} n={c} depth={depth + 1} />
          ))}
        </ul>
      )}
    </li>
  );
}

export default function TeamTree({ root }) {
  return (
    <ul>
      <Node n={root} depth={0} />
    </ul>
  );
}
