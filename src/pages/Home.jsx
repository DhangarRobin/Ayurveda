import { useState } from 'react';
import { Link } from 'react-router-dom';
import {
  ArrowRight, BadgeCheck, Leaf, Search, ShieldCheck, ShoppingBag, Sprout, Wallet,
} from 'lucide-react';
import { api } from '../api';
import { DEFAULT_PRODUCTS, DEFAULT_SETTINGS } from '../config/defaults';
import { useLoad } from '../hooks';
import { inr } from '../utils/format';
import HomeSlider from '../components/HomeSlider';
import LanguageToggle from '../components/LanguageToggle';
import { useLanguage } from '../context/LanguageContext';

const NAV = [
  ['Products', '#products'],
  ['Categories', '#categories'],
  ['Partner program', '#partners'],
  ['How it works', '#how-it-works'],
];

const CATEGORIES = [
  { title: 'Ayurvedic products', image: '/home-slide-2.jpg', icon: Leaf },
  { title: 'Agricultural products', image: '/home-slide-1.jpg', icon: Sprout },
  { title: 'Organic fertilizers', image: '/home-slide-3.jpg', icon: Sprout },
  { title: 'Special products', image: '/home-slide-2.jpg', icon: ShoppingBag },
];

const PRODUCT_IMAGES = ['/home-slide-2.jpg', '/home-slide-1.jpg', '/home-slide-3.jpg'];

const FEATURES = [
  {
    icon: BadgeCheck,
    title: 'Clear commission structure',
    description: 'Franchise commission rates are shown before a sale is approved.',
  },
  {
    icon: ShieldCheck,
    title: 'Sales recorded transparently',
    description: 'Every approved sale shows the pack, buyer ID, amount and payment mode.',
  },
  {
    icon: Wallet,
    title: 'Wallet visibility',
    description: 'Users can view commission, balance and withdrawal history in one place.',
  },
];

const SALE_STEPS = [
  ['Franchise partner signs in to their panel.', 'Partner login'],
  ['Selects the pack and enters the buyer’s ID.', 'Choose a pack'],
  ['Approves the sale; commissions are recorded in wallets.', 'Approve sale'],
];

