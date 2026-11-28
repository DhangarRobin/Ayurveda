// Starting values for the mock backend. Admin can change all of these from Admin > Settings.
export const DEFAULT_SETTINGS = {
  // 13 levels. percent = total commission %, minTeam / minBusiness = level upgrade rule (Team Size OR Business).
  levels: [
    { name: 'User ID', percent: 10, minTeam: 0, minBusiness: 0 },
    { name: 'Director', percent: 14, minTeam: 10, minBusiness: 100000 },
    { name: 'Team Director', percent: 17, minTeam: 25, minBusiness: 300000 },
    { name: 'Leader', percent: 19.75, minTeam: 50, minBusiness: 700000 },
    { name: 'Team Leader', percent: 22.25, minTeam: 100, minBusiness: 1500000 },
    { name: 'SR Team Leader', percent: 24.5, minTeam: 200, minBusiness: 3000000 },
    { name: 'Bronze', percent: 26.5, minTeam: 400, minBusiness: 6000000 },
    { name: 'Silver', percent: 28.25, minTeam: 800, minBusiness: 12000000 },
    { name: 'Gold', percent: 29.75, minTeam: 1500, minBusiness: 25000000 },
    { name: 'Diamond', percent: 31, minTeam: 3000, minBusiness: 50000000 },
    { name: 'Diamond House', percent: 32, minTeam: 6000, minBusiness: 100000000 },
    { name: 'Crown Diamond', percent: 33, minTeam: 12000, minBusiness: 200000000 },
    { name: 'Crown Diamond House', percent: 34, minTeam: 25000, minBusiness: 500000000 },
  ],
  tiers: [
    { type: 'state', label: 'State / Master Franchise', stock: 500, percent: 10 },
    { type: 'district', label: 'District Franchise', stock: 200, percent: 7 },
    { type: 'area', label: 'Area / Sub-district Franchise', stock: 50, percent: 5 },
  ],
  minWithdrawal: 500,
  tdsPercent: 5,
  gatewayCharge: 10,
  autoWithdrawal: true,
  bonusOn: true,
  bonusPercent: 2,
  monthlyTarget: 50000,
};

export const DEFAULT_PRODUCTS = [
  { id: 'P1', name: 'Combo Pack - Starter', price: 1000 },
  { id: 'P2', name: 'Combo Pack - Standard', price: 2500 },
  { id: 'P3', name: 'Combo Pack - Premium', price: 5000 },
];
