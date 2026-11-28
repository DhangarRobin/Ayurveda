// Mock backend (runs in the browser, data saved in localStorage).
// Set VITE_USE_MOCK=false in .env to use the real REST API instead (see README).
import {
  businessOf, createSeed, downlineIds, fail, findFranchise, findUser, levelOf, monthKey, owner, payoutCalc,
  processSale, r2, refreshLevels, requestWithdrawal, shiftUser, treeOf, walletOf,
} from './engine';

const KEY = 'fr_db_v1';
const OTP = '123456';

const load = () => {
  try {
    const raw = localStorage.getItem(KEY);
    if (raw) return JSON.parse(raw);
  } catch { /* fall through */ }
  const db = createSeed();
  localStorage.setItem(KEY, JSON.stringify(db));
  return db;
};
const save = (db) => localStorage.setItem(KEY, JSON.stringify(db));
export const resetMock = () => localStorage.removeItem(KEY);

const need = (s, role) => {
  if (!s) fail('Session expired. Please login again.');
  if (role && s.role !== role) fail('You are not allowed to do this');
};
const as = (role, fn) => (db, p, s) => {
  need(s, role);
  return fn(db, p, s);
};
const asOwner = (fn) => (db, p, s) => {
  need(s);
  if (s.role === 'admin') fail('Not available for admin');
  return fn(db, p, s, owner(db, s.id));
};
const mask = (a) => (a ? 'XXXX XXXX ' + a.slice(-4) : '');
const clean = (id) => String(id || '').trim().toUpperCase();

const validKyc = (p, o) => {
  if (!/^[A-Z]{5}[0-9]{4}[A-Z]$/.test(clean(p.pan))) fail('Enter a valid PAN (example ABCDE1234F)');
  const hasBank = String(p.account || '').trim().length >= 8 && /^[A-Z]{4}0[A-Z0-9]{6}$/.test(clean(p.ifsc));
  const hasUpi = /^[\w.-]+@[\w]+$/.test(String(p.upi || '').trim());
  if (!hasBank && !hasUpi) fail('Add bank details (account + IFSC) or a valid UPI ID');
  if (!o.aadhaar) fail('Aadhaar missing on profile');
};

