import { useEffect, useState } from "react";
import { useSearchContext } from "../../Contexts/useSearchContext";
import DisplayProducts from "./search-components/DisplayProducts";
import SearchHeading from "./search-components/SearchHeading";
import SearchSuggestions from "./search-components/SearchSuggestions";
import SearchActions from "./search-components/SearchActions";
import ApplyGradientOrbs from "./search-components/ApplyGradientOrbs";

type SerpResult = { this_month_usage: number; plan_searches_left: number };

const itemsPerPage = 10;
const GRAD = "linear-gradient(135deg,#00AAFF,#6B30FF)";

export const PROMO_TIERS = [
  { name: "Basic",    price: 2.99,  period: "wk", desc: "Top of category",          highlight: false },
  { name: "Featured", price: 7.99,  period: "wk", desc: "Homepage spotlight",        highlight: true  },
  { name: "Premium",  price: 14.99, period: "wk", desc: "Search + category + email", highlight: false },
];

const SEARCH_PROMOS = [
  {
    id: "sp1",
    title: "Apple MacBook Pro 16-inch M4 Max – 128 GB – Space Black",
    price: 3499.00,
    category: "Electronics",
    condition: "New",
    seller: "Noah",
    tier: "Featured",
    image: "/img9.jpeg",
    desc: "M4 Max chip, 128 GB unified memory, 2 TB SSD. Sealed retail box.",
  },
  {
    id: "sp2",
    title: "Nike Air Jordan 1 Retro High OG – Chicago – Size 10",
    price: 389.00,
    category: "Sports",
    condition: "New",
    seller: "Axel",
    tier: "Premium",
    image: "/img31.jpeg",
    desc: "DS Chicago colourway. Original box, receipt. Never worn.",
  },
];

const fmt = (p: number) =>
  "$" + Number(p).toLocaleString("en-US", { minimumFractionDigits: 2, maximumFractionDigits: 2 });

const PROMO_EPOCH = Date.now();
const PROMO_START = 1000 * 3600;

function useCountdown() {
  const elapsed = Math.floor((Date.now() - PROMO_EPOCH) / 1000);
  const [secs, setSecs] = useState(Math.max(0, PROMO_START - elapsed));
  useEffect(() => {
    const id = setInterval(() => setSecs(s => Math.max(0, s - 1)), 1000);
    return () => clearInterval(id);
  }, []);
  const h = Math.floor(secs / 3600);
  const m = Math.floor((secs % 3600) / 60);
  const s = secs % 60;
  const pad = (n: number) => String(n).padStart(2, "0");
  return `${h}h ${pad(m)}m ${pad(s)}s`;
}

function AdBanner() {
  return (
    <div className="flex flex-col select-none" style={{ width: 160, flexShrink: 0 }}>
      <a
        href="mailto:verifind@gmail.com?subject=Advertising%20on%20Verifind&body=Hi%2C%20I%27d%20like%20to%20advertise%20on%20Verifind.%20Here%27s%20what%20I%27d%20like%20to%20promote%3A"
        className="w-full rounded-2xl flex flex-col items-center justify-center gap-3 p-5 hover:opacity-90 transition-opacity"
        style={{
          height: 560,
          background: "rgba(255,255,255,0.5)",
          backdropFilter: "blur(12px)",
          border: "1.5px dashed rgba(107,48,255,0.25)",
          textDecoration: "none",
          cursor: "pointer",
        }}
      >
        <div className="w-12 h-12 rounded-2xl flex items-center justify-center" style={{ background: "rgba(107,48,255,0.10)" }}>
          <svg className="w-6 h-6" style={{ color: "rgba(107,48,255,0.5)" }} fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.6}>
            <path strokeLinecap="round" strokeLinejoin="round" d="M9 19v-6a2 2 0 00-2-2H5a2 2 0 00-2 2v6a2 2 0 002 2h2a2 2 0 002-2zm0 0V9a2 2 0 012-2h2a2 2 0 012 2v10m-6 0a2 2 0 002 2h2a2 2 0 002-2m0 0V5a2 2 0 012-2h2a2 2 0 012 2v14a2 2 0 01-2 2h-2a2 2 0 01-2-2z" />
          </svg>
        </div>
        <p className="text-[10px] font-black uppercase tracking-widest text-center" style={{ color: "rgba(107,48,255,0.45)" }}>Advertise Here</p>
        <p className="text-[9px] text-gray-400 text-center leading-relaxed font-medium px-1">Reach thousands of verified shoppers daily</p>
        <div className="w-full flex flex-col gap-1.5 px-1">
          {["Brand awareness", "Product launches", "Seasonal deals"].map(t => (
            <div key={t} className="flex items-center gap-1.5 px-2 py-1.5 rounded-lg" style={{ background: "rgba(107,48,255,0.05)", border: "1px solid rgba(107,48,255,0.1)" }}>
              <div className="w-1 h-1 rounded-full flex-shrink-0" style={{ background: "rgba(107,48,255,0.4)" }} />
              <span className="text-[8px] text-gray-500 font-medium">{t}</span>
            </div>
          ))}
        </div>
        <span className="mt-2 px-4 py-2 rounded-xl text-[10px] font-bold text-white hover:opacity-90 transition text-center" style={{ background: GRAD }}>
          Get in Touch
        </span>
        <p className="text-[8px] text-gray-400 text-center px-2">Email us at verifind@gmail.com</p>
      </a>
    </div>
  );
}

