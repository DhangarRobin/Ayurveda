import { Link, Navigate, Route, Routes } from 'react-router-dom';
import { useLanguage } from './context/LanguageContext';
import Home from './pages/Home';

const NotFound = () => {
  const { t } = useLanguage();
  return (
    <div className="flex min-h-screen flex-col items-center justify-center gap-3">
      <p className="text-2xl font-extrabold text-navy-800">{t('Page not found')}</p>
      <Link to="/" className="btn-primary">{t('Go home')}</Link>
    </div>
  );
};

export default function App() {
  return (
    <Routes>
      <Route path="/" element={<Home />} />
      <Route path="/login" element={<Navigate to="/" replace />} />
      <Route path="/register" element={<Navigate to="/" replace />} />
      <Route path="*" element={<NotFound />} />
    </Routes>
  );
}
