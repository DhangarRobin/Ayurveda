import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { Building2, ShieldCheck, UserRound } from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { USE_MOCK } from '../api';
import { BRAND } from '../config/brand';
import Logo from '../components/Logo';
import LanguageToggle from '../components/LanguageToggle';
import { useLanguage } from '../context/LanguageContext';
import { Field, useRun } from '../components/ui';

const ROLES = [
  { key: 'user', label: 'User', icon: UserRound, idLabel: 'User ID', demo: 'U1001 / user123' },
  { key: 'franchise', label: 'Franchise', icon: Building2, idLabel: 'Franchise ID', demo: 'F3001 / fran123' },
  { key: 'admin', label: 'Admin', icon: ShieldCheck, idLabel: 'Admin ID', demo: 'ADMIN / admin123' },
];

export default function Login() {
  const { t } = useLanguage();
  const [role, setRole] = useState('user');
  const [id, setId] = useState('');
  const [password, setPassword] = useState('');
  const { login } = useAuth();
  const navigate = useNavigate();
  const [run, busy] = useRun();
  const cur = ROLES.find((r) => r.key === role);

  const submit = async (e) => {
    e.preventDefault();
    const s = await run(() => login(role, id, password));
    if (s) navigate(`/${s.role}/dashboard`);
  };

  return (
    <div className="grid min-h-screen lg:grid-cols-2">
      <div className="hidden flex-col justify-between bg-navy-800 p-12 lg:flex">
        <Link to="/"><Logo light /></Link>
        <div>
          <p className="max-w-md text-3xl font-extrabold leading-snug text-white">{t(BRAND.tagline)}</p>
          <p className="mt-4 max-w-md text-sm text-navy-100">{t('Pick your panel, enter your ID and password. Each panel only shows what that role needs.')}</p>
        </div>
        <p className="text-xs text-navy-200">{t('1 Mobile = 1 ID')}</p>
      </div>
      <div className="flex items-center justify-center p-6">
        <form onSubmit={submit} className="w-full max-w-sm">
          <div className="mb-5 flex justify-end"><LanguageToggle /></div>
          <h1 className="text-2xl font-extrabold text-navy-800">{t('Login')}</h1>
          <div className="mt-5 grid grid-cols-3 gap-2 rounded-xl bg-slate-100 p-1">
            {ROLES.map((r) => (
              <button
                type="button"
                key={r.key}
                onClick={() => setRole(r.key)}
                className={`flex flex-col items-center gap-1 rounded-lg py-2 text-xs font-semibold transition ${role === r.key ? 'bg-white text-navy-800 shadow-sm' : 'text-slate-500'}`}
              >
                <r.icon className="h-4 w-4" /> {t(r.label)}
              </button>
            ))}
          </div>
          <div className="mt-5 space-y-4">
            <Field label={cur.idLabel}>
              <input className="input" value={id} onChange={(e) => setId(e.target.value)} autoComplete="username" required />
            </Field>
            <Field label="Password">
              <input className="input" type="password" value={password} onChange={(e) => setPassword(e.target.value)} autoComplete="current-password" required />
            </Field>
          </div>
          <button className="btn-primary mt-6 w-full" disabled={busy}>{busy ? t('Logging in...') : t('Login')}</button>
          {role === 'user' && (
            <p className="mt-4 text-center text-sm text-slate-600">
              {t('New here?')} <Link to="/register" className="font-semibold text-navy-700 underline">{t('Create your ID')}</Link>
            </p>
          )}
          {USE_MOCK && (
            <p className="mt-6 rounded-xl bg-amber-50 p-3 text-xs text-amber-800">{t('Demo login:')} <b>{cur.demo}</b></p>
          )}
        </form>
      </div>
    </div>
  );
}
