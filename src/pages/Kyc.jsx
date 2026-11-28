import { useState } from 'react';
import { CheckCircle2, Clock, FileText } from 'lucide-react';
import { api } from '../api';
import { useAuth } from '../context/AuthContext';
import { useLanguage } from '../context/LanguageContext';
import { useLoad } from '../hooks';
import { ErrorBox, Field, PageHeader, Spinner, StatusBadge, useRun } from '../components/ui';

const DOCS = {
  user: [['aadhaar', 'Aadhaar card'], ['pan', 'PAN card']],
  franchise: [['aadhaar', 'Aadhaar card'], ['pan', 'PAN card'], ['photo', 'Passport photo'], ['agreement', 'Franchise agreement']],
};

export default function Kyc() {
  const { session } = useAuth();
  const { t } = useLanguage();
  const docs = DOCS[session.role];
  const { data: k, loading, error, reload } = useLoad(() => api.kyc());
  const [f, setF] = useState({ pan: '', account: '', ifsc: '', upi: '' });
  const [files, setFiles] = useState({});
  const [run, busy] = useRun();
  const set = (key) => (e) => setF({ ...f, [key]: e.target.value });

  if (loading) return <Spinner />;
  if (error) return <ErrorBox text={error} />;

  const editable = k.status === 'none' || k.status === 'rejected';

  const submit = async (e) => {
    e.preventDefault();
    const r = await run(() => api.kycSubmit({ ...f, files }), 'KYC submitted. Admin will review it.');
    if (r) reload();
  };

  return (
    <>
      <PageHeader title="KYC and Documents" subtitle="Needed once, before your first withdrawal. Without KYC the withdraw button will not work." />

      <div className="card mb-6 flex flex-wrap items-center gap-4 p-5">
        <span className="flex h-11 w-11 items-center justify-center rounded-xl bg-navy-50 text-navy-700">
          {k.status === 'approved' ? <CheckCircle2 className="h-5 w-5" /> : <Clock className="h-5 w-5" />}
        </span>
        <div>
          <p className="text-sm text-slate-500">{t('KYC status')}</p>
          <StatusBadge status={k.status} />
        </div>
        <div className="ml-auto text-sm text-slate-600">
          <p>{t('Name')}: <b>{k.name}</b></p>
          <p>{t('Mobile')}: <b>{k.mobile}</b> &nbsp; {t('Aadhaar')}: <b>{k.aadhaarMasked}</b></p>
        </div>
      </div>

      {k.status === 'rejected' && <div className="mb-6"><ErrorBox text="Your KYC was rejected. Check the details and submit again." /></div>}

      {editable ? (
        <form onSubmit={submit} className="card space-y-5 p-6">
          <div className="grid gap-4 sm:grid-cols-2">
            <Field label="PAN number"><input className="input uppercase" maxLength={10} value={f.pan} onChange={set('pan')} placeholder="ABCDE1234F" required /></Field>
            <Field label="UPI ID (or bank details below)"><input className="input" value={f.upi} onChange={set('upi')} placeholder="name@upi" /></Field>
            <Field label="Bank account number"><input className="input" inputMode="numeric" value={f.account} onChange={set('account')} /></Field>
            <Field label="IFSC code"><input className="input uppercase" maxLength={11} value={f.ifsc} onChange={set('ifsc')} placeholder="HDFC0001234" /></Field>
          </div>
          <div>
            <p className="label">{t('Upload documents')}</p>
            <div className="grid gap-3 sm:grid-cols-2">
              {docs.map(([key, label]) => (
                <label key={key} className="flex cursor-pointer items-center gap-3 rounded-xl border border-dashed border-slate-300 p-3 text-sm hover:bg-slate-50">
                  <FileText className="h-5 w-5 shrink-0 text-navy-600" />
                  <span className="min-w-0 flex-1">
                    <span className="block font-semibold text-slate-700">{t(label)}</span>
                      <span className="block truncate text-xs text-slate-500">{files[key] || t('Choose file')}</span>
                  </span>
                  <input type="file" className="hidden" accept="image/*,.pdf" onChange={(e) => setFiles({ ...files, [key]: e.target.files[0]?.name })} />
                </label>
              ))}
            </div>
          </div>
          <button className="btn-primary" disabled={busy}>{busy ? t('Submitting...') : t('Submit KYC')}</button>
        </form>
      ) : (
        <div className="card p-6 text-sm text-slate-600">
          {t(k.status === 'pending' ? 'Your documents are with the admin. You can withdraw as soon as they approve.' : 'Your KYC is approved. You can withdraw any time.')}
          <dl className="mt-4 grid gap-2 sm:grid-cols-2">
            <div>{t('PAN')}: <b>{k.pan}</b></div>
            {k.upi && <div>{t('UPI')}: <b>{k.upi}</b></div>}
            {k.account && <div>{t('Bank account')}: <b>{'XXXX' + k.account.slice(-4)}</b> ({k.ifsc})</div>}
          </dl>
        </div>
      )}
    </>
  );
}
