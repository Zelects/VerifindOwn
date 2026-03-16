import { SearchIcon, ShieldCheck, ChevronDown, ChevronUp } from "lucide-react";
import { useState } from "react";
import { useSearchContext } from "../../../Contexts/useSearchContext";

interface SearchSuggestionsProps {
  visible: boolean;
}

const searches = ["AirPods", "Gaming Laptops", "Nike", "Nike Running Shoes"];

export default function SearchSuggestions({ visible }: SearchSuggestionsProps) {
  const { products, setKeyword } = useSearchContext();
  const [open, setOpen] = useState(false);

  if (products.length > 0) return null;

  return (
    <div
      className="mt-4 w-full"
      style={{
        opacity: visible ? 1 : 0,
        transform: visible ? "translateY(0)" : "translateY(10px)",
        transition: "opacity 0.5s ease 0.2s, transform 0.5s ease 0.2s",
      }}
    >
      <div
        className="rounded-2xl overflow-hidden"
        style={{
          background: "rgba(255,255,255,0.65)",
          backdropFilter: "blur(16px)",
          border: "1px solid rgba(255,255,255,0.85)",
          boxShadow: "0 4px 20px rgba(0,0,0,0.06)",
        }}
      >
        <button
          onClick={() => setOpen(o => !o)}
          className="w-full flex items-center justify-between px-4 py-3 transition-all"
          style={{ background: "transparent", border: "none", cursor: "pointer" }}
        >
          <div className="flex items-center gap-2">
            <ShieldCheck className="w-4 h-4 text-green-500 flex-shrink-0" />
            <span className="text-sm font-semibold text-gray-800">Verified Product Data</span>
            <span className="text-xs text-gray-400 hidden sm:inline">— Real-time Verifind lookup</span>
          </div>
          {open
            ? <ChevronUp className="w-4 h-4 text-gray-400 flex-shrink-0" />
            : <ChevronDown className="w-4 h-4 text-gray-400 flex-shrink-0" />
          }
        </button>

        {open && (
          <div
            className="px-4 pb-4 flex flex-col gap-3"
            style={{ borderTop: "1px solid rgba(0,0,0,0.06)" }}
          >
            <p className="text-xs text-gray-400 pt-3">
              Search for any product — we pull live prices, ratings and seller data.
            </p>
            <div className="grid grid-cols-2 gap-2">
              {searches.map((item, index) => (
                <button
                  key={item}
                  className="flex items-center gap-2 px-3 py-2 rounded-xl text-sm transition-all duration-150"
                  style={{
                    background: "rgba(255,255,255,0.7)",
                    border: "1px solid rgba(0,0,0,0.07)",
                    cursor: "pointer",
                  }}
                  onMouseEnter={e => {
                    (e.currentTarget as HTMLButtonElement).style.background = "rgba(0,170,255,0.08)";
                    (e.currentTarget as HTMLButtonElement).style.borderColor = "rgba(0,170,255,0.25)";
                  }}
                  onMouseLeave={e => {
                    (e.currentTarget as HTMLButtonElement).style.background = "rgba(255,255,255,0.7)";
                    (e.currentTarget as HTMLButtonElement).style.borderColor = "rgba(0,0,0,0.07)";
                  }}
                  onClick={() => { setKeyword(item); setOpen(false); }}
                >
                  <SearchIcon className="w-3.5 h-3.5 text-gray-400 flex-shrink-0" />
                  <span className={index === 0 ? "text-blue-500 font-medium" : "text-gray-600"}>
                    {item}
                  </span>
                </button>
              ))}
            </div>
            <div
              className="flex items-center gap-2 px-3 py-2 rounded-xl"
              style={{ background: "rgba(16,185,129,0.06)", border: "1px solid rgba(16,185,129,0.15)" }}
            >
              <ShieldCheck className="w-4 h-4 text-green-500 flex-shrink-0" />
              <p className="text-xs text-gray-500">
                Prices verified across Amazon, eBay, Walmart and Google Shopping.
              </p>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
