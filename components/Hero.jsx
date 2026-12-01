"use client";

import { motion } from "framer-motion";
import { ArrowRight, Leaf, ShieldCheck } from "lucide-react";
import Image from "next/image";
import Link from "next/link";
import { useEffect, useState } from "react";
import { useSelector } from "react-redux";
import { LUXURY_EASE } from "@/components/shared/MotionPrimitives";
import Error from "./ui/Error";

const TRUST_STATS = [
  {
    valueEn: "100%",
    valueBn: "১০০%",
    labelEn: "Authentic Products",
    labelBn: "আসল ও খাঁটি পণ্য",
  },
  {
    valueEn: "64",
    valueBn: "৬৪",
    labelEn: "Districts Delivery",
    labelBn: "জেলায় হোম ডেলিভারি",
  },
  {
    valueEn: "COD",
    valueBn: "COD",
    labelEn: "Cash on Delivery",
    labelBn: "ক্যাশ অন ডেলিভারি",
  },
];

const Hero = () => {
  const language = useSelector((state) => state.language.language);
  const isBangla = language === "bn";

  const [hero, setHero] = useState(null);
  const [error, setError] = useState(null);
  const [loading, setLoading] = useState(true);

  /* ============ Fetch Active Hero Banner from Admin ============ */
  useEffect(() => {
    const controller = new AbortController();
    fetch("/api/heros", { signal: controller.signal })
      .then((res) => {
        if (!res.ok) throw new Error(`HTTP ${res.status}`);
        return res.json();
      })
      .then((data) => {
        if (!Array.isArray(data)) throw new Error("Invalid format");
        setHero(data[0] || null);
      })
      .catch((err) => {
        if (err.name !== "AbortError") {
          setError(
            isBangla
              ? "হিরো ব্যানার লোড করা যায়নি। আবার চেষ্টা করুন।"
              : "Failed to load hero section. Please try again."
          );
        }
      })
      .finally(() => {
        if (!controller.signal.aborted) setLoading(false);
      });

    return () => controller.abort();
  }, [isBangla]);

  const title = (isBangla ? hero?.title?.bn : hero?.title?.en)
    ?.trim()
    ?.slice(0, 85);
  const titleWords = (title || "").split(/\s+/).filter(Boolean);
  const splitIdx = Math.ceil(titleWords.length / 2);
  const titleLines =
    titleWords.length >= 4
      ? [titleWords.slice(0, splitIdx).join(" "), titleWords.slice(splitIdx).join(" ")]
      : [title || ""];
  const description = (
    isBangla ? hero?.description?.bn : hero?.description?.en
  )?.trim();

  return (
    <section className="relative w-full overflow-hidden bg-[radial-gradient(ellipse_at_top_left,_#f1f5ea_0%,_#faf6ee_48%,_#f1e9da_100%)] pt-[116px] md:pt-[172px]">
      {/* ============ Ambient Botanical Background Layer ============ */}
      <div className="pointer-events-none absolute inset-0 overflow-hidden">
        <div className="phg-orb-breathe absolute -left-24 top-24 h-80 w-80 rounded-full bg-[#cfe1c5]/40 blur-3xl" />
        <div
          className="phg-orb-breathe absolute -right-24 top-1/4 h-96 w-96 rounded-full bg-[#e6d5b3]/40 blur-3xl"
          style={{ animationDelay: "1.8s" }}
        />
        <div
          className="phg-orb-breathe absolute bottom-0 left-1/3 h-64 w-64 rounded-full bg-[#dce8d4]/30 blur-3xl"
          style={{ animationDelay: "3.2s" }}
        />
        <Leaf
          aria-hidden="true"
          className="phg-float-slow absolute -bottom-12 right-[38%] h-64 w-64 rotate-[-22deg] text-[#24452c]/[0.035]"
        />
      </div>

      {/* ============ Loading / Error / Empty / Active Hero ============ */}
      {loading ? (
        <div className="wrapper relative mx-auto px-4 pb-16 pt-8 sm:px-6 md:pb-20 md:pt-12 lg:px-8">
          <div className="grid min-h-[440px] items-center gap-8 lg:grid-cols-12 lg:gap-12">
            <div className="space-y-5 lg:col-span-6">
              <div className="h-7 w-56 animate-pulse rounded-full bg-[#e5dfd0]" />
              <div className="space-y-3">
                <div className="h-11 w-4/5 animate-pulse rounded-xl bg-[#e5dfd0]" />
                <div className="h-11 w-3/5 animate-pulse rounded-xl bg-[#e5dfd0]" />
              </div>
              <div className="space-y-2 pt-1">
                <div className="h-4 w-full max-w-md animate-pulse rounded bg-[#eae4d6]" />
                <div className="h-4 w-5/6 max-w-md animate-pulse rounded bg-[#eae4d6]" />
              </div>
              <div className="flex gap-3 pt-3">
                <div className="h-12 w-40 animate-pulse rounded-full bg-[#d8d3c4]" />
                <div className="h-12 w-36 animate-pulse rounded-full bg-[#e5dfd0]" />
              </div>
            </div>
            <div className="lg:col-span-6">
              <div className="aspect-[16/11] w-full animate-pulse rounded-tl-[72px] rounded-tr-[24px] rounded-br-[72px] rounded-bl-[24px] bg-[#e5dfd0]" />
            </div>
          </div>
        </div>
      ) : error ? (
        <div className="wrapper relative mx-auto flex min-h-[380px] flex-col items-center justify-center px-4 py-12 text-center">
          <Error />
          <p className="mt-2 text-sm text-red">{error}</p>
        </div>
      ) : !hero ? (
        <div className="wrapper relative mx-auto flex min-h-[380px] items-center justify-center px-4 py-12">
          <p className="text-sm text-dark/70">
            {isBangla
              ? "এই মুহূর্তে কোনো হিরো ব্যানার পাওয়া যায়নি।"
              : "No hero banner configured yet."}
          </p>
        </div>
      ) : (
        /* ============ Single Signature Botanical Hero (Admin Controlled) ============ */
        <div className="relative z-10 pb-14 sm:pb-16 lg:pb-20">
          <div className="wrapper relative mx-auto px-4 pt-6 sm:px-6 md:pt-10 lg:px-8 lg:pt-12">
            <div className="grid items-center gap-8 md:gap-10 lg:grid-cols-12 lg:gap-12">
              {/* ============ Left Editorial Content ============ */}
              <div className="order-2 flex flex-col items-center text-center lg:order-1 lg:col-span-6 lg:items-start lg:text-left">
                {/* 1. Luxury Botanical Eyebrow (Smooth Fade Up) */}
                <motion.div
                  initial={{ opacity: 0, y: 18 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ duration: 0.7, delay: 0.08, ease: LUXURY_EASE }}
                  className="mb-3.5 inline-flex items-center gap-2 rounded-full border border-[#24452c]/15 bg-white/80 px-3.5 py-1.5 text-[10px] font-semibold uppercase tracking-[0.14em] text-[#24452c] shadow-[0_2px_12px_rgba(36,69,44,0.06)] backdrop-blur-md sm:mb-4 sm:text-[11px]"
                >
                  <span className="flex h-4 w-4 items-center justify-center rounded-full bg-[#e9f2e3] text-[#2d5834]">
                    <Leaf size={10} />
                  </span>
                  <span>
                    {isBangla
                      ? "খাঁটি পাহাড়ি ও ভেষজ স্কিনকেয়ার"
                      : "Authentic Hill & Botanical Skincare"}
                  </span>
                </motion.div>

                {/* 2. Editorial Serif Headline (Silky Line-by-Line Reveal) */}
                <h1 className="max-w-xl break-words font-playfair text-[1.45rem] font-bold leading-[1.16] tracking-[-0.02em] text-[#16301c] min-[360px]:text-[1.85rem] sm:text-[2.5rem] lg:text-[3.1rem] xl:text-[3.45rem]">
                  {titleLines.map((line, idx) => (
                    <span key={idx} className="block overflow-hidden pb-0.5">
                      <motion.span
                        initial={{ opacity: 0, y: "100%" }}
                        animate={{ opacity: 1, y: 0 }}
                        transition={{
                          duration: 1.0,
                          delay: 0.2 + idx * 0.18,
                          ease: LUXURY_EASE,
                        }}
                        className="block"
                      >
                        {line}
                      </motion.span>
                    </span>
                  ))}
                </h1>

                {/* Delicate Gold Botanical Divider */}
                <motion.div
                  initial={{ opacity: 0, scaleX: 0 }}
                  animate={{ opacity: 1, scaleX: 1 }}
                  transition={{ duration: 0.85, delay: 0.42, ease: LUXURY_EASE }}
                  style={{ originX: 0 }}
                  className="mt-3.5 flex items-center gap-2.5 sm:mt-4"
                >
                  <span className="h-[2px] w-10 rounded-full bg-[#c49a4c]" />
                  <span className="h-1.5 w-1.5 rounded-full bg-[#24452c]/40" />
                </motion.div>

                {/* 3. Clean Breathable Description (Smooth Fade Up) */}
                <motion.p
                  initial={{ opacity: 0, y: 22 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ duration: 0.9, delay: 0.46, ease: LUXURY_EASE }}
                  className="mt-3.5 line-clamp-3 max-w-lg text-xs leading-relaxed text-[#4f5a4d] sm:mt-4 sm:text-[15px] sm:leading-7"
                >
                  {description}
                </motion.p>

                {/* Action Buttons */}
                <motion.div
                  initial={{ opacity: 0, y: 22 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ duration: 0.85, delay: 0.58, ease: LUXURY_EASE }}
                  className="mt-5 flex w-full flex-wrap items-center justify-center gap-2.5 sm:mt-7 sm:w-auto sm:gap-3 lg:justify-start"
                >
                  <Link
                    href="/products"
                    className="phg-btn-shine group inline-flex items-center gap-2.5 rounded-full bg-[#1e3f25] py-2.5 pl-6 pr-2.5 text-xs font-semibold text-white shadow-[0_12px_28px_rgba(30,63,37,0.22)] transition-all duration-300 hover:-translate-y-0.5 hover:bg-[#142d1a] hover:shadow-[0_16px_32px_rgba(30,63,37,0.28)] active:scale-[0.98] sm:text-sm"
                  >
                    <span>
                      {isBangla ? "পণ্য সংগ্রহ দেখুন" : "Explore Skincare"}
                    </span>
                    <span className="flex h-8 w-8 items-center justify-center rounded-full bg-white/15 transition-transform duration-300 group-hover:translate-x-0.5 group-hover:bg-white/25">
                      <ArrowRight size={15} />
                    </span>
                  </Link>

                  <Link
                    href="#best-sellers"
                    className="inline-flex items-center gap-2 rounded-full border border-[#1e3f25]/20 bg-white/75 px-5 py-3 text-xs font-semibold text-[#1e3f25] backdrop-blur-sm transition-all duration-300 hover:-translate-y-0.5 hover:border-[#1e3f25] hover:bg-white active:scale-[0.98] sm:px-6 sm:text-sm"
                  >
                    <span>
                      {isBangla ? "বেস্ট সেলার দেখুন" : "Best Sellers"}
                    </span>
                  </Link>
                </motion.div>

                {/* Authentic Trust & Proof Strip */}
                <motion.div
                  initial={{ opacity: 0, y: 18 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ duration: 0.85, delay: 0.68, ease: LUXURY_EASE }}
                  className="mt-6 grid w-full max-w-md grid-cols-3 gap-2 border-t border-[#e3dac7] pt-4 sm:mt-8 sm:gap-3 sm:pt-5"
                >
                  {TRUST_STATS.map((stat, idx) => (
                    <motion.div
                      key={stat.labelEn}
                      initial={{ opacity: 0, y: 16 }}
                      animate={{ opacity: 1, y: 0 }}
                      transition={{
                        duration: 0.75,
                        delay: 0.72 + idx * 0.14,
                        ease: LUXURY_EASE,
                      }}
                      className="flex flex-col items-center lg:items-start"
                    >
                      <div className="flex items-center gap-1 font-playfair text-base font-bold text-[#19351f] sm:text-xl">
                        <span>{isBangla ? stat.valueBn : stat.valueEn}</span>
                      </div>
                      <span className="mt-0.5 text-[10px] font-medium text-[#606b5d] sm:text-xs">
                        {isBangla ? stat.labelBn : stat.labelEn}
                      </span>
                    </motion.div>
                  ))}
                </motion.div>
              </div>

              {/* ============ Right Architectural Product Showcase ============ */}
              <div className="relative order-1 mb-3 flex items-center justify-center lg:order-2 lg:col-span-6 lg:mb-0">
                <div className="relative w-full max-w-[540px]">
                  {/* Offset Decorative Gold Botanical Outline */}
                  <motion.div
                    aria-hidden="true"
                    initial={{ opacity: 0, x: 18, y: 18 }}
                    animate={{ opacity: 1, x: 0, y: 0 }}
                    transition={{ duration: 1.15, delay: 0.42, ease: LUXURY_EASE }}
                    className="pointer-events-none absolute -bottom-3 -right-3 left-3 top-3 hidden rounded-tl-[76px] rounded-tr-[24px] rounded-br-[76px] rounded-bl-[24px] border border-[#c49a4c]/35 sm:block"
                  />

                  {/* 5. Sculpted Gallery Frame (0.90 -> 1.0 Scale + Fade, 1300ms + Natural Sunlight Sweep) */}
                  <motion.div
                    initial={{ opacity: 0, scale: 0.9, y: 26 }}
                    animate={{ opacity: 1, scale: 1, y: 0 }}
                    transition={{ duration: 1.3, delay: 0.22, ease: LUXURY_EASE }}
                    className="group relative overflow-hidden rounded-tl-[56px] rounded-tr-[20px] rounded-br-[56px] rounded-bl-[20px] border border-white/90 bg-white/75 p-2 shadow-[0_24px_60px_rgba(24,52,30,0.12)] backdrop-blur-sm sm:rounded-tl-[76px] sm:rounded-tr-[24px] sm:rounded-br-[76px] sm:rounded-bl-[24px] sm:p-2.5"
                  >
                    <div className="relative aspect-[16/10] w-full overflow-hidden rounded-tl-[48px] rounded-tr-[14px] rounded-br-[48px] rounded-bl-[14px] bg-[#efe8da] sm:aspect-[16/10] sm:rounded-tl-[66px] sm:rounded-tr-[18px] sm:rounded-br-[66px] sm:rounded-bl-[18px]">
                      <Image
                        src={hero.imageURL}
                        alt={title || "Pure Hill Glow Authentic Skincare"}
                        fill
                        priority
                        quality={95}
                        unoptimized={Boolean(hero.imageURL?.startsWith("data:"))}
                        sizes="(max-width: 1024px) 95vw, 48vw"
                        className="object-cover object-center transition-transform duration-700 ease-out group-hover:scale-105"
                      />
                      {/* Natural Sunlight / Soft Shadow Movement */}
                      <div
                        aria-hidden="true"
                        className="phg-sunlight-overlay pointer-events-none absolute -inset-1/2"
                      />
                      <div className="pointer-events-none absolute inset-x-0 bottom-0 h-20 bg-gradient-to-t from-[#162b1a]/25 via-transparent to-transparent" />
                    </div>
                  </motion.div>

                  {/* Single Unobtrusive Verified Authenticity Seal */}
                  <motion.div
                    initial={{ opacity: 0, y: 24, scale: 0.9 }}
                    animate={{ opacity: 1, y: 0, scale: 1 }}
                    transition={{ duration: 0.95, delay: 0.72, ease: LUXURY_EASE }}
                    className="phg-float-gentle absolute -bottom-3 left-2 right-2 z-20 flex items-center gap-2 rounded-2xl border border-[#e7decb] bg-[#fffdf8]/95 px-2.5 py-2 shadow-[0_12px_28px_rgba(24,52,30,0.12)] backdrop-blur-md min-[360px]:left-3 min-[360px]:right-auto min-[360px]:gap-2.5 min-[360px]:px-3.5 min-[360px]:py-2.5 sm:-bottom-4 sm:left-5 sm:px-4"
                  >
                    <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-[#eaf3e4] text-[#1f4727]">
                      <ShieldCheck size={19} />
                    </span>
                    <div className="leading-tight">
                      <p className="text-[11px] font-bold text-[#18331e] sm:text-xs">
                        {isBangla ? "যাচাইকৃত অরিজিনাল" : "Verified Authentic"}
                      </p>
                      <p className="mt-0.5 text-[10px] text-[#616d5e]">
                        {isBangla
                          ? "বান্দরবান • বার্মিজ • থাই"
                          : "Bandarban • Myanmar • Thai"}
                      </p>
                    </div>
                  </motion.div>
                </div>
              </div>
            </div>
          </div>
        </div>
      )}
    </section>
  );
};

export default Hero;
