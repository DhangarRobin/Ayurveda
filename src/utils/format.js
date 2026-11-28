export const inr = (n) =>
  '₹' + Number(n || 0).toLocaleString('en-IN', { maximumFractionDigits: 2 });

const dateLocale = () => (localStorage.getItem('fr_language') === 'hi' ? 'hi-IN' : 'en-IN');

export const fmtDate = (t) =>
  t ? new Date(t).toLocaleDateString(dateLocale(), { day: '2-digit', month: 'short', year: 'numeric' }) : '-';

export const fmtDateTime = (t) =>
  t ? new Date(t).toLocaleString(dateLocale(), { day: '2-digit', month: 'short', hour: '2-digit', minute: '2-digit' }) : '-';

export const currentMonth = () => {
  const d = new Date();
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}`;
};

export function downloadCsv(filename, rows) {
  const esc = (v) => `"${String(v ?? '').replace(/"/g, '""')}"`;
  const blob = new Blob([rows.map((r) => r.map(esc).join(',')).join('\n')], { type: 'text/csv;charset=utf-8;' });
  const a = document.createElement('a');
  a.href = URL.createObjectURL(blob);
  a.download = filename;
  a.click();
  URL.revokeObjectURL(a.href);
}

export const kindLabel = {
  direct: 'Direct commission',
  difference: 'Team difference',
  bonus: 'Monthly bonus',
  franchise: 'Franchise commission',
};

// Final payment = withdrawal - TDS % - gateway charge  (2000 - 100 - 10 = 1890)
export const payout = (settings, amount) => {
  const a = Number(amount) || 0;
  const tds = Math.round(a * settings.tdsPercent) / 100;
  const charge = a > 0 ? settings.gatewayCharge : 0;
  return { tds, charge, net: Math.round((a - tds - charge) * 100) / 100 };
};
