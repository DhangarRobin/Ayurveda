// Business rules of the commission model. Pure functions that work on a "db" object.
// When you build the real backend, port these same rules to the server.
import { DEFAULT_PRODUCTS, DEFAULT_SETTINGS } from '../config/defaults';

export const r2 = (n) => Math.round((Number(n) + Number.EPSILON) * 100) / 100;
export const fail = (m) => {
  throw new Error(m);
};
export const monthKey = (at) => {
  const d = new Date(at);
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}`;
};
const clean = (id) => String(id || '').trim().toUpperCase();

export const findUser = (db, id) => db.users.find((u) => u.id === clean(id));
export const findFranchise = (db, id) => db.franchises.find((f) => f.id === clean(id));
export const owner = (db, id) => findUser(db, id) || findFranchise(db, id);
export const levelOf = (db, u) => db.settings.levels[u.levelIdx];

export function uplines(db, id) {
  const out = [];
  const seen = new Set([clean(id)]);
  let cur = findUser(db, id);
  while (cur && cur.sponsorId && !seen.has(cur.sponsorId)) {
    seen.add(cur.sponsorId);
    cur = findUser(db, cur.sponsorId);
    if (cur) out.push(cur);
  }
  return out;
}

export function downlineIds(db, id) {
  const out = [];
  const stack = [clean(id)];
  while (stack.length) {
    const cur = stack.pop();
    db.users.forEach((u) => {
      if (u.sponsorId === cur) {
        out.push(u.id);
        stack.push(u.id);
      }
    });
  }
  return out;
}

// Business = own purchases + whole team purchases
export function businessOf(db, id) {
  const ids = new Set([clean(id), ...downlineIds(db, id)]);
  return db.sales.filter((s) => ids.has(s.userId)).reduce((a, s) => a + s.amount, 0);
}

// Level upgrade rule: Team Size OR Business - whichever completes first.
export function autoLevel(db, id) {
  const team = downlineIds(db, id).length;
  const biz = businessOf(db, id);
  let idx = 0;
  db.settings.levels.forEach((l, i) => {
    if (i > 0 && (team >= l.minTeam || biz >= l.minBusiness)) idx = i;
  });
  return idx;
}

export function refreshLevels(db, id) {
  [findUser(db, id), ...uplines(db, id)].filter(Boolean).forEach((u) => {
    const i = autoLevel(db, u.id);
    if (i > u.levelIdx) u.levelIdx = i; // auto upgrade only; admin can move a level manually
  });
}

/**
 * Franchise sells a combo pack to a user.
 *  - Franchise gets franchise commission (State 10 / District 7 / Area 5 %).
 *  - Buying user gets direct commission = sale x own total %.
 *  - Each upline gets difference = sale x (my % - highest % below me). Equal rank => 0.
 * Old sales keep the old %, new sales use the new % (rate is stored on every commission row).
 */
export function processSale(db, { franchiseId, userId, productId, qty, payMode }, at = Date.now()) {
  const f = findFranchise(db, franchiseId);
  if (!f) fail('Franchise not found');
  if (f.blocked) fail('This franchise ID is blocked');
  const u = findUser(db, userId);
  if (!u) fail('User ID not found');
  if (u.blocked) fail('This user ID is blocked');
  const p = db.products.find((x) => x.id === productId);
  if (!p) fail('Select a combo pack');
  const q = Number(qty);
  if (!Number.isInteger(q) || q < 1) fail('Quantity must be 1 or more');
  if (f.stock < q) fail(`Not enough stock. Available: ${f.stock}`);
  if (!['Cash', 'UPI'].includes(payMode)) fail('Select payment mode: Cash or UPI');

  const amount = p.price * q;
  f.stock -= q;
  const sale = { id: 'S' + ++db.seq, franchiseId: f.id, userId: u.id, productId: p.id, productName: p.name, qty: q, amount, payMode, at };
  db.sales.push(sale);

  const add = (toType, toId, kind, rate, amt) => {
    if (amt > 0)
      db.commissions.push({ id: 'C' + ++db.seq, saleId: sale.id, toType, toId, kind, rate, amount: r2(amt), at, fromUser: u.id });
  };

  const tier = db.settings.tiers.find((t) => t.type === f.type);
  add('franchise', f.id, 'franchise', tier.percent, (amount * tier.percent) / 100);

  let max = levelOf(db, u).percent;
  if (!u.blocked) add('user', u.id, 'direct', max, (amount * max) / 100);
  for (const up of uplines(db, u.id)) {
    const pct = levelOf(db, up).percent;
    if (pct > max) {
      if (!up.blocked) add('user', up.id, 'difference', r2(pct - max), (amount * (pct - max)) / 100);
      max = pct;
    }
  }
  refreshLevels(db, u.id);
  return sale;
}

export const payoutCalc = (st, amount) => {
  const tds = r2((amount * st.tdsPercent) / 100);
  return { tds, charge: st.gatewayCharge, net: r2(amount - tds - st.gatewayCharge) };
};

export function walletOf(db, ownerId) {
  const id = clean(ownerId);
  const c = db.commissions
    .filter((x) => x.toId === id)
    .map((x) => ({ ...x, fromName: findUser(db, x.fromUser)?.name || '-' }))
    .sort((a, b) => b.at - a.at);
  const sum = (k) => r2(c.filter((x) => x.kind === k).reduce((a, x) => a + x.amount, 0));
  const direct = sum('direct');
  const difference = sum('difference');
  const bonus = sum('bonus');
  const franchise = sum('franchise');
  const total = r2(direct + difference + bonus + franchise);
  const w = db.withdrawals.filter((x) => x.ownerId === id).sort((a, b) => b.at - a.at);
  const locked = r2(w.filter((x) => x.status !== 'failed').reduce((a, x) => a + x.amount, 0));
  return {
    direct, difference, bonus, franchise, total,
    withdrawn: r2(w.filter((x) => x.status === 'paid').reduce((a, x) => a + x.amount, 0)),
    pending: r2(w.filter((x) => x.status === 'pending').reduce((a, x) => a + x.amount, 0)),
    balance: r2(total - locked),
    commissions: c,
    withdrawals: w,
  };
}

export function requestWithdrawal(db, ownerId, amount, at = Date.now()) {
  const o = owner(db, ownerId);
  const st = db.settings;
  const amt = Number(amount);
  if (!o) fail('Account not found');
  if (o.kyc?.status !== 'approved') fail('KYC is required before withdrawal (Aadhaar + PAN + Bank / UPI)');
  if (!(amt >= st.minWithdrawal)) fail(`Minimum withdrawal is ₹${st.minWithdrawal}`);
  if (amt > walletOf(db, o.id).balance) fail('Amount is more than your wallet balance');
  const { tds, charge, net } = payoutCalc(st, amt);
  if (net <= 0) fail('Amount is too low after deductions');
  const row = {
    id: 'W' + ++db.seq, ownerId: o.id, ownerName: o.name, amount: amt, tds, charge, net,
    status: st.autoWithdrawal ? 'paid' : 'pending', mode: st.autoWithdrawal ? 'Auto' : 'Manual', at,
  };
  db.withdrawals.push(row); // balance drops immediately (locked)
  return row;
}

export function treeOf(db, rootId) {
  if (!rootId) {
    return {
      id: 'ADMIN', name: 'Company (Admin)', levelName: 'Admin',
      children: db.users.filter((u) => !u.sponsorId).map((u) => treeOf(db, u.id)),
    };
  }
  const u = findUser(db, rootId);
  if (!u) fail('User not found');
  const lv = levelOf(db, u);
  return {
    id: u.id, name: u.name, levelName: lv.name, percent: lv.percent, blocked: u.blocked,
    business: businessOf(db, u.id),
    children: db.users.filter((x) => x.sponsorId === u.id).map((c) => treeOf(db, c.id)),
  };
}

export function shiftUser(db, userId, newSponsorId) {
  const u = findUser(db, userId);
  if (!u) fail('User ID not found');
  const target = String(newSponsorId || '').trim();
  if (!target || clean(target) === 'ADMIN') {
    u.sponsorId = null;
  } else {
    const s = findUser(db, target);
    if (!s) fail('New leader ID not found');
    if (s.id === u.id || downlineIds(db, u.id).includes(s.id)) fail('Cannot move a user under their own team');
    u.sponsorId = s.id;
  }
  refreshLevels(db, u.id); // the whole team moves along with the user
}

export function createSeed() {
  const day = 86400000;
  const now = Date.now();
  const db = {
    seq: 100, nextUserNo: 1009, nextFranchiseNo: { state: 1002, district: 2002, area: 3002 },
    admin: { id: 'ADMIN', name: 'Main Admin', password: 'admin123' },
    settings: structuredClone(DEFAULT_SETTINGS), products: structuredClone(DEFAULT_PRODUCTS),
    users: [], franchises: [], sales: [], commissions: [], withdrawals: [], bonusRuns: [],
  };
  [
    [1001, 'Rahul Sharma', null], [1002, 'Amit Verma', 'U1001'], [1003, 'Priya Singh', 'U1001'],
    [1004, 'Vikas Patel', 'U1002'], [1005, 'Neha Joshi', 'U1002'], [1006, 'Karan Mehta', 'U1004'],
    [1007, 'Sunita Yadav', 'U1003'], [1008, 'Deepak Rao', 'U1006'],
  ].forEach(([n, name, sponsorId]) =>
    db.users.push({
      id: 'U' + n, name, mobile: '98765' + String(n).padStart(5, '0'), aadhaar: '23456789' + n,
      password: 'user123', sponsorId, levelIdx: { 1001: 3, 1002: 2, 1003: 1, 1004: 1 }[n] || 0, blocked: false, joinedAt: now - 30 * day,
      kyc: n === 1001
        ? { status: 'approved', pan: 'ABCDE1234F', account: '123456789012', ifsc: 'HDFC0001234', upi: 'rahul@upi', files: {} }
        : { status: 'none' },
    }),
  );
  [
    ['F1001', 'MP State Franchise', 'state', 'Madhya Pradesh'],
    ['F2001', 'Indore District Franchise', 'district', 'Indore'],
    ['F3001', 'Vijay Nagar Area Franchise', 'area', 'Vijay Nagar'],
  ].forEach(([id, name, type, area], i) =>
    db.franchises.push({
      id, name, type, area, mobile: '98111000' + String(i + 1).padStart(2, '0'), aadhaar: '34567890120' + (i + 1),
      password: 'fran123', stock: db.settings.tiers.find((t) => t.type === type).stock, blocked: false,
      joinedAt: now - 40 * day,
      kyc: { status: 'approved', pan: 'FGHIJ5678K', account: '987654321098', ifsc: 'SBIN0004321', upi: '', files: {} },
    }),
  );
  [
    ['F3001', 'U1008', 'P2', 2, 20], ['F3001', 'U1006', 'P1', 5, 15], ['F2001', 'U1004', 'P3', 3, 12],
    ['F2001', 'U1005', 'P2', 4, 9], ['F1001', 'U1007', 'P3', 6, 6], ['F1001', 'U1002', 'P2', 10, 3],
    ['F3001', 'U1003', 'P1', 8, 1],
  ].forEach(([franchiseId, userId, productId, qty, ago]) =>
    processSale(db, { franchiseId, userId, productId, qty, payMode: ago % 2 ? 'UPI' : 'Cash' }, now - ago * day),
  );
  return db;
}
