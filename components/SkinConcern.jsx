"use client";

import Link from "next/link";
import { useSelector } from "react-redux";
import {
  ArrowRight,
  Droplets,
  Flame,
  Flower2,
  Leaf,
  ShieldCheck,
  SunMedium,
} from "lucide-react";

const CONCERNS = [
  {
    key: "acne-oil",
    href: "/products?search=acne",
    icon: ShieldCheck,
    accent: "from-[#e8f3e4] to-[#d6ead0] text-[#1e4326]",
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
    badge: { en: "Herbal Relief", bn: "ভেষজ উপশম" },
    title: { en: "Pain Relief & Wellness", bn: "ব্যথা উপশম ও ওয়েলনেস" },
    desc: {
      en: "Authentic Burmese analgesic balms for fast relief from muscle and joint aches.",
      bn: "মাংসপেশি ও জয়েন্টের ব্যথা দ্রুত উপশমের জন্য খাঁটি বার্মিজ হারবাল বাম।",
    },
  },
];

const SkinConcern = () => {
  const language = useSelector((state) => state.language?.language);
  const isBangla = language === "bn";

  return (
    <section
      id="shop-by-concern"
      className="w-full bg-gradient-to-b from-[#fffdf8] via-[#f8f5ec] to-[#fffdf8] py-10 sm:py-14"
    >
      <div className="wrapper px-4">
        {/* ============ Section Header ============ */}
        <div className="mx-auto mb-8 max-w-xl text-center sm:mb-10">
          <span className="mb-2.5 inline-flex items-center gap-1.5 rounded-full border border-[#24452c]/15 bg-white px-3.5 py-1 text-[10px] font-bold uppercase tracking-[0.14em] text-[#24452c] shadow-2xs">
            <Leaf size={12} className="text-[#3f6b36]" />
            <span>{isBangla ? "ত্বকের সমাধান" : "Targeted Skincare"}</span>
          </span>

          <h2 className="font-playfair !text-2xl !font-bold text-[#162d1b] sm:!text-3xl">
            {isBangla ? "ত্বকের সমস্যা অনুযায়ী শপ করুন" : "Shop by Skin Concern"}
          </h2>

          <p className="mt-2 !text-xs text-[#606c5d] sm:!text-sm">
            {isBangla
              ? "আপনার ত্বকের প্রয়োজন অনুযায়ী সঠিক ভেষজ সমাধান সহজেই খুঁজে নিন"
              : "Find the right authentic botanical formula tailored to your daily skin needs"}
          </p>
        </div>

        {/* ============ 5 Concern Cards ============ */}
        <div className="grid grid-cols-1 gap-3 min-[360px]:grid-cols-2 sm:grid-cols-3 sm:gap-4 lg:grid-cols-5">
          {CONCERNS.map((item, idx) => {
            const Icon = item.icon;
            const isLastOddOnMobile = idx === CONCERNS.length - 1;
            return (
              <Link
                key={item.key}
                href={item.href}
                className={`group flex flex-col justify-between rounded-2xl border border-[#e8e0cf] bg-white p-4 shadow-[0_6px_22px_rgba(24,52,30,0.04)] transition-all duration-300 hover:-translate-y-1 hover:border-[#678f56] hover:shadow-[0_14px_30px_rgba(24,52,30,0.1)] sm:p-5 ${isLastOddOnMobile ? "min-[360px]:col-span-2 sm:col-span-1" : ""
                  }`}
              >
                <div>
                  <div className="mb-4 flex items-center justify-between gap-2">
                    <span
                      className={`flex h-11 w-11 items-center justify-center rounded-2xl bg-gradient-to-br ${item.accent} shadow-2xs transition-transform duration-300 group-hover:scale-105`}
                    >
                      <Icon size={20} strokeWidth={2} />
                    </span>
                    <span className="rounded-full bg-[#f5f3ec] px-2.5 py-1 text-[10px] font-semibold text-[#4f5d4e]">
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

                <div className="mt-4 inline-flex items-center gap-1.5 text-xs font-bold text-[#1e4326]">
                  <span>{isBangla ? "পণ্য দেখুন" : "Shop Solutions"}</span>
                  <ArrowRight
                    size={13}
                    className="transition-transform group-hover:translate-x-1"
                  />
                </div>
              </Link>
            );
          })}
        </div>
      </div>
    </section>
  );
};

export default SkinConcern;