function SearchPromoCard({ item }: { item: typeof SEARCH_PROMOS[0] }) {
  const countdown = useCountdown();
  return (
    <div
      className="flex flex-col rounded-2xl overflow-hidden transition-all duration-200 hover:-translate-y-0.5 cursor-pointer relative"
      style={{ background: "rgba(255,255,255,0.88)", border: "1.5px solid rgba(245,158,11,0.35)", boxShadow: "0 4px 16px rgba(245,158,11,0.10)" }}
      onClick={() => { window.location.href = "/marketplace"; }}
    >
      <div className="flex items-center justify-between px-2.5 py-1" style={{ background: "linear-gradient(90deg,rgba(245,158,11,0.90),rgba(234,88,12,0.84))" }}>
        <div className="flex items-center gap-1">
          <svg className="w-2.5 h-2.5 text-white" fill="currentColor" viewBox="0 0 20 20">
            <path d="M9.049 2.927c.3-.921 1.603-.921 1.902 0l1.07 3.292a1 1 0 00.95.69h3.462c.969 0 1.371 1.24.588 1.81l-2.8 2.034a1 1 0 00-.364 1.118l1.07 3.292c.3.921-.755 1.688-1.54 1.118l-2.8-2.034a1 1 0 00-1.175 0l-2.8 2.034c-.784.57-1.838-.197-1.539-1.118l1.07-3.292a1 1 0 00-.364-1.118L2.98 8.72c-.783-.57-.38-1.81.588-1.81h3.461a1 1 0 00.951-.69l1.07-3.292z" />
          </svg>
          <span className="text-[8px] font-black text-white uppercase tracking-wider">{item.tier}</span>
        </div>
        <span className="text-[8px] font-bold text-white/85 font-mono">{countdown}</span>
      </div>
      <div className="w-full overflow-hidden" style={{ height: 110 }}>
        <img
          src={item.image}
          alt={item.title}
          className="w-full h-full"
          style={{ objectFit: "cover", objectPosition: "center" }}
          onError={(e) => { (e.target as HTMLImageElement).style.display = "none"; }}
        />
      </div>
      <div className="p-3 flex flex-col gap-1.5 flex-1">
        <div className="flex items-center gap-1 flex-wrap">
          <span className="px-1.5 py-0.5 rounded text-[8px] font-bold" style={{ background: "rgba(16,185,129,0.1)", color: "rgb(5,150,105)" }}>{item.condition}</span>
          <span className="px-1.5 py-0.5 rounded text-[8px] font-medium bg-gray-100 text-gray-500">{item.category}</span>
        </div>
        <p className="text-xs font-semibold text-gray-800 leading-snug line-clamp-2">{item.title}</p>
        <p className="text-xs font-extrabold mt-auto" style={{ background: GRAD, WebkitBackgroundClip: "text", WebkitTextFillColor: "transparent", backgroundClip: "text" }}>{fmt(item.price)}</p>
        <div className="flex items-center justify-between mt-1">
          <div className="flex items-center gap-1">
            <div className="w-3.5 h-3.5 rounded-full flex items-center justify-center text-[7px] font-bold text-white" style={{ background: GRAD }}>{item.seller[0]}</div>
            <span className="text-[9px] text-gray-500">{item.seller}</span>
          </div>
          <button
            onClick={e => { e.stopPropagation(); window.location.href = "/marketplace"; }}
            className="px-2.5 py-1 rounded-lg text-[10px] font-bold text-white hover:opacity-90 transition"
            style={{ background: GRAD, border: "none" }}
          >
            View
          </button>
        </div>
      </div>
    </div>
  );
}