export default function Home() {
  const { t } = useLanguage();
  const { data, error } = useLoad(() => api.publicInfo());
  const [query, setQuery] = useState('');
  const products = data?.products ?? DEFAULT_PRODUCTS;
  const tiers = data?.tiers ?? DEFAULT_SETTINGS.tiers;
  const levels = data?.levels ?? DEFAULT_SETTINGS.levels;
  const filteredProducts = products.filter((product) => (
    product.name.toLowerCase().includes(query.trim().toLowerCase())
  ));

  return (
    <div className="min-h-screen bg-[#fffaf4] text-[#1d2b22]">
      <div className="border-b border-emerald-900 bg-[#173b2a] text-[11px] text-emerald-50/85">
        <div className="mx-auto flex max-w-7xl items-center justify-between gap-3 px-4 py-2 sm:px-6 lg:px-8">
          <span>{t('Everyday products. A network that grows together.')}</span>
          <span className="hidden sm:inline">{t('Transparent partner commissions')}</span>
        </div>
      </div>

      <header className="sticky top-0 z-30 border-b border-slate-200 bg-white/95 backdrop-blur">
        <div className="mx-auto flex max-w-7xl items-center justify-between gap-4 px-4 py-3 sm:px-6 lg:px-8">
          <Link to="/" className="flex shrink-0 items-center gap-2.5" aria-label={t('Franchise Connect home')}>
            <span className="flex h-10 w-10 items-center justify-center rounded-full border border-orange-200 bg-orange-50 text-orange-600">
              <Leaf className="h-5 w-5" />
            </span>
            <span>
              <span className="block text-sm font-extrabold tracking-wide text-slate-900 sm:text-base">{t('Franchise Connect')}</span>
              <span className="hidden text-[10px] uppercase tracking-[0.18em] text-emerald-800 sm:block">{t('Ayurveda & agriculture')}</span>
            </span>
          </Link>

          <nav className="hidden items-center gap-6 lg:flex">
            {NAV.map(([label, href]) => (
              <a key={href} href={href} className="text-xs font-semibold text-slate-600 transition hover:text-orange-600">
                {t(label)}
              </a>
            ))}
          </nav>

          <div className="flex min-w-0 items-center justify-end gap-2">
            <form
              className="hidden items-center rounded-full border border-slate-200 bg-slate-50 px-3 py-1.5 xl:flex"
              onSubmit={(event) => event.preventDefault()}
              role="search"
            >
              <Search className="h-4 w-4 text-slate-400" />
              <input
                type="search"
                value={query}
                onChange={(event) => setQuery(event.target.value)}
                placeholder={t('Search packs by name')}
                aria-label={t('Search packs by name')}
                className="w-36 bg-transparent px-2 text-xs text-slate-800 outline-none placeholder:text-slate-400"
              />
            </form>
            <LanguageToggle className="!border-slate-200 !bg-white !text-slate-700" />
            <Link to="/login" className="hidden rounded-full px-3 py-2 text-xs font-bold text-slate-700 transition hover:bg-slate-100 sm:inline-flex">
              {t('Login')}
            </Link>
            <Link to="/register" className="rounded-full bg-orange-500 px-3.5 py-2 text-xs font-extrabold text-white transition hover:bg-orange-600 sm:px-4">
              {t('Join')}
            </Link>
          </div>
        </div>
      </header>

      <HomeSlider />

      <section className="border-b border-orange-100 bg-gradient-to-br from-orange-50 via-white to-emerald-50">
        <div className="mx-auto grid max-w-7xl gap-8 px-4 py-10 sm:px-6 md:grid-cols-[1.4fr_0.8fr] md:items-center md:py-14 lg:px-8">
          <div>
            <p className="mb-3 inline-flex items-center gap-2 rounded-full border border-orange-200 bg-orange-100/70 px-3 py-1.5 text-[11px] font-bold uppercase tracking-[0.16em] text-orange-700">
              <Sprout className="h-3.5 w-3.5" /> {t('Ayurveda & agriculture')}
            </p>
            <h1 className="max-w-3xl text-3xl font-extrabold leading-tight text-slate-900 sm:text-4xl lg:text-5xl">
              {t('Products for wellness. Opportunities for growth.')}
            </h1>
            <p className="mt-4 max-w-2xl text-sm leading-7 text-slate-600 sm:text-base">
              {t('Explore the available combo packs and connect with a franchise partner to get started.')}
            </p>
            <div className="mt-6 flex flex-wrap gap-3">
              <a href="#products" className="inline-flex items-center gap-2 rounded-full bg-orange-500 px-5 py-3 text-xs font-extrabold text-white shadow-lg shadow-orange-500/20 transition hover:bg-orange-600">
                {t('Explore packs')} <ArrowRight className="h-4 w-4" />
              </a>
              <Link to="/register" className="inline-flex items-center gap-2 rounded-full border border-emerald-800/20 px-5 py-3 text-xs font-bold text-emerald-900 transition hover:bg-emerald-50">
                {t('Join the partner network')}
              </Link>
            </div>
          </div>
          <div className="grid grid-cols-3 gap-2 sm:gap-3">
            {[
              [levels.length, 'Team levels'],
              [tiers.length, 'Franchise tiers'],
              [products.length, 'Available packs'],
            ].map(([value, label]) => (
              <div key={label} className="rounded-2xl border border-white bg-white/85 px-3 py-4 text-center shadow-sm sm:px-4 sm:py-5">
                <p className="text-2xl font-extrabold text-emerald-800 sm:text-3xl">{value}</p>
                <p className="mt-1 text-[10px] font-semibold leading-4 text-slate-500 sm:text-xs">{t(label)}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      <section id="categories" className="scroll-mt-24 border-b border-orange-100 bg-[#fffaf4]">
        <div className="mx-auto max-w-7xl px-4 py-12 sm:px-6 lg:px-8 lg:py-16">
          <div className="mb-6 flex flex-wrap items-end justify-between gap-3">
            <div>
              <p className="text-[10px] font-bold uppercase tracking-[0.2em] text-orange-600">{t('Explore collections')}</p>
              <h2 className="mt-2 text-2xl font-extrabold text-slate-900 sm:text-3xl">{t('Shop by category')}</h2>
            </div>
            <a href="#products" className="inline-flex items-center gap-1 text-xs font-bold text-emerald-800 hover:text-orange-600">
              {t('Browse packs')} <ArrowRight className="h-4 w-4" />
            </a>
          </div>
          <p className="mb-7 max-w-2xl text-sm leading-6 text-slate-600">
            {t('Explore the collections available across our network.')}
          </p>
          <div className="grid grid-cols-2 gap-3 md:grid-cols-4 md:gap-4">
            {CATEGORIES.map(({ title, image, icon: Icon }) => (
              <a
                key={title}
                href="#products"
                className="group relative isolate flex min-h-40 items-end overflow-hidden rounded-2xl border border-emerald-900/10 bg-emerald-900 p-4 shadow-sm sm:min-h-52 sm:p-5"
              >
                <img src={image} alt="" className="absolute inset-0 z-0 h-full w-full object-cover opacity-65 transition duration-500 group-hover:scale-105 group-hover:opacity-80" />
                <span className="absolute inset-0 z-10 bg-gradient-to-t from-[#041009]/95 via-[#041009]/20 to-transparent" />
                <span className="relative z-20 flex items-center gap-2 text-xs font-extrabold text-white sm:text-sm">
                  <Icon className="h-4 w-4 shrink-0 text-orange-300" /> {t(title)}
                </span>
              </a>
            ))}
          </div>
        </div>
      </section>

      <section id="products" className="scroll-mt-24 bg-white text-[#1d2b22]">
        <div className="mx-auto max-w-7xl px-4 py-12 sm:px-6 lg:px-8 lg:py-16">
          <div className="mb-7 flex flex-wrap items-end justify-between gap-4">
            <div>
              <p className="text-[10px] font-bold uppercase tracking-[0.2em] text-orange-600">{t('Our collection')}</p>
              <h2 className="mt-2 text-2xl font-extrabold sm:text-3xl">{t('Featured combo packs')}</h2>
              <p className="mt-2 max-w-xl text-sm leading-6 text-slate-600">{t('Prices and packs are managed by the network admin.')}</p>
            </div>
            <div className="flex items-center gap-2 rounded-full border border-slate-300 bg-white px-3 py-2 xl:hidden">
              <Search className="h-4 w-4 text-slate-500" />
              <input
                type="search"
                value={query}
                onChange={(event) => setQuery(event.target.value)}
                placeholder={t('Search packs by name')}
                aria-label={t('Search packs by name')}
                className="w-36 bg-transparent text-xs outline-none placeholder:text-slate-400"
              />
            </div>
          </div>

          {error && (
            <p role="status" className="mb-5 rounded-xl border border-amber-300 bg-amber-50 px-4 py-3 text-xs text-amber-900">
              {t('Unable to load current pack details. Showing demo packs.')}
            </p>
          )}

          {filteredProducts.length > 0 ? (
            <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
              {filteredProducts.map((product, index) => (
                <article key={product.id} className="overflow-hidden rounded-2xl border border-[#e5e0d1] bg-white shadow-sm transition hover:-translate-y-1 hover:shadow-lg">
                  <div className="relative flex h-48 items-center justify-center overflow-hidden bg-emerald-50 p-3 sm:h-56">
                    <img
                      src={PRODUCT_IMAGES[index % PRODUCT_IMAGES.length]}
                      alt=""
                      className="h-full w-full object-contain transition duration-500 hover:scale-[1.03]"
                    />
                    <span className="absolute left-3 top-3 rounded-full bg-emerald-900/90 px-3 py-1 text-[10px] font-bold uppercase tracking-wide text-white">
                      {t('Combo pack')}
                    </span>
                  </div>
                  <div className="p-4 sm:p-5">
                    <p className="text-[10px] font-bold uppercase tracking-[0.16em] text-emerald-700">{t('Partner collection')}</p>
                    <h3 className="mt-1.5 text-base font-extrabold">{t(product.name)}</h3>
                    <div className="mt-4 flex items-center justify-between gap-3">
                      <p className="text-xl font-extrabold text-emerald-800">{inr(product.price)}</p>
                      <Link to="/login" className="inline-flex items-center gap-1.5 rounded-full bg-orange-500 px-3.5 py-2.5 text-[10px] font-bold text-white transition hover:bg-orange-600 sm:text-xs">
                        {t('Partner login')} <ArrowRight className="h-3.5 w-3.5" />
                      </Link>
                    </div>
                  </div>
                </article>
              ))}
            </div>
          ) : (
            <div className="rounded-2xl border border-dashed border-slate-300 bg-white/70 px-5 py-12 text-center">
              <p className="font-bold">{t('No packs match your search')}</p>
              <p className="mt-1 text-sm text-slate-500">{t('Try another search to see more combo packs.')}</p>
            </div>
          )}
        </div>
      </section>

      <section className="border-b border-emerald-100 bg-[#f1f8f2]">
        <div className="mx-auto grid max-w-7xl gap-7 px-4 py-12 sm:px-6 md:grid-cols-2 md:items-center lg:px-8 lg:py-16">
          <div className="overflow-hidden rounded-3xl border border-emerald-100 bg-white p-3 shadow-sm">
            <img src="/home-slide-2.jpg" alt="" className="h-64 w-full rounded-2xl bg-emerald-50 object-contain sm:h-80" />
          </div>
          <div className="py-2">
            <p className="text-[10px] font-bold uppercase tracking-[0.2em] text-orange-600">{t('Product showcase')}</p>
            <h2 className="mt-3 text-2xl font-extrabold leading-tight text-slate-900 sm:text-3xl">{t('A closer look at our collection')}</h2>
            <p className="mt-4 text-sm leading-7 text-slate-600">
              {t('Browse the current packs and connect with a franchise partner for details.')}
            </p>
            <a href="#products" className="mt-6 inline-flex items-center gap-2 text-xs font-extrabold text-emerald-800 hover:text-orange-600">
              {t('See available packs')} <ArrowRight className="h-4 w-4" />
            </a>
          </div>
        </div>
      </section>

      <section className="bg-white">
        <div className="mx-auto max-w-7xl px-4 py-12 sm:px-6 lg:px-8 lg:py-16">
          <div className="mx-auto max-w-2xl text-center">
            <p className="text-[10px] font-bold uppercase tracking-[0.2em] text-orange-600">{t('Built for partners')}</p>
            <h2 className="mt-2 text-2xl font-extrabold text-slate-900 sm:text-3xl">{t('Why choose our network')}</h2>
            <p className="mt-3 text-sm leading-6 text-slate-600">{t('Simple product discovery, transparent commissions, and a clear process for every approved sale.')}</p>
          </div>
          <div className="mt-8 grid gap-4 md:grid-cols-3">
            {FEATURES.map(({ icon: Icon, title, description }) => (
              <article key={title} className="rounded-2xl border border-emerald-100 bg-[#f1f8f2] p-5 shadow-sm sm:p-6">
                <span className="flex h-11 w-11 items-center justify-center rounded-xl bg-orange-100 text-orange-700">
                  <Icon className="h-5 w-5" />
                </span>
                <h3 className="mt-4 text-sm font-extrabold text-slate-900">{t(title)}</h3>
                <p className="mt-2 text-xs leading-6 text-slate-600">{t(description)}</p>
              </article>
            ))}
          </div>
        </div>
      </section>

      <section id="partners" className="scroll-mt-24 border-y border-orange-100 bg-[#fff7ed]">
        <div className="mx-auto max-w-7xl px-4 py-12 sm:px-6 lg:px-8 lg:py-16">
          <div className="mb-7 max-w-2xl">
            <p className="text-[10px] font-bold uppercase tracking-[0.2em] text-orange-600">{t('Partner program')}</p>
            <h2 className="mt-2 text-2xl font-extrabold text-slate-900 sm:text-3xl">{t('Grow with a transparent partner program')}</h2>
            <p className="mt-3 text-sm leading-6 text-slate-600">{t('Choose a franchise tier that fits your area and start serving customers.')}</p>
          </div>
          <div className="grid gap-4 md:grid-cols-3">
            {tiers.map((tier) => (
              <article key={tier.type} className="rounded-2xl border border-orange-200 bg-white p-5 shadow-sm">
                <p className="text-xs font-bold text-slate-600">{t(tier.label)}</p>
                <p className="mt-3 text-4xl font-extrabold text-orange-600">{tier.percent}%</p>
                <p className="mt-1 text-xs text-slate-500">{t('commission on every sale')}</p>
                <div className="mt-5 flex items-center justify-between border-t border-slate-100 pt-4 text-xs">
                  <span className="text-slate-500">{t('Starting stock')}</span>
                  <span className="font-bold text-slate-900">{tier.stock} {t('packs')}</span>
                </div>
              </article>
            ))}
          </div>
          <Link to="/register" className="mt-7 inline-flex items-center gap-2 rounded-full bg-orange-500 px-5 py-3 text-xs font-extrabold text-white shadow-lg shadow-orange-500/20 transition hover:bg-orange-600">
            {t('Join the partner network')} <ArrowRight className="h-4 w-4" />
          </Link>
        </div>
      </section>

      <section id="how-it-works" className="scroll-mt-24 bg-white text-[#1d2b22]">
        <div className="mx-auto max-w-7xl px-4 py-12 sm:px-6 lg:px-8 lg:py-16">
          <div className="mb-8 max-w-2xl">
            <p className="text-[10px] font-bold uppercase tracking-[0.2em] text-orange-600">{t('Partner process')}</p>
            <h2 className="mt-2 text-2xl font-extrabold sm:text-3xl">{t('How the sale works')}</h2>
          </div>
          <ol className="grid gap-4 md:grid-cols-3">
            {SALE_STEPS.map(([description, title], index) => (
              <li key={title} className="rounded-2xl border border-emerald-100 bg-[#f1f8f2] p-5 shadow-sm sm:p-6">
                <span className="flex h-10 w-10 items-center justify-center rounded-full bg-orange-500 text-sm font-extrabold text-white">{index + 1}</span>
                <h3 className="mt-4 font-extrabold">{t(title)}</h3>
                <p className="mt-2 text-sm leading-6 text-slate-600">{t(description)}</p>
              </li>
            ))}
          </ol>
        </div>
      </section>

      <section className="bg-gradient-to-r from-orange-600 via-orange-500 to-amber-500">
        <div className="mx-auto flex max-w-7xl flex-wrap items-center justify-between gap-6 px-4 py-10 sm:px-6 lg:px-8 lg:py-12">
          <div className="max-w-2xl">
            <p className="text-[10px] font-bold uppercase tracking-[0.2em] text-orange-100">{t('Build your team')}</p>
            <h2 className="mt-2 text-2xl font-extrabold text-white sm:text-3xl">{t('Join a growing partner network')}</h2>
            <p className="mt-2 text-sm leading-6 text-white/85">{t('Create your ID and explore the partner dashboard.')}</p>
          </div>
          <div className="flex gap-3">
            <Link to="/register" className="rounded-full bg-white px-5 py-3 text-xs font-extrabold text-orange-700 transition hover:bg-orange-50">
              {t('Create your ID')}
            </Link>
            <Link to="/login" className="rounded-full border border-white/50 px-5 py-3 text-xs font-bold text-white transition hover:bg-white/10">
              {t('Login')}
            </Link>
          </div>
        </div>
      </section>

      <footer className="border-t border-emerald-950 bg-[#173b2a]">
        <div className="mx-auto grid max-w-7xl gap-8 px-4 py-9 sm:px-6 md:grid-cols-[1.2fr_1fr_1fr] lg:px-8">
          <div>
            <p className="font-extrabold text-white">{t('Franchise Connect')}</p>
            <p className="mt-2 max-w-sm text-xs leading-6 text-emerald-50/75">
              {t('A clear product catalogue and a partner-first model.')}
            </p>
          </div>
          <div>
            <p className="text-xs font-extrabold uppercase tracking-wide text-orange-300">{t('Quick links')}</p>
            <div className="mt-3 flex flex-col items-start gap-2 text-xs text-emerald-50/75">
              <a href="#products" className="hover:text-orange-200">{t('Products')}</a>
              <a href="#partners" className="hover:text-orange-200">{t('Partner program')}</a>
              <a href="#how-it-works" className="hover:text-orange-200">{t('How it works')}</a>
            </div>
          </div>
          <div>
            <p className="text-xs font-extrabold uppercase tracking-wide text-orange-300">{t('Your account')}</p>
            <div className="mt-3 flex flex-col items-start gap-2 text-xs text-emerald-50/75">
              <Link to="/login" className="hover:text-orange-200">{t('Login')}</Link>
              <Link to="/register" className="hover:text-orange-200">{t('Create your ID')}</Link>
            </div>
          </div>
        </div>
        <div className="border-t border-white/10">
          <p className="mx-auto max-w-7xl px-4 py-4 text-[10px] text-emerald-50/60 sm:px-6 lg:px-8">
            {t('Franchise Connect')} · {new Date().getFullYear()} · {t('All rights reserved.')}
          </p>
        </div>
      </footer>
    </div>
  );
}
