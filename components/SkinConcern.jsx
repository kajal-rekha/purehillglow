"use client";

import { motion } from "framer-motion";
import {
  ArrowRight,
  Droplets,
  Flame,
  Flower2,
  Leaf,
  ShieldCheck,
  SunMedium,
} from "lucide-react";
import Link from "next/link";
import { useEffect, useState } from "react";
import { useSelector } from "react-redux";
import {
  LUXURY_EASE,
  ScrollReveal,
  StaggerContainer,
  StaggerItem,
  VIEWPORT_ONCE,
} from "@/components/shared/MotionPrimitives";

const CONCERNS = [
  {
    key: "acne-oil",
    href: "/products?search=acne",
    icon: ShieldCheck,
    accent: "from-[#e8f3e4] to-[#d6ead0] text-[#1e4326]",
    keywords: ["acne", "oil", "pimple", "wash", "foam", "lime", "ব্রণ", "তৈলাক্ত"],
    fallbackCount: 6,
    badge: { en: "Oil Control", bn: "অয়েল কন্ট্রোল" },
    title: { en: "Acne & Oily Skin", bn: "ব্রণ ও তৈলাক্ত ত্বক" },
    desc: {
      en: "Pure Thanaka, lime & herbal face washes to clear pores and calm breakouts.",
      bn: "খাঁটি থানাকা, লাইম ও হারবাল ফেস ওয়াশ যা অতিরিক্ত তেল ও ব্রণ নিয়ন্ত্রণ করে।",
    },
  },
  {
    key: "brightening",
    href: "/products?search=whitening",
    icon: Flower2,
    accent: "from-[#fdf4dc] to-[#f4e4bd] text-[#8a5d14]",
    keywords: ["whitening", "bright", "pearl", "glow", "papaya", "spot", "উজ্জ্বল", "দাগ"],
    fallbackCount: 9,
    badge: { en: "Spot Care", bn: "দাগ দূর" },
    title: { en: "Dark Spots & Glow", bn: "কালো দাগ ও উজ্জ্বলতা" },
    desc: {
      en: "Pearl creams, papaya soap & Shinmataung Thanaka for an even, radiant tone.",
      bn: "পার্ল ক্রিম, পেঁপে সাবান ও শিনমাতাউং থানাকা ত্বকের কালো দাগ ও মেস্তা হালকা করে।",
    },
  },
  {
    key: "hydration",
    href: "/products?search=aloe",
    icon: Droplets,
    accent: "from-[#e5f2f5] to-[#d2e7ec] text-[#1c5261]",
    keywords: ["aloe", "moistur", "hydrat", "lotion", "collagen", "milk", "toner", "শুষ্ক"],
    fallbackCount: 8,
    badge: { en: "Deep Moisture", bn: "গভীর আর্দ্রতা" },
    title: { en: "Hydration & Dry Skin", bn: "শুষ্ক ত্বকের যত্ন" },
    desc: {
      en: "Aloe Vera pudding creams, Collagen toner & soothing lotions for soft skin.",
      bn: "অ্যালোভেরা পুডিং ক্রিম, কোলাজেন টোনার ও ময়েশ্চারাইজিং লোশন ত্বক কোমল রাখে।",
    },
  },
  {
    key: "sun-cooling",
    href: "/products?search=thanakha",
    icon: SunMedium,
    accent: "from-[#f7efe0] to-[#ebd9ba] text-[#7a4f16]",
    keywords: ["thanaka", "thanakha", "spf", "sun", "cooling", "shinmataung", "থানাকা"],
    fallbackCount: 10,
    badge: { en: "Natural SPF", bn: "প্রাকৃতিক সুরক্ষা" },
    title: { en: "Sun Care & Cooling", bn: "রোদ থেকে সুরক্ষা ও শীতলতা" },
    desc: {
      en: "Traditional Burmese Thanaka packs & liquids that shield and cool sun-stressed skin.",
      bn: "ঐতিহ্যবাহী বার্মিজ থানাকা প্যাক ও লিকুইড যা রোদে পোড়া ভাব কমিয়ে ত্বক শীতল রাখে।",
    },
  },
  {
    key: "wellness",
    href: "/products?category=6a7b70390c0ba73f9df462fe",
    icon: Flame,
    accent: "from-[#f5ebe6] to-[#e9d5cb] text-[#7d3523]",
    categoryId: "6a7b70390c0ba73f9df462fe",
    keywords: ["balm", "pain", "relief", "analgesic", "বাম", "ব্যথা"],
    fallbackCount: 3,
    badge: { en: "Herbal Relief", bn: "ভেষজ উপশম" },
    title: { en: "Pain Relief & Wellness", bn: "ব্যথা উপশম ও ওয়েলনেস" },
    desc: {
      en: "Authentic Burmese analgesic balms for fast relief from muscle and joint aches.",
      bn: "মাংসপেশি ও জয়েন্টের ব্যথা দ্রুত উপশমের জন্য খাঁটি বার্মিজ হারবাল বাম।",
    },
  },
];

