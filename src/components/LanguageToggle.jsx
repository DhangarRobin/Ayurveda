import { useLanguage } from '../context/LanguageContext';

export default function LanguageToggle({ className = '' }) {
  const { language, setLanguage, t } = useLanguage();

  return (
    <select
      aria-label={t('Choose language')}
      className={`rounded-lg border border-slate-300 bg-white px-2.5 py-1.5 text-xs font-semibold text-slate-700 ${className}`}
      value={language}
      onChange={(event) => setLanguage(event.target.value)}
    >
      <option value="en">English</option>
      <option value="hi">हिन्दी</option>
    </select>
  );
}