const handlers = {
  publicInfo: (db) => ({ levels: db.settings.levels, tiers: db.settings.tiers, products: db.products, settings: db.settings }),

  // ---------- Auth ----------
  login: (db, { role, id, password }) => {
    const key = clean(id);
    if (!key || !password) fail('Enter ID and password');
    if (role === 'admin') {
      if (key !== db.admin.id || password !== db.admin.password) fail('Wrong admin ID or password');
      return { role, id: db.admin.id, name: db.admin.name };
    }
    const o = role === 'franchise' ? findFranchise(db, key) : findUser(db, key);
    if (!o || o.password !== password) fail('Wrong ID or password');
    if (o.blocked) fail('This ID is blocked by admin');
    return { role, id: o.id, name: o.name };
  },
  sendOtp: (db, { mobile }) => {
    if (!/^[6-9]\d{9}$/.test(String(mobile))) fail('Enter a valid 10 digit mobile number');
    if ([...db.users, ...db.franchises].some((x) => x.mobile === mobile)) fail('Already Registered with this mobile number');
    return { sent: true, hint: `Demo OTP: ${OTP}` };
  },
  register: (db, p) => {
    const mobile = String(p.mobile || '');
    const aadhaar = String(p.aadhaar || '').replace(/\s/g, '');
    if (String(p.otp) !== OTP) fail('Wrong OTP');
    if (!p.name?.trim()) fail('Enter your name');
    if (!/^[6-9]\d{9}$/.test(mobile)) fail('Enter a valid 10 digit mobile number');
    if (!/^\d{12}$/.test(aadhaar)) fail('Aadhaar must be 12 digits');
    if (String(p.password || '').length < 6) fail('Password must be at least 6 characters');
    const all = [...db.users, ...db.franchises];
    if (all.some((x) => x.mobile === mobile) || all.some((x) => x.aadhaar === aadhaar)) fail('Already Registered');
    let sponsorId = null;
    if (p.sponsorId?.trim()) {
      const s = findUser(db, p.sponsorId);
      if (!s) fail('Sponsor ID not found');
      sponsorId = s.id;
    }
    const id = 'U' + db.nextUserNo++;
    db.users.push({ id, name: p.name.trim(), mobile, aadhaar, password: p.password, sponsorId, levelIdx: 0, blocked: false, joinedAt: Date.now(), kyc: { status: 'none' } });
    refreshLevels(db, id);
    return { id };
  },

  // ---------- Shared (user + franchise) ----------
  wallet: asOwner((db, p, s, o) => ({
    ...walletOf(db, o.id),
    rules: { min: db.settings.minWithdrawal, tds: db.settings.tdsPercent, charge: db.settings.gatewayCharge, auto: db.settings.autoWithdrawal },
    kycStatus: o.kyc?.status || 'none',
  })),
  withdraw: asOwner((db, p, s, o) => requestWithdrawal(db, o.id, p.amount)),
  kyc: asOwner((db, p, s, o) => ({ ...(o.kyc || { status: 'none' }), aadhaarMasked: mask(o.aadhaar), mobile: o.mobile, name: o.name })),
  kycSubmit: asOwner((db, p, s, o) => {
    validKyc(p, o);
    if (o.kyc?.status === 'approved') fail('KYC is already approved');
    o.kyc = { status: 'pending', pan: clean(p.pan), account: p.account || '', ifsc: clean(p.ifsc), upi: p.upi || '', files: p.files || {}, at: Date.now() };
  }),
  team: (db, p, s) => {
    need(s);
    if (s.role === 'franchise') fail('Not available');
    return treeOf(db, s.role === 'admin' ? p.userId || null : s.id);
  },
  sales: (db, p, s) => {
    need(s);
    let rows = db.sales;
    if (s.role === 'franchise') rows = rows.filter((x) => x.franchiseId === s.id);
    if (s.role === 'user') fail('Not available');
    return [...rows].sort((a, b) => b.at - a.at).map((x) => ({
      ...x, userName: findUser(db, x.userId)?.name, franchiseName: findFranchise(db, x.franchiseId)?.name,
    }));
  },

  // ---------- User ----------
  userDashboard: as('user', (db, p, s) => {
    const u = findUser(db, s.id);
    const w = walletOf(db, u.id);
    const lv = levelOf(db, u);
    return {
      user: { id: u.id, name: u.name, mobile: u.mobile, joinedAt: u.joinedAt },
      level: { idx: u.levelIdx, name: lv.name, percent: lv.percent },
      next: db.settings.levels[u.levelIdx + 1] || null,
      team: downlineIds(db, u.id).length,
      direct: db.users.filter((x) => x.sponsorId === u.id).length,
      business: businessOf(db, u.id),
      wallet: { total: w.total, direct: w.direct, difference: w.difference, bonus: w.bonus, balance: w.balance },
      recent: w.commissions.slice(0, 8),
    };
  }),

  // ---------- Franchise ----------
  franchiseDashboard: as('franchise', (db, p, s) => {
    const f = findFranchise(db, s.id);
    const tier = db.settings.tiers.find((t) => t.type === f.type);
    const sales = db.sales.filter((x) => x.franchiseId === f.id);
    const w = walletOf(db, f.id);
    return {
      franchise: { id: f.id, name: f.name, area: f.area, type: f.type },
      tier, stock: f.stock,
      salesCount: sales.length, salesAmount: sales.reduce((a, x) => a + x.amount, 0),
      wallet: { total: w.total, balance: w.balance },
      recent: [...sales].sort((a, b) => b.at - a.at).slice(0, 6).map((x) => ({ ...x, userName: findUser(db, x.userId)?.name })),
    };
  }),
  lookupUser: as('franchise', (db, { userId }) => {
    const u = findUser(db, userId);
    if (!u) fail('User ID not found');
    if (u.blocked) fail('This user ID is blocked');
    const lv = levelOf(db, u);
    return { id: u.id, name: u.name, level: lv.name, percent: lv.percent };
  }),
  franchiseSale: as('franchise', (db, p, s) => {
    const sale = processSale(db, { ...p, franchiseId: s.id });
    const rows = db.commissions.filter((c) => c.saleId === sale.id).map((c) => ({ ...c, toName: owner(db, c.toId)?.name }));
    return { sale, commissions: rows, stock: findFranchise(db, s.id).stock };
  }),
  familyList: as('franchise', (db, p, s) =>
    db.users.filter((u) => u.ownerFranchiseId === s.id).map((u) => ({ id: u.id, name: u.name, relation: u.relation, mobile: u.mobile, balance: walletOf(db, u.id).balance })),
  ),
  familyCreate: as('franchise', (db, p, s) => {
    const mobile = String(p.mobile || '');
    const aadhaar = String(p.aadhaar || '').replace(/\s/g, '');
    if (!p.name?.trim()) fail('Enter name');
    if (!p.relation) fail('Select relation');
    if (!/^[6-9]\d{9}$/.test(mobile)) fail('Enter a valid 10 digit mobile number');
    if (!/^\d{12}$/.test(aadhaar)) fail('Aadhaar must be 12 digits');
    if (String(p.password || '').length < 6) fail('Password must be at least 6 characters');
    const all = [...db.users, ...db.franchises];
    if (all.some((x) => x.mobile === mobile)) fail('Already Registered: this mobile is used. Use a different mobile number.');
    if (all.some((x) => x.aadhaar === aadhaar)) fail('Already Registered: this Aadhaar is used. Use the family member\'s own Aadhaar.');
    let sponsorId = null;
    if (p.sponsorId?.trim()) {
      const sp = findUser(db, p.sponsorId);
      if (!sp) fail('Sponsor ID not found');
      sponsorId = sp.id;
    }
    const id = 'U' + db.nextUserNo++;
    db.users.push({ id, name: p.name.trim(), mobile, aadhaar, password: p.password, sponsorId, levelIdx: 0, blocked: false, joinedAt: Date.now(), ownerFranchiseId: s.id, relation: p.relation, kyc: { status: 'none' } });
    return { id };
  }),

  // ---------- Admin ----------
  adminDashboard: as('admin', (db) => {
    const sum = (a, k) => a.reduce((t, x) => t + x[k], 0);
    const paidOut = db.withdrawals.filter((w) => w.status === 'paid');
    return {
      users: db.users.length, franchises: db.franchises.length,
      salesCount: db.sales.length, salesAmount: sum(db.sales, 'amount'),
      commission: r2(sum(db.commissions, 'amount')),
      paidOut: r2(sum(paidOut, 'net')), tds: r2(sum(paidOut, 'tds')),
      pendingWithdrawals: db.withdrawals.filter((w) => w.status === 'pending').length,
      pendingKyc: [...db.users, ...db.franchises].filter((x) => x.kyc?.status === 'pending').length,
      autoWithdrawal: db.settings.autoWithdrawal,
      recent: [...db.sales].sort((a, b) => b.at - a.at).slice(0, 6).map((x) => ({ ...x, userName: findUser(db, x.userId)?.name, franchiseName: findFranchise(db, x.franchiseId)?.name })),
    };
  }),
  adminUsers: as('admin', (db) =>
    db.users.map((u) => ({
      id: u.id, name: u.name, mobile: u.mobile, aadhaar: u.aadhaar, levelIdx: u.levelIdx, levelName: levelOf(db, u).name,
      percent: levelOf(db, u).percent, sponsorId: u.sponsorId, sponsorName: findUser(db, u.sponsorId)?.name || 'Admin',
      team: downlineIds(db, u.id).length, business: businessOf(db, u.id), balance: walletOf(db, u.id).balance,
      kyc: u.kyc, blocked: u.blocked, joinedAt: u.joinedAt, relation: u.relation,
    })),
  ),
  adminSetLevel: as('admin', (db, { id, levelIdx }) => {
    const u = findUser(db, id);
    if (!u) fail('User not found');
    const i = Number(levelIdx);
    if (!db.settings.levels[i]) fail('Invalid level');
    u.levelIdx = i;
  }),
  adminBlockUser: as('admin', (db, { id, blocked }) => {
    const u = findUser(db, id);
    if (!u) fail('User not found');
    u.blocked = !!blocked;
  }),
  adminKycAction: as('admin', (db, { id, action }) => {
    const o = owner(db, id);
    if (!o) fail('Account not found');
    if (o.kyc?.status !== 'pending') fail('No pending KYC');
    o.kyc.status = action === 'approve' ? 'approved' : 'rejected';
  }),
  adminShiftUser: as('admin', (db, { userId, newSponsorId }) => shiftUser(db, userId, newSponsorId)),
  adminFranchises: as('admin', (db) =>
    db.franchises.map((f) => ({ ...f, password: undefined, tier: db.settings.tiers.find((t) => t.type === f.type), salesAmount: db.sales.filter((x) => x.franchiseId === f.id).reduce((a, x) => a + x.amount, 0), balance: walletOf(db, f.id).balance })),
  ),
  adminAddFranchise: as('admin', (db, p) => {
    const tier = db.settings.tiers.find((t) => t.type === p.type);
    const mobile = String(p.mobile || '');
    const aadhaar = String(p.aadhaar || '').replace(/\s/g, '');
    if (!tier) fail('Select franchise type');
    if (!p.name?.trim()) fail('Enter franchise name');
    if (!/^[6-9]\d{9}$/.test(mobile)) fail('Enter a valid 10 digit mobile number');
    if (!/^\d{12}$/.test(aadhaar)) fail('Aadhaar must be 12 digits');
    if (String(p.password || '').length < 6) fail('Password must be at least 6 characters');
    const all = [...db.users, ...db.franchises];
    if (all.some((x) => x.mobile === mobile) || all.some((x) => x.aadhaar === aadhaar)) fail('Already Registered');
    const prefix = { state: 'F1', district: 'F2', area: 'F3' }[p.type];
    const id = prefix + String(db.nextFranchiseNo[p.type]++).padStart(3, '0');
    db.franchises.push({ id, name: p.name.trim(), type: p.type, area: p.area || '', mobile, aadhaar, password: p.password, stock: tier.stock, blocked: false, joinedAt: Date.now(), kyc: { status: 'none' } });
    return { id };
  }),
  adminSupplyStock: as('admin', (db, { id, qty }) => {
    const f = findFranchise(db, id);
    const q = Number(qty);
    if (!f) fail('Franchise not found');
    if (!Number.isInteger(q) || q < 1) fail('Enter stock quantity');
    f.stock += q; // stock always comes from the company
  }),
  adminBlockFranchise: as('admin', (db, { id, blocked }) => {
    const f = findFranchise(db, id);
    if (!f) fail('Franchise not found');
    f.blocked = !!blocked;
  }),
  settings: as('admin', (db) => ({ settings: db.settings, products: db.products })),
  saveSettings: as('admin', (db, { settings, products }) => {
    const n = (v, name) => {
      const x = Number(v);
      if (!Number.isFinite(x) || x < 0) fail(`${name}: enter a valid number`);
      return x;
    };
    const st = settings;
    db.settings = {
      ...db.settings,
      levels: st.levels.map((l, i) => ({ name: l.name, percent: n(l.percent, `Level ${i + 1} %`), minTeam: n(l.minTeam, `Level ${i + 1} team`), minBusiness: n(l.minBusiness, `Level ${i + 1} business`) })),
      tiers: st.tiers.map((t) => ({ ...t, stock: n(t.stock, 'Stock'), percent: n(t.percent, 'Franchise %') })),
      minWithdrawal: n(st.minWithdrawal, 'Minimum withdrawal'), tdsPercent: n(st.tdsPercent, 'TDS %'), gatewayCharge: n(st.gatewayCharge, 'Gateway charge'),
      bonusOn: !!st.bonusOn, bonusPercent: n(st.bonusPercent, 'Bonus %'), monthlyTarget: n(st.monthlyTarget, 'Monthly target'),
      autoWithdrawal: !!st.autoWithdrawal,
    };
    db.products = products.map((x, i) => ({ id: x.id || 'P' + (Date.now() + i), name: String(x.name || '').trim() || 'Combo Pack', price: n(x.price, 'Price') }));
  }),
  setWithdrawalMode: as('admin', (db, { auto }) => {
    db.settings.autoWithdrawal = !!auto;
  }),
  adminWithdrawals: as('admin', (db) => [...db.withdrawals].sort((a, b) => b.at - a.at)),
  adminWithdrawalAction: as('admin', (db, { id, action }) => {
    const w = db.withdrawals.find((x) => x.id === id);
    if (!w) fail('Withdrawal not found');
    if (action === 'approve') {
      if (w.status !== 'pending') fail('Only pending requests can be approved');
      w.status = 'paid';
    } else {
      if (w.status === 'failed') fail('Already failed and refunded');
      w.status = 'failed'; // amount returns to wallet automatically (balance ignores failed rows)
      w.refundedAt = Date.now();
    }
  }),
  adminReport: as('admin', (db, p) => {
    const m = p.month || monthKey(Date.now());
    const sales = db.sales.filter((x) => monthKey(x.at) === m);
    const com = db.commissions.filter((x) => monthKey(x.at) === m);
    const wd = db.withdrawals.filter((x) => monthKey(x.at) === m);
    const sum = (a, k = 'amount') => r2(a.reduce((t, x) => t + x[k], 0));
    const by = (a, k) => sum(a.filter((c) => c.kind === k));
    const rows = [...new Set(com.map((c) => c.toId))].map((id) => {
      const mine = com.filter((c) => c.toId === id);
      const o = owner(db, id);
      return { id, name: o?.name, type: o?.type ? 'Franchise' : 'User', direct: by(mine, 'direct'), difference: by(mine, 'difference'), bonus: by(mine, 'bonus'), franchise: by(mine, 'franchise'), total: sum(mine) };
    }).sort((a, b) => b.total - a.total);
    return {
      month: m, bonusRun: db.bonusRuns.includes(m), bonusOn: db.settings.bonusOn,
      totals: { sales: sales.length, salesAmount: sum(sales), commission: sum(com), withdrawals: wd.length, paidNet: sum(wd.filter((w) => w.status === 'paid'), 'net'), tds: sum(wd.filter((w) => w.status === 'paid'), 'tds') },
      rows,
    };
  }),
  // Monthly target complete => extra bonus % on that month's team business. Switch ON/OFF in Settings.
  adminRunBonus: as('admin', (db, { month }) => {
    const st = db.settings;
    if (!st.bonusOn) fail('Monthly bonus is OFF. Turn it ON in Settings first.');
    if (db.bonusRuns.includes(month)) fail('Bonus for this month is already given');
    let count = 0;
    let total = 0;
    db.users.filter((u) => !u.blocked).forEach((u) => {
      const ids = new Set([u.id, ...downlineIds(db, u.id)]);
      const biz = db.sales.filter((x) => monthKey(x.at) === month && ids.has(x.userId)).reduce((a, x) => a + x.amount, 0);
      if (biz >= st.monthlyTarget) {
        const amount = r2((biz * st.bonusPercent) / 100);
        db.commissions.push({ id: 'C' + ++db.seq, saleId: null, toType: 'user', toId: u.id, kind: 'bonus', rate: st.bonusPercent, amount, at: Date.now(), fromUser: u.id });
        count += 1;
        total += amount;
      }
    });
    db.bonusRuns.push(month);
    return { count, total: r2(total) };
  }),
};

export async function handle(name, payload) {
  await new Promise((r) => setTimeout(r, 180));
  const fn = handlers[name];
  if (!fn) fail('Not implemented: ' + name);
  const db = load();
  const session = JSON.parse(localStorage.getItem('fr_session') || 'null');
  const out = fn(db, payload || {}, session);
  save(db);
  return out === undefined ? { ok: true } : JSON.parse(JSON.stringify(out));
}

export { payoutCalc };
