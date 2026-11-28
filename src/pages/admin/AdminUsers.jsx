import { useMemo, useState } from 'react';
import { api } from '../../api';
import { useLoad } from '../../hooks';
import { useLanguage } from '../../context/LanguageContext';
import { fmtDate, inr } from '../../utils/format';
import { Badge, ErrorBox, PageHeader, Spinner, StatusBadge, Table, useRun } from '../../components/ui';
import KycReview from '../../components/KycReview';

export default function AdminUsers() {
  const { t } = useLanguage();
  const users = useLoad(() => api.adminUsers());
  const cfg = useLoad(() => api.settings());
  const [q, setQ] = useState('');
  const [review, setReview] = useState(null);
  const [run] = useRun();

  const rows = useMemo(() => {
    const s = q.trim().toLowerCase();
    return (users.data || []).filter((u) => !s || [u.id, u.name, u.mobile, u.sponsorId].join(' ').toLowerCase().includes(s));
  }, [users.data, q]);

  if (users.loading || cfg.loading) return <Spinner />;
  if (users.error || cfg.error) return <ErrorBox text={users.error || cfg.error} />;
  const levels = cfg.data.settings.levels;

  const setLevel = async (u, levelIdx) => {
    if (await run(() => api.adminSetLevel({ id: u.id, levelIdx: Number(levelIdx) }), `${u.name} moved to ${levels[levelIdx].name}`)) users.reload();
  };
  const block = async (u) => {
    if (await run(() => api.adminBlockUser({ id: u.id, blocked: !u.blocked }), u.blocked ? 'ID unblocked' : 'ID blocked')) users.reload();
  };

  return (
    <>
      <PageHeader title="Users" subtitle={`${rows.length} of ${users.data.length} IDs`}>
        <input className="input w-64" placeholder={t('Search ID, name or mobile')} value={q} onChange={(e) => setQ(e.target.value)} />
      </PageHeader>
      <div className="card">
        <Table
          empty="No users found"
          rows={rows}
          cols={[
            { label: 'ID', render: (u) => <b>{u.id}</b> },
            { label: 'Name', render: (u) => <span>{u.name}{u.relation && <span className="ml-1 text-xs text-slate-400">({u.relation})</span>}</span> },
            { label: 'Mobile', key: 'mobile' },
            { label: 'Level', render: (u) => (
              <select className="input w-44 py-1.5" value={u.levelIdx} onChange={(e) => setLevel(u, e.target.value)}>
                {levels.map((l, i) => <option key={l.name} value={i}>{t(l.name)} ({l.percent}%)</option>)}
              </select>
            ) },
            { label: 'Leader', render: (u) => u.sponsorId ? `${u.sponsorName} (${u.sponsorId})` : t('Admin') },
            { label: 'Team', key: 'team' },
            { label: 'Business', render: (u) => inr(u.business) },
            { label: 'Wallet', render: (u) => inr(u.balance) },
            { label: 'KYC', render: (u) => <button onClick={() => setReview(u)}><StatusBadge status={u.kyc?.status || 'none'} /></button> },
            { label: 'Joined', render: (u) => fmtDate(u.joinedAt) },
            { label: 'Status', render: (u) => (
              <button onClick={() => block(u)} className={`btn btn-sm ${u.blocked ? 'bg-emerald-600 text-white hover:bg-emerald-700' : 'border border-red-200 text-red-600 hover:bg-red-50'}`}>
                {t(u.blocked ? 'Unblock' : 'Block ID')}
              </button>
            ) },
          ]}
        />
      </div>
      <p className="mt-3 text-xs text-slate-500">{t('Changing a level here applies from the next sale. Earlier sales keep the percent they were paid at.')}</p>
      <KycReview item={review} onClose={() => setReview(null)} onDone={users.reload} />
    </>
  );
}
