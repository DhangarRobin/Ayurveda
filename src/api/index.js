// Single place for all API calls. Pages only call `api.something(payload)`.
// Mock mode  : VITE_USE_MOCK=true  -> src/api/mock.js (no backend needed)
// Real mode  : VITE_USE_MOCK=false -> REST calls to VITE_API_URL (routes below)
import { handle } from './mock';

export const USE_MOCK = import.meta.env.VITE_USE_MOCK !== 'false';
const BASE = import.meta.env.VITE_API_URL || 'http://localhost:5000/api';

// name: [HTTP method, path]. ":id" style params are filled from the payload.
export const routes = {
  publicInfo: ['GET', '/public/info'],
  login: ['POST', '/auth/login'],
  sendOtp: ['POST', '/auth/send-otp'],
  register: ['POST', '/auth/register'],
  userDashboard: ['GET', '/user/dashboard'],
  franchiseDashboard: ['GET', '/franchise/dashboard'],
  adminDashboard: ['GET', '/admin/dashboard'],
  team: ['GET', '/team'],
  wallet: ['GET', '/wallet'],
  withdraw: ['POST', '/wallet/withdraw'],
  kyc: ['GET', '/kyc'],
  kycSubmit: ['POST', '/kyc'],
  sales: ['GET', '/sales'],
  lookupUser: ['GET', '/franchise/lookup-user'],
  franchiseSale: ['POST', '/franchise/sales'],
  familyList: ['GET', '/franchise/family-ids'],
  familyCreate: ['POST', '/franchise/family-ids'],
  adminUsers: ['GET', '/admin/users'],
  adminSetLevel: ['POST', '/admin/users/:id/level'],
  adminBlockUser: ['POST', '/admin/users/:id/block'],
  adminKycAction: ['POST', '/admin/kyc/:id'],
  adminShiftUser: ['POST', '/admin/team/shift'],
  adminFranchises: ['GET', '/admin/franchises'],
  adminAddFranchise: ['POST', '/admin/franchises'],
  adminSupplyStock: ['POST', '/admin/franchises/:id/stock'],
  adminBlockFranchise: ['POST', '/admin/franchises/:id/block'],
  settings: ['GET', '/admin/settings'],
  saveSettings: ['PUT', '/admin/settings'],
  setWithdrawalMode: ['POST', '/admin/withdrawal-mode'],
  adminWithdrawals: ['GET', '/admin/withdrawals'],
  adminWithdrawalAction: ['POST', '/admin/withdrawals/:id'],
  adminReport: ['GET', '/admin/report'],
  adminRunBonus: ['POST', '/admin/bonus/run'],
};

async function http(method, template, payload) {
  const session = JSON.parse(localStorage.getItem('fr_session') || 'null');
  const rest = { ...payload };
  const path = template.replace(/:(\w+)/g, (_, k) => {
    const v = rest[k];
    delete rest[k]; // keep body clean; add it back below if the backend also wants it
    return encodeURIComponent(v);
  });
  const isGet = method === 'GET';
  const qs = isGet && Object.keys(rest).length ? '?' + new URLSearchParams(rest) : '';
  const res = await fetch(BASE + path + qs, {
    method,
    headers: { 'Content-Type': 'application/json', ...(session?.token ? { Authorization: `Bearer ${session.token}` } : {}) },
    body: isGet ? undefined : JSON.stringify(rest),
  });
  const data = await res.json().catch(() => ({}));
  if (!res.ok) throw new Error(data.message || 'Something went wrong. Please try again.');
  return data;
}

export const api = Object.fromEntries(
  Object.entries(routes).map(([name, [method, path]]) => [
    name,
    (payload = {}) => (USE_MOCK ? handle(name, payload) : http(method, path, payload)),
  ]),
);
