import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { CheckCircle2 } from 'lucide-react';
import { api } from '../api';
import Logo from '../components/Logo';
import LanguageToggle from '../components/LanguageToggle';
import { useLanguage } from '../context/LanguageContext';
import { Field, useRun } from '../components/ui';

export default function Register() {
  const { t } = useLanguage();
  const [step, setStep] = useState(1);
  const [f, setF] = useState({ name: '', mobile: '', aadhaar: '', sponsorId: '', password: '', confirm: '', otp: '' });
  const [hint, setHint] = useState('');
  const [newId, setNewId] = useState('');
  const [run, busy] = useRun();
  const navigate = useNavigate();
  const set = (k) => (e) => setF({ ...f, [k]: e.target.value });

  const sendOtp = async (e) => {
    e.preventDefault();
    if (f.password !== f.confirm) return run(() => Promise.reject(new Error('Passwords do not match')));
    const r = await run(async () => {
      if (!f.name.trim()) throw new Error('Enter your name');
      if (!/^\d{12}$/.test(f.aadhaar.replace(/\s/g, ''))) throw new Error('Aadhaar must be 12 digits');
      if (f.password.length < 6) throw new Error('Password must be at least 6 characters');
      return api.sendOtp({ mobile: f.mobile });
    });
    if (r) {
      setHint(r.hint || '');
      setStep(2);
    }
  };

  const verify = async (e) => {
    e.preventDefault();
    const r = await run(() => api.register({ ...f, aadhaar: f.aadhaar.replace(/\s/g, '') }));
    if (r?.id) {
      setNewId(r.id);
      setStep(3);
    }
  };

  return (
    <div className="flex min-h-screen items-center justify-center bg-slate-50 p-4">
      <div className="card w-full max-w-md p-7">
        <div className="flex items-center justify-between">
          <Link to="/"><Logo /></Link>
          <LanguageToggle />
        </div>
        {step === 1 && (
          <form onSubmit={sendOtp} className="mt-4 space-y-4">
            <div>
              <h1 className="text-2xl font-extrabold text-navy-800">{t('Create your ID')}</h1>
              <p className="mt-1 text-sm text-slate-500">{t('One mobile number and one Aadhaar card get one ID.')}</p>
            </div>
            <Field label="Full name"><input className="input" value={f.name} onChange={set('name')} required /></Field>
            <Field label="Mobile number"><input className="input" inputMode="numeric" maxLength={10} value={f.mobile} onChange={set('mobile')} required /></Field>
            <Field label="Aadhaar number"><input className="input" inputMode="numeric" maxLength={12} value={f.aadhaar} onChange={set('aadhaar')} required /></Field>
            <Field label="Sponsor ID (optional)" hint="The ID of the person who invited you. Leave empty to join directly under the company.">
              <input className="input" value={f.sponsorId} onChange={set('sponsorId')} />
            </Field>
            <div className="grid grid-cols-2 gap-3">
              <Field label="Password"><input className="input" type="password" value={f.password} onChange={set('password')} required /></Field>
              <Field label="Confirm password"><input className="input" type="password" value={f.confirm} onChange={set('confirm')} required /></Field>
            </div>
            <button className="btn-primary w-full" disabled={busy}>{busy ? t('Sending OTP...') : t('Send OTP')}</button>
            <p className="text-center text-sm text-slate-600">{t('Already have an ID?')} <Link to="/login" className="font-semibold text-navy-700 underline">{t('Login')}</Link></p>
          </form>
        )}
        {step === 2 && (
          <form onSubmit={verify} className="mt-4 space-y-4">
            <div>
              <h1 className="text-2xl font-extrabold text-navy-800">{t('Verify mobile')}</h1>
              <p className="mt-1 text-sm text-slate-500">{t('Enter the 6 digit OTP sent to')} {f.mobile}.</p>
            </div>
            <Field label="OTP" hint={hint}>
              <input className="input text-center text-lg tracking-widest" inputMode="numeric" maxLength={6} value={f.otp} onChange={set('otp')} required />
            </Field>
            <button className="btn-primary w-full" disabled={busy}>{busy ? t('Verifying...') : t('Verify and create ID')}</button>
            <button type="button" className="btn-ghost w-full" onClick={() => setStep(1)}>{t('Change details')}</button>
          </form>
        )}
        {step === 3 && (
          <div className="mt-6 text-center">
            <CheckCircle2 className="mx-auto h-12 w-12 text-emerald-500" />
            <h1 className="mt-3 text-2xl font-extrabold text-navy-800">{t('Your ID is ready')}</h1>
            <p className="mt-4 rounded-xl bg-navy-50 py-4 text-3xl font-extrabold tracking-wide text-navy-800">{newId}</p>
            <p className="mt-3 text-sm text-slate-600">{t('Save this ID. Use it with your password to login.')}</p>
            <button className="btn-primary mt-6 w-full" onClick={() => navigate('/login')}>{t('Go to login')}</button>
          </div>
        )}
      </div>
    </div>
  );
}