let cachedProductsForConcerns = null;

const SkinConcern = () => {
  const language = useSelector((state) => state.language?.language);
  const isBangla = language === "bn";
  const [counts, setCounts] = useState(() =>
    Object.fromEntries(CONCERNS.map((c) => [c.key, c.fallbackCount]))
  );

  useEffect(() => {
    const computeCounts = (products) => {
      if (!Array.isArray(products) || products.length === 0) return;
      const next = {};
      for (const concern of CONCERNS) {
        const matched = products.filter((p) => {
          if (concern.categoryId) {
            const catId = String(p.category_id?._id || p.category_id || "");
            if (catId === concern.categoryId) return true;
          }
          const haystack = `${p.name?.en || ""} ${p.name?.bn || ""} ${
            p.description?.en || ""
          } ${Array.isArray(p.tags) ? p.tags.join(" ") : ""}`.toLowerCase();
          return concern.keywords.some((kw) => haystack.includes(kw));
        });
        next[concern.key] = matched.length || concern.fallbackCount;
      }
      setCounts(next);
    };

    if (cachedProductsForConcerns) {
      computeCounts(cachedProductsForConcerns);
      return;
    }

    const controller = new AbortController();
    fetch("/api/products", { signal: controller.signal })
      .then((res) => (res.ok ? res.json() : []))
      .then((data) => {
        if (Array.isArray(data)) {
          cachedProductsForConcerns = data;
          computeCounts(data);
        }
      })
      .catch(() => {});

    return () => controller.abort();
  }, []);

  return (
    <section
      id="shop-by-concern"
      className="w-full bg-gradient-to-b from-[#fffdf8] via-[#f8f5ec] to-[#fffdf8] py-10 sm:py-14"
    >
      <div className="wrapper px-4">
        {/* ============ Section Header ============ */}
        <ScrollReveal
          direction="up"
          distance={24}
          duration={0.85}
          className="mx-auto mb-8 max-w-xl text-center sm:mb-10"
        >
          <span className="mb-2.5 inline-flex items-center gap-1.5 rounded-full border border-[#24452c]/15 bg-white px-3.5 py-1 text-[10px] font-bold uppercase tracking-[0.14em] text-[#24452c] shadow-2xs">
            <Leaf size={12} className="text-[#3f6b36]" />
            <span>{isBangla ? "ত্বকের সমাধান" : "Targeted Skincare"}</span>
          </span>

          <h2 className="font-playfair !text-2xl !font-bold text-[#162d1b] sm:!text-3xl">
            {isBangla ? "ত্বকের সমস্যা অনুযায়ী শপ করুন" : "Shop by Skin Concern"}
          </h2>

          <div className="mt-2.5 flex items-center justify-center gap-2">
            <span className="h-[2px] w-9 rounded-full bg-[#c49a4c]" />
            <Leaf size={13} className="text-[#3f6b36]" />
            <span className="h-[2px] w-9 rounded-full bg-[#c49a4c]" />
          </div>

          <p className="mt-2.5 !text-xs text-[#606c5d] sm:!text-sm">
            {isBangla
              ? "আপনার ত্বকের প্রয়োজন অনুযায়ী সঠিক ভেষজ সমাধান সহজেই খুঁজে নিন"
              : "Find the right authentic botanical formula tailored to your daily skin needs"}
          </p>
        </ScrollReveal>

        {/* ============ 5 Clean Icon-Only Botanical Concern Cards ============ */}
        <StaggerContainer
          stagger={0.13}
          className="grid grid-cols-1 gap-3 min-[360px]:grid-cols-2 sm:grid-cols-3 sm:gap-4 lg:grid-cols-5"
        >
          {CONCERNS.map((item, idx) => {
            const Icon = item.icon;
            const isLastOddOnMobile = idx === CONCERNS.length - 1;
            const solutionCount = counts[item.key] ?? item.fallbackCount;

            return (
              <StaggerItem
                key={item.key}
                duration={0.85}
                y={28}
                className={
                  isLastOddOnMobile ? "min-[360px]:col-span-2 sm:col-span-1" : ""
                }
              >
                <Link
                  href={item.href}
                  className="group relative flex h-full flex-col justify-between overflow-hidden rounded-2xl border border-[#e8e0cf] bg-white p-4 shadow-[0_6px_22px_rgba(24,52,30,0.04)] transition-all duration-300 hover:-translate-y-1 hover:border-[#678f56] hover:bg-[#f9fcf6] hover:shadow-[0_14px_30px_rgba(24,52,30,0.1)] sm:p-5"
                >
                  <div>
                    <div className="mb-4 flex items-center justify-between gap-2">
                      <motion.span
                        initial={{ scale: 0.8, opacity: 0 }}
                        whileInView={{ scale: 1, opacity: 1 }}
                        viewport={VIEWPORT_ONCE}
                        transition={{
                          duration: 0.65,
                          delay: idx * 0.1 + 0.12,
                          ease: LUXURY_EASE,
                        }}
                        className={`flex h-11 w-11 items-center justify-center rounded-2xl bg-gradient-to-br ${item.accent} shadow-2xs transition-transform duration-300 group-hover:scale-110`}
                      >
                        <Icon size={20} strokeWidth={2} />
                      </motion.span>
                      <span className="rounded-full bg-[#f5f3ec] px-2.5 py-1 text-[10px] font-semibold text-[#4f5d4e] transition-colors group-hover:bg-[#ebf2e5]">
                        {isBangla ? item.badge.bn : item.badge.en}
                      </span>
                    </div>

                    <h3 className="font-playfair !text-base !font-bold text-[#162d1b] transition-colors group-hover:text-[#1e4326]">
                      {isBangla ? item.title.bn : item.title.en}
                    </h3>

                    <p className="mt-1.5 !text-xs leading-relaxed text-[#5c685a]">
                      {isBangla ? item.desc.bn : item.desc.en}
                    </p>
                  </div>

                  <div className="mt-4 flex items-center justify-between gap-2 border-t border-[#f0e9db] pt-3">
                    <span className="text-[11px] font-medium text-[#707b6d]">
                      {isBangla
                        ? `${solutionCount.toLocaleString("bn-BD")}টি সমাধান`
                        : `${solutionCount} ${
                            solutionCount === 1 ? "Solution" : "Solutions"
                          }`}
                    </span>
                    <span className="inline-flex items-center gap-1 text-xs font-bold text-[#1e4326]">
                      <span className="phg-underline-slide">
                        {isBangla ? "সমাধান দেখুন" : "Shop Solutions"}
                      </span>
                      <ArrowRight
                        size={13}
                        className="transition-transform duration-300 group-hover:translate-x-1"
                      />
                    </span>
                  </div>
                </Link>
              </StaggerItem>
            );
          })}
        </StaggerContainer>
      </div>
    </section>
  );
};

export default SkinConcern;
