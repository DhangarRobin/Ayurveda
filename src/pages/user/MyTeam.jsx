import { api } from '../../api';
import { useLoad } from '../../hooks';
import { useLanguage } from '../../context/LanguageContext';
import { ErrorBox, PageHeader, Spinner } from '../../components/ui';
import TeamTree from '../../components/TeamTree';

export default function MyTeam() {
  const { t } = useLanguage();
  const { data, loading, error } = useLoad(() => api.team());
  if (loading) return <Spinner />;
  if (error) return <ErrorBox text={error} />;
  return (
    <>
      <PageHeader title="My Team Tree" subtitle="Everyone who joined under you, with their level and business." />
      {data.children.length === 0 ? (
        <div className="card p-10 text-center text-sm text-slate-500">{t('Your team is empty. Share your ID')} <b>{data.id}</b> {t('as the Sponsor ID when people register.')}</div>
      ) : (
        <TeamTree root={data} />
      )}
    </>
  );
}
