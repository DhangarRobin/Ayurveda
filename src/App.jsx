import { Link, Navigate, Route, Routes } from 'react-router-dom';
import { useAuth } from './context/AuthContext';
import { useLanguage } from './context/LanguageContext';
import Layout from './components/Layout';
import Home from './pages/Home';
import Login from './pages/Login';
import Register from './pages/Register';
import Wallet from './pages/Wallet';
import Kyc from './pages/Kyc';
import SalesHistory from './pages/SalesHistory';
import UserDashboard from './pages/user/UserDashboard';
import MyTeam from './pages/user/MyTeam';
import FranchiseDashboard from './pages/franchise/FranchiseDashboard';
import NewSale from './pages/franchise/NewSale';
import FamilyId from './pages/franchise/FamilyId';
import AdminDashboard from './pages/admin/AdminDashboard';
import AdminUsers from './pages/admin/AdminUsers';
import AdminFranchises from './pages/admin/AdminFranchises';
import AdminSettings from './pages/admin/AdminSettings';
import AdminWithdrawals from './pages/admin/AdminWithdrawals';
import AdminTeamAdjust from './pages/admin/AdminTeamAdjust';
import AdminReports from './pages/admin/AdminReports';

// Only the matching role can open a panel. Everyone else goes to login / their own panel.
function Guard({ role }) {
  const { session } = useAuth();
  if (!session) return <Navigate to="/login" replace />;
  if (session.role !== role) return <Navigate to={`/${session.role}/dashboard`} replace />;
  return <Layout />;
}

function Public({ children }) {
  const { session } = useAuth();
  return session ? <Navigate to={`/${session.role}/dashboard`} replace /> : children;
}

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
      <Route path="/login" element={<Public><Login /></Public>} />
      <Route path="/register" element={<Public><Register /></Public>} />

      {/* <Route path="/user" element={<Guard role="user" />}>
        <Route index element={<Navigate to="dashboard" replace />} />
        <Route path="dashboard" element={<UserDashboard />} />
        <Route path="team" element={<MyTeam />} />
        <Route path="wallet" element={<Wallet />} />
        <Route path="kyc" element={<Kyc />} />
      </Route> */}

      {/* <Route path="/franchise" element={<Guard role="franchise" />}>
        <Route index element={<Navigate to="dashboard" replace />} />
        <Route path="dashboard" element={<FranchiseDashboard />} />
        <Route path="sale" element={<NewSale />} />
        <Route path="sales" element={<SalesHistory />} />
        <Route path="wallet" element={<Wallet />} />
        <Route path="family" element={<FamilyId />} />
        <Route path="kyc" element={<Kyc />} />
      </Route> */}

      {/* <Route path="/admin" element={<Guard role="admin" />}>
        <Route index element={<Navigate to="dashboard" replace />} />
        <Route path="dashboard" element={<AdminDashboard />} />
        <Route path="users" element={<AdminUsers />} />
        <Route path="franchises" element={<AdminFranchises />} />
        <Route path="team-adjust" element={<AdminTeamAdjust />} />
        <Route path="withdrawals" element={<AdminWithdrawals />} />
        <Route path="sales" element={<SalesHistory />} />
        <Route path="reports" element={<AdminReports />} />
        <Route path="settings" element={<AdminSettings />} />
      </Route> */}

      <Route path="*" element={<NotFound />} />
    </Routes>
  );
}
