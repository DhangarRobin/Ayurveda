# Franchise Connect - Frontend

React + Vite + Tailwind frontend for the Franchise + Team (13 level difference commission) website.
Three panels: **Main Admin**, **User**, **Franchise Partner**. Works fully without a backend (mock mode).

## Run

```bash
npm install
npm run dev        # http://localhost:5173
npm run build      # production build in /dist
```

## GitHub Pages

Pushing to `main` automatically builds and deploys the site with GitHub Actions:
https://dhangarrobin.github.io/Ayurveda/

The published site is a marketing-only preview. Login, registration, and account routes are disabled; product and commission details are illustrative. Do not collect real personal or payment information until a secure backend is connected.

## Demo logins (mock mode)

| Panel     | ID       | Password   |
|-----------|----------|------------|
| Admin     | ADMIN    | admin123   |
| User      | U1001    | user123    |
| Franchise | F3001    | fran123    |

Registration OTP in mock mode: `123456`. To reset demo data, clear localStorage key `fr_db_v1`.

## Home page slider images

Add your three banner images to `public/` using these names:

- `home-slide-1.jpg`
- `home-slide-2.jpg`
- `home-slide-3.jpg`

The home page slider advances automatically and also has previous/next and dot controls. Until you add images, it displays a green fallback background.
Use 16:9 images for best fit. The slider adds no text over the images.

## Folder structure

```
src/
  config/      brand.js (company name), defaults.js (levels, franchise tiers, combo packs, rules)
  api/
    index.js   ALL api calls + route table (switch mock / real backend here)
    mock.js    in-browser backend (localStorage)
    engine.js  commission rules: difference %, level upgrade, wallet, TDS, withdrawals
  context/     AuthContext (session, login, logout)
  components/  Layout (sidebar), ui kit, TeamTree, KycReview
  pages/
    Home, Login, Register (OTP), Wallet, Kyc, SalesHistory   (shared)
    user/        UserDashboard, MyTeam
    franchise/   FranchiseDashboard, NewSale (5 steps), FamilyId
    admin/       Dashboard, Users, Franchises, TeamAdjust, Withdrawals, Reports, Settings
```

## Connect your real backend

1. `.env`: set `VITE_USE_MOCK=false` and `VITE_API_URL=https://your-api/api`
2. Implement the routes in `src/api/index.js` (`routes` object). Every call sends `Authorization: Bearer <token>`
   if the login response contains `token`. GET payloads go in the query string, others in the JSON body,
   `:id` is taken from the payload.
3. Port the rules in `src/api/engine.js` to the server. **Never trust the browser for money calculations.**
   Do commission, TDS, wallet balance and level checks on the server.

## Rules built in

- Only 3 logins: Admin, User, Franchise (Master / District / Area live inside Franchise).
- 1 mobile = 1 ID and 1 Aadhaar = 1 ID ("Already Registered"). Franchise can create a family ID with a different mobile + Aadhaar.
- Franchise stock: State 500 @10%, District 200 @7%, Area 50 @5%. Stock only from company; no franchise to franchise.
- 13 levels (10% to 34%). Direct = sale x own %. Team = sale x (my % - highest % below me). Equal rank = 0.
- Level upgrade: Team size OR business, whichever completes first. Admin sets both per level.
- Admin: change any % in one click, shift any user with the whole team, block ID, auto/manual withdrawal, monthly bonus ON/OFF, monthly report CSV.
- Withdrawal: min Rs. 500, 5% TDS + Rs. 10 gateway charge (2000 -> 1890), KYC (Aadhaar + PAN + Bank/UPI) required, failed payment refunds to wallet.

## Assumptions to confirm (easy to change)

1. **Team size** = everyone below a user (all levels). **Business** = own + team purchases.
2. Level thresholds (team/business per level) are placeholders. Only Director (10 team or Rs. 1,00,000) comes from your document. Set real values in Admin > Commission Settings.
3. Difference commission walks up the chain and pays an upline only when their % is higher than the highest % already paid below.
4. Monthly bonus = extra 2% of that month's team business for users who reach the monthly target (default Rs. 50,000). Admin runs it once a month from Monthly Report.
5. Combo pack names and prices are placeholders. Edit them in Admin > Commission Settings.
6. File uploads in KYC only send file names in mock mode. Connect real upload storage in `Kyc.jsx`.

## Legal note

Multi-level commission plans are regulated in India (Consumer Protection (Direct Selling) Rules 2021, BUDS Act 2019).
Get a CA / lawyer to review the plan before going live.
