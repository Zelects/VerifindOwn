import { useEffect, useRef, useState } from "react";
import { useSearchContext } from "../../../../Contexts/useSearchContext";

const retailers = [
  { id: "walmart",         label: "Walmart"        },
  { id: "ebay",            label: "eBay"            },
  { id: "amazon",          label: "Amazon"          },
  { id: "google-shopping", label: "Google Shopping" },
];

export default function RetailerDropdown() {
  const [searchOptionsOpen, setSearchOptionsOpen] = useState(false);
  const [selectedRetailer, setSelectedRetailer] = useState("");
  const dropdownRef = useRef<HTMLDivElement>(null);
  const { openPage } = useSearchContext();

  useEffect(() => {
    window.scrollTo({ top: 0, behavior: "auto" });
    const handleClickOutside = (event: MouseEvent) => {
      if (dropdownRef.current && !dropdownRef.current.contains(event.target as Node)) {
        setSearchOptionsOpen(false);
      }
    };
    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, [openPage]);

  return (
    <div className="relative" ref={dropdownRef}>
      <button
        type="button"
        className="flex items-center gap-2 px-5 py-2.5 rounded-xl text-sm font-semibold text-white transition hover:opacity-90 shadow-md"
        style={{ background: "linear-gradient(90deg,#00AAFF,#6B30FF)" }}
        onClick={() => setSearchOptionsOpen(!searchOptionsOpen)}
      >
        <span className="whitespace-nowrap">{selectedRetailer || "Select Retailers"}</span>
        <svg
          className={`w-3.5 h-3.5 flex-shrink-0 transition-transform duration-200 ${searchOptionsOpen ? "rotate-180" : ""}`}
          fill="none"
          viewBox="0 0 24 24"
          stroke="currentColor"
          strokeWidth={2.5}
        >
          <path strokeLinecap="round" strokeLinejoin="round" d="M19 9l-7 7-7-7" />
        </svg>
      </button>

      <div
        className={`absolute top-full left-0 mt-2 rounded-xl border shadow-lg flex flex-col overflow-hidden transition-all duration-200 ${
          searchOptionsOpen ? "opacity-100 scale-100" : "opacity-0 scale-95 pointer-events-none"
        }`}
        style={{
          background: "rgba(255,255,255,0.92)",
          backdropFilter: "blur(16px)",
          borderColor: "rgba(0,0,0,0.08)",
          minWidth: "160px",
          zIndex: 50,
        }}
      >
        <button
          key="all"
          onClick={() => { setSearchOptionsOpen(false); setSelectedRetailer(""); }}
          className="py-2.5 px-4 text-sm text-left text-gray-700 hover:bg-blue-50 hover:text-blue-600 transition cursor-pointer"
        >
          All Retailers
        </button>
        {retailers.map((retailer) => (
          <button
            key={retailer.id}
            onClick={() => { setSearchOptionsOpen(false); setSelectedRetailer(retailer.label); }}
            className="py-2.5 px-4 text-sm text-left text-gray-700 hover:bg-blue-50 hover:text-blue-600 transition cursor-pointer"
          >
            {retailer.label}
          </button>
        ))}
      </div>
    </div>
  );
}
