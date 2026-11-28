import { createContext, useCallback, useContext, useState } from 'react';
import { AlertCircle, CheckCircle2, Inbox, Loader2, X } from 'lucide-react';
import { useLanguage } from '../context/LanguageContext';

export function PageHeader({ title, subtitle, children }) {
  const { t } = useLanguage();
  return (
    <div className="mb-6 flex flex-wrap items-end justify-between gap-3">
      <div>
        <h1 className="text-2xl font-extrabold text-navy-800">{t(title)}</h1>
        {subtitle && <p className="mt-1 text-sm text-slate-500">{t(subtitle)}</p>}
      </div>
      <div className="flex flex-wrap gap-2">{children}</div>
    </div>
  );
}

const TONES = {
  navy: 'bg-navy-50 text-navy-700',
  gold: 'bg-amber-50 text-amber-600',
  green: 'bg-emerald-50 text-emerald-600',
  violet: 'bg-violet-50 text-violet-600',
  rose: 'bg-rose-50 text-rose-600',
};

export function StatCard({ icon: Icon, label, value, sub, tone = 'navy' }) {
  const { t } = useLanguage();
  return (
    <div className="card p-5">
      <div className="flex items-start justify-between gap-3">
        <div className="min-w-0">
          <p className="text-xs font-semibold text-slate-500">{t(label)}</p>
          <p className="mt-1.5 truncate text-2xl font-extrabold text-navy-900">{t(value)}</p>
          {sub && <p className="mt-1 text-xs text-slate-500">{t(sub)}</p>}
        </div>
        {Icon && (
          <span className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-xl ${TONES[tone]}`}>
            <Icon className="h-5 w-5" />
          </span>
        )}
      </div>
    </div>
  );
}

const BADGE = {
  slate: 'bg-slate-100 text-slate-600',
  green: 'bg-emerald-100 text-emerald-700',
  red: 'bg-red-100 text-red-700',
  amber: 'bg-amber-100 text-amber-700',
  blue: 'bg-emerald-100 text-emerald-700',
};
export const Badge = ({ children, tone = 'slate' }) => {
  const { t } = useLanguage();
  return <span className={`inline-flex items-center rounded-full px-2.5 py-0.5 text-xs font-semibold ${BADGE[tone]}`}>{t(children)}</span>;
};

export const statusTone = { paid: 'green', approved: 'green', pending: 'amber', failed: 'red', rejected: 'red', none: 'slate' };
export const statusText = { paid: 'Paid', approved: 'Approved', pending: 'Pending', failed: 'Failed - refunded', rejected: 'Rejected', none: 'Not submitted' };
export const StatusBadge = ({ status }) => <Badge tone={statusTone[status] || 'slate'}>{statusText[status] || status}</Badge>;

export const Spinner = () => (
  <div className="flex justify-center py-20 text-navy-600">
    <Loader2 className="h-7 w-7 animate-spin" />
  </div>
);

export const ErrorBox = ({ text }) => {
  const { t } = useLanguage();
  return (
    <div className="flex items-center gap-2 rounded-xl border border-red-200 bg-red-50 p-4 text-sm text-red-700">
      <AlertCircle className="h-4 w-4 shrink-0" /> {t(text)}
    </div>
  );
};

export const Empty = ({ text = 'Nothing here yet' }) => {
  const { t } = useLanguage();
  return (
    <div className="flex flex-col items-center gap-2 py-12 text-slate-400">
      <Inbox className="h-8 w-8" />
      <p className="text-sm">{t(text)}</p>
    </div>
  );
};

export function Modal({ open, onClose, title, children, wide }) {
  const { t } = useLanguage();
  if (!open) return null;
  return (
    <div className="fixed inset-0 z-50 flex items-end justify-center bg-navy-900/50 p-0 sm:items-center sm:p-4" onClick={onClose}>
      <div
        className={`max-h-[92vh] w-full overflow-y-auto rounded-t-2xl bg-white p-6 shadow-xl sm:rounded-2xl ${wide ? 'sm:max-w-2xl' : 'sm:max-w-md'}`}
        onClick={(e) => e.stopPropagation()}
        role="dialog"
        aria-modal="true"
      >
        <div className="mb-4 flex items-center justify-between">
          <h2 className="text-lg font-bold text-navy-800">{t(title)}</h2>
          <button onClick={onClose} className="rounded-lg p-1 text-slate-400 hover:bg-slate-100" aria-label={t('Close')}>
            <X className="h-5 w-5" />
          </button>
        </div>
        {children}
      </div>
    </div>
  );
}

export function Table({ cols, rows, empty }) {
  const { t } = useLanguage();
  if (!rows?.length) return <Empty text={empty} />;
  return (
    <div className="overflow-x-auto">
      <table className="w-full text-left text-sm">
        <thead>
          <tr className="border-b border-slate-200 text-xs font-semibold text-slate-500">
            {cols.map((c) => (
              <th key={c.label} className={`whitespace-nowrap px-4 py-3 ${c.right ? 'text-right' : ''}`}>{t(c.label)}</th>
            ))}
          </tr>
        </thead>
        <tbody className="divide-y divide-slate-100">
          {rows.map((r, i) => (
            <tr key={r.id ? r.id + i : i} className="hover:bg-slate-50/70">
              {cols.map((c) => (
                <td key={c.label} className={`whitespace-nowrap px-4 py-3 ${c.right ? 'text-right' : ''}`}>
                  {c.render ? c.render(r) : r[c.key]}
                </td>
              ))}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}

export const Field = ({ label, hint, children }) => {
  const { t } = useLanguage();
  return (
    <div>
      <label className="label">{t(label)}</label>
      {children}
      {hint && <p className="mt-1 text-xs text-slate-500">{t(hint)}</p>}
    </div>
  );
};

export function Toggle({ checked, onChange, label }) {
  const { t } = useLanguage();
  return (
    <button
      type="button"
      role="switch"
      aria-checked={checked}
      onClick={() => onChange(!checked)}
      className="flex items-center gap-3 text-sm font-semibold text-slate-700"
    >
      <span className={`relative h-6 w-11 rounded-full transition ${checked ? 'bg-emerald-500' : 'bg-slate-300'}`}>
        <span className={`absolute top-0.5 h-5 w-5 rounded-full bg-white shadow transition-all ${checked ? 'left-[22px]' : 'left-0.5'}`} />
      </span>
      {t(label)}
    </button>
  );
}

// ---------- Toasts ----------
const ToastCtx = createContext(null);
export const useToast = () => useContext(ToastCtx);

export function ToastProvider({ children }) {
  const { t: translate } = useLanguage();
  const [items, setItems] = useState([]);
  const push = useCallback((type, text) => {
    const id = Math.random();
    setItems((a) => [...a, { id, type, text }]);
    setTimeout(() => setItems((a) => a.filter((x) => x.id !== id)), 4000);
  }, []);
  const value = { ok: (t) => push('ok', t), err: (t) => push('err', t) };
  return (
    <ToastCtx.Provider value={value}>
      {children}
      <div className="fixed right-4 top-4 z-[60] flex w-80 max-w-[calc(100vw-2rem)] flex-col gap-2" aria-live="polite">
        {items.map((item) => (
          <div key={item.id} className={`flex items-start gap-2 rounded-xl border p-3 text-sm shadow-lg ${item.type === 'ok' ? 'border-emerald-200 bg-emerald-50 text-emerald-800' : 'border-red-200 bg-red-50 text-red-800'}`}>
            {item.type === 'ok' ? <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0" /> : <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" />}
            {translate(item.text)}
          </div>
        ))}
      </div>
    </ToastCtx.Provider>
  );
}

// run(fn, 'Saved') -> shows toast, returns result (undefined on error)
export function useRun() {
  const t = useToast();
  const { t: translate } = useLanguage();
  const [busy, setBusy] = useState(false);
  const run = async (fn, okMsg) => {
    setBusy(true);
    try {
      const r = await fn();
      if (okMsg) t.ok(translate(okMsg));
      return r === undefined ? true : r;
    } catch (e) {
      t.err(translate(e.message));
      return undefined;
    } finally {
      setBusy(false);
    }
  };
  return [run, busy];
}
