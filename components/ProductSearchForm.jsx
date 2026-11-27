"use client";

import { Search, X } from "lucide-react";
import { useRouter } from "next/router";
import { useEffect, useState } from "react";
import { useSelector } from "react-redux";

const ProductSearch = ({ onSearchComplete, className = "" }) => {
  const language = useSelector((state) => state.language.language);
  const router = useRouter();
  const [search, setSearch] = useState("");

  const isBangla = language === "bn";
  const placeholderText = isBangla
    ? "থানাকা, সাবান বা স্কিনকেয়ার খুঁজুন..."
    : "Search Thanaka, herbal soap, pearl cream...";
  const ariaLabel = isBangla ? "অনুসন্ধান করুন" : "Search products";

  useEffect(() => {
    if (router.isReady) {
      setSearch(
        typeof router.query.search === "string" ? router.query.search : ""
      );
    }
  }, [router.isReady, router.query.search]);

  const handleSubmit = (event) => {
    event.preventDefault();
    const query = search.trim();
    if (onSearchComplete) onSearchComplete();
    router.push({
      pathname: "/products",
      query: query ? { search: query } : {},
    });
  };

  return (
    <div className={`w-full ${className}`}>
      <form
        onSubmit={handleSubmit}
        className="group relative flex w-full items-center rounded-full border border-[#dfd7c5] bg-[#f8f5ee] p-1 shadow-[inset_0_1px_2px_rgba(24,52,30,0.04),0_2px_10px_rgba(24,52,30,0.04)] transition-all duration-300 hover:border-[#c8bfa9] focus-within:border-[#24452c]/60 focus-within:bg-white focus-within:shadow-[0_6px_20px_rgba(30,63,37,0.1)] focus-within:ring-4 focus-within:ring-[#24452c]/10"
      >
        {/* ============ Leading Subtle Search Icon ============ */}
        <span className="pointer-events-none flex items-center pl-3 text-[#7a8675] transition-colors group-focus-within:text-[#1e3f25]">
          <Search className="h-4 w-4" strokeWidth={2} />
        </span>

        {/* ============ Search Input ============ */}
        <input
          type="search"
          value={search}
          onChange={(event) => setSearch(event.target.value)}
          placeholder={placeholderText}
          className="search-input min-w-0 flex-1 bg-transparent py-1.5 pl-2.5 pr-2 text-xs font-medium text-[#18311d] placeholder:font-normal placeholder:text-[#848f80] focus:outline-none sm:py-2 sm:text-[13.5px]"
        />

        {/* ============ Clear Button (when text present) ============ */}
        {search && (
          <button
            type="button"
            onClick={() => setSearch("")}
            aria-label={isBangla ? "মুছুন" : "Clear search"}
            className="mr-1 flex h-6 w-6 shrink-0 cursor-pointer items-center justify-center rounded-full text-[#7c8577] transition hover:bg-[#ece6d8] hover:text-[#18311d]"
          >
            <X className="h-3.5 w-3.5" />
          </button>
        )}

        {/* ============ Premium Botanical Submit Pill Button ============ */}
        <button
          type="submit"
          className="inline-flex h-8 shrink-0 cursor-pointer items-center justify-center gap-1.5 rounded-full bg-gradient-to-r from-[#1c3e24] to-[#2d5b37] px-3.5 text-xs font-semibold tracking-wide text-white shadow-[0_4px_12px_rgba(28,62,36,0.24)] transition-all duration-200 hover:from-[#142e1a] hover:to-[#204528] hover:shadow-[0_6px_16px_rgba(28,62,36,0.32)] active:scale-[0.97] sm:h-9 sm:px-4.5"
          aria-label={ariaLabel}
          title={ariaLabel}
        >
          <Search className="h-3.5 w-3.5 text-[#efc477]" strokeWidth={2.3} />
          <span className="hidden sm:inline">
            {isBangla ? "খুঁজুন" : "Search"}
          </span>
        </button>
      </form>
    </div>
  );
};

export default ProductSearch;