function Search() {
  const { products, openPage, setOpenPage } = useSearchContext();
  const [visible, setVisible] = useState(false);

  const startIndex      = openPage * itemsPerPage;
  const currentProducts = products.slice(startIndex, startIndex + itemsPerPage);
  const totalPages      = Math.ceil(products.length / itemsPerPage);
  const hasResults      = products.length > 0;

  useEffect(() => { setTimeout(() => setVisible(true), 50); }, []);

  return (
    <section className="min-h-screen overflow-x-hidden" style={{ background: "#f0f4ff" }}>
      <ApplyGradientOrbs />
      <div className="relative z-10 w-full px-4 sm:px-6 md:px-8 pt-20 pb-16">
        <div className="flex gap-5 items-start justify-center max-w-5xl mx-auto">
          <div className="hidden lg:block sticky top-20">
            <AdBanner />
          </div>
          <div className="flex-1 min-w-0 max-w-xl">
            <div className="flex flex-col items-center w-full mb-5">
              <SearchHeading visible={visible} />
              <SearchActions visible={visible} />
            </div>
            <SearchSuggestions visible={visible} />
            {!hasResults && (
              <div className="mt-5" style={{ opacity: visible ? 1 : 0, transition: "opacity 0.5s ease 0.3s" }}>
                <div className="flex items-center gap-2 mb-3">
                  <svg className="w-3 h-3" style={{ color: "rgb(245,158,11)" }} fill="currentColor" viewBox="0 0 20 20">
                    <path d="M9.049 2.927c.3-.921 1.603-.921 1.902 0l1.07 3.292a1 1 0 00.95.69h3.462c.969 0 1.371 1.24.588 1.81l-2.8 2.034a1 1 0 00-.364 1.118l1.07 3.292c.3.921-.755 1.688-1.54 1.118l-2.8-2.034a1 1 0 00-1.175 0l-2.8 2.034c-.784.57-1.838-.197-1.539-1.118l1.07-3.292a1 1 0 00-.364-1.118L2.98 8.72c-.783-.57-.38-1.81.588-1.81h3.461a1 1 0 00.951-.69l1.07-3.292z" />
                  </svg>
                  <p className="text-[10px] font-bold uppercase tracking-widest text-gray-400">Promoted listings</p>
                </div>
                <div className="grid grid-cols-2 gap-3">
                  {SEARCH_PROMOS.map(item => (
                    <SearchPromoCard key={item.id} item={item} />
                  ))}
                </div>
              </div>
            )}
            {!hasResults && (
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 mt-4">
                <a href="" target="_blank" rel="noopener noreferrer" className="group flex items-center gap-3 px-4 py-3.5 rounded-2xl transition-all hover:-translate-y-0.5" style={{ background: "rgba(255,255,255,0.6)", border: "1px solid rgba(88,101,242,0.18)", textDecoration: "none" }}>
                  <div className="w-9 h-9 rounded-xl flex items-center justify-center flex-shrink-0" style={{ background: "rgba(88,101,242,0.10)" }}>
                    <svg className="w-4 h-4" viewBox="0 0 24 24" fill="none"><path d="M20.317 4.37a19.791 19.791 0 00-4.885-1.515.074.074 0 00-.079.037c-.21.375-.444.864-.608 1.25a18.27 18.27 0 00-5.487 0 12.64 12.64 0 00-.617-1.25.077.077 0 00-.079-.037A19.736 19.736 0 003.677 4.37a.07.07 0 00-.032.027C.533 9.046-.32 13.58.099 18.057a.082.082 0 00.031.057 19.9 19.9 0 005.993 3.03.078.078 0 00.084-.028c.462-.63.874-1.295 1.226-1.994a.076.076 0 00-.041-.106 13.107 13.107 0 01-1.872-.892.077.077 0 01-.008-.128 10.2 10.2 0 00.372-.292.074.074 0 01.077-.01c3.928 1.793 8.18 1.793 12.062 0a.074.074 0 01.078.01c.12.098.246.198.373.292a.077.077 0 01-.006.127 12.299 12.299 0 01-1.873.892.077.077 0 00-.041.107c.36.698.772 1.362 1.225 1.993a.076.076 0 00.084.028 19.839 19.839 0 006.002-3.03.077.077 0 00.032-.054c.5-5.177-.838-9.674-3.549-13.66a.061.061 0 00-.031-.03z" fill="#5865F2"/></svg>
                  </div>
                  <div>
                    <p className="text-xs font-bold text-gray-700 group-hover:text-indigo-600 transition-colors">Join our Discord</p>
                    <p className="text-[10px] text-gray-400">Deals, support and community</p>
                  </div>
                </a>
                <a href="" target="_blank" rel="noopener noreferrer" className="group flex items-center gap-3 px-4 py-3.5 rounded-2xl transition-all hover:-translate-y-0.5" style={{ background: "rgba(255,255,255,0.6)", border: "1px solid rgba(225,48,108,0.15)", textDecoration: "none" }}>
                  <div className="w-9 h-9 rounded-xl flex items-center justify-center flex-shrink-0" style={{ background: "rgba(225,48,108,0.08)" }}>
                    <svg className="w-4 h-4" viewBox="0 0 24 24" fill="none"><defs><linearGradient id="s-ig" x1="2" y1="22" x2="22" y2="2" gradientUnits="userSpaceOnUse"><stop stopColor="#F58529"/><stop offset="0.5" stopColor="#E1306C"/><stop offset="1" stopColor="#833AB4"/></linearGradient></defs><rect x="2" y="2" width="20" height="20" rx="5" stroke="url(#s-ig)" strokeWidth="2"/><circle cx="12" cy="12" r="4" stroke="url(#s-ig)" strokeWidth="2"/><circle cx="17.5" cy="6.5" r="1" fill="#E1306C"/></svg>
                  </div>
                  <div>
                    <p className="text-xs font-bold text-gray-700 group-hover:text-pink-600 transition-colors">Follow on Instagram</p>
                    <p className="text-[10px] text-gray-400">Latest drops and marketplace news</p>
                  </div>
                </a>
              </div>
            )}
            {hasResults && (
              <>
                <div className="mb-4">
                  <div className="flex items-center gap-2 mb-2">
                    <svg className="w-3 h-3" style={{ color: "rgb(245,158,11)" }} fill="currentColor" viewBox="0 0 20 20"><path d="M9.049 2.927c.3-.921 1.603-.921 1.902 0l1.07 3.292a1 1 0 00.95.69h3.462c.969 0 1.371 1.24.588 1.81l-2.8 2.034a1 1 0 00-.364 1.118l1.07 3.292c.3.921-.755 1.688-1.54 1.118l-2.8-2.034a1 1 0 00-1.175 0l-2.8 2.034c-.784.57-1.838-.197-1.539-1.118l1.07-3.292a1 1 0 00-.364-1.118L2.98 8.72c-.783-.57-.38-1.81.588-1.81h3.461a1 1 0 00.951-.69l1.07-3.292z" /></svg>
                    <p className="text-[10px] font-bold uppercase tracking-widest text-gray-400">Promoted</p>
                  </div>
                  <div className="flex flex-col gap-2.5">
                    {SEARCH_PROMOS.map(item => <SearchPromoCard key={item.id} item={item} />)}
                  </div>
                </div>
                <DisplayProducts key={openPage} currentProducts={currentProducts} />
                {products.length > itemsPerPage && (
                  <div className="flex flex-wrap justify-center gap-2 mt-8">
                    {Array.from({ length: totalPages }).map((_, index) => (
                      <button key={index} onClick={() => setOpenPage(index)} className="w-9 h-9 rounded-xl text-sm font-semibold transition cursor-pointer" style={openPage === index ? { background: GRAD, color: "#fff", border: "1px solid transparent" } : { background: "rgba(255,255,255,0.65)", border: "1px solid rgba(255,255,255,0.85)", color: "#6B7280" }}>
                        {index + 1}
                      </button>
                    ))}
                  </div>
                )}
              </>
            )}
          </div>
          <div className="hidden lg:block sticky top-20">
            <AdBanner />
          </div>
        </div>
      </div>
    </section>
  );
}

export default Search;
