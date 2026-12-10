"use client";

import { motion, useScroll, useTransform } from "framer-motion";
import Image from "next/image";
import Link from "next/link";
import { useRef } from "react";
import { useSelector } from "react-redux";
import SeoHead from "@/components/shared/SeoHead";
import {
  ScrollReveal,
  VIEWPORT_ONCE,
} from "@/components/shared/MotionPrimitives";
import { buildBreadcrumbSchema, buildOrganizationSchema } from "@/lib/seo";
import {
  ArrowRight,
  ChevronRight,
  Eye,
  Gem,
  Heart,
  Leaf,
  ShieldCheck,
  Sparkles,
} from "lucide-react";

const SMOOTH_GLIDE = [0.22, 0.61, 0.36, 1];

const PILLARS = [
  {
    icon: Leaf,
    titleEn: "Our Mission",
    titleBn: "আমাদের লক্ষ্য",
    descEn:
      "To provide authentic, original cosmetic & skincare products from the hills of Bandarban that enhance your natural beauty and build lasting trust.",
    descBn:
      "Bandarban-এর পাহাড়ি অঞ্চলের ১০০% আসল ও অরিজিনাল কসমেটিক ও স্কিনকেয়ার পণ্য সরাসরি আপনার হাতে পৌঁছে দিয়ে আপনার বিশ্বাস অর্জন করা।",
  },
  {
    icon: Eye,
    titleEn: "Our Vision",
    titleBn: "আমাদের ভিশন",
    descEn:
      "To become Bangladesh's most trusted brand for natural, counterfeit-free skincare and beauty products.",
    descBn:
      "নকলের ভিড়ে খাঁটি ও প্রাকৃতিক পাহাড়ি, বার্মিজ ও থাই স্কিনকেয়ার পণ্যের জন্য বাংলাদেশের সবচেয়ে বিশ্বস্ত ব্র্যান্ড হয়ে ওঠা।",
  },
  {
    icon: Gem,
    titleEn: "Our Values",
    titleBn: "আমাদের মূল্যবোধ",
    descEn: "Authenticity • Quality • Customer Care • Natural Care",
    descBn: "আসল পণ্য • সেরা মান • আন্তরিক সেবা • প্রাকৃতিক যত্ন",
  },
];

const WHY_ITEMS = [
  {
    icon: Leaf,
    en: "Authentic\nProducts",
    bn: "১০০% আসল\nপণ্য",
  },
  {
    icon: ShieldCheck,
    en: "Trusted\nQuality",
    bn: "নির্ভরযোগ্য\nমান",
  },
  {
    icon: Sparkles,
    en: "Natural\nIngredients",
    bn: "প্রাকৃতিক\nউপাদান",
  },
  {
    icon: Heart,
    en: "Skincare\nfor Everyone",
    bn: "সবার ত্বকের\nযত্নে",
  },
];

const AboutPage = () => {
  const language = useSelector((state) => state.language?.language);
  const isBangla = language === "bn";
  const storyRef = useRef(null);
  const { scrollYProgress } = useScroll({
    target: storyRef,
    offset: ["start end", "end start"],
  });
  const hillParallaxY = useTransform(scrollYProgress, [0, 1], ["-6%", "6%"]);

  return (
    <main className="min-h-screen overflow-x-clip bg-[#faf6ee] pt-[100px] sm:pt-[116px]">
      <SeoHead
        title="About Us — Authentic Hill Skincare from Bandarban"
        description="Bandarban-এর পাহাড়ি অঞ্চলের আসল ও অরিজিনাল cosmetic products সরাসরি আপনার হাতে। নকলের ভিড়ে, Pure Hill Glow আপনার বিশ্বাস ও সৌন্দর্য নিশ্চিত করে। আমরা শুধু পণ্য না, আপনার বিশ্বাসও বিক্রি করি।"
        path="/about"
        image="/assets/about-hero-banner.jpg"
        jsonLd={[
          buildOrganizationSchema(),
          buildBreadcrumbSchema([
            { name: "Home", path: "/" },
            { name: "About Us", path: "/about" },
          ]),
        ]}
      />

      {/* =========================================================
          1. BOTANICAL EDITORIAL HERO BANNER (NEW CUSTOM BANNER)
      ========================================================= */}
      <section className="relative overflow-hidden bg-[#f2ecdd] pb-24 pt-7 sm:pb-28 sm:pt-11 lg:min-h-[430px] lg:pb-32 lg:pt-12">
        {/* Background Editorial Still-Life Image */}
        <div className="pointer-events-none absolute inset-0">
          <Image
            src="/assets/about-hero-banner.jpg"
            alt={
              isBangla
                ? "Pure Hill Glow প্রাকৃতিক থানাকা ও হার্বাল স্কিনকেয়ার"
                : "Pure Hill Glow natural Thanakha & herbal skincare still life"
            }
            fill
            priority
            sizes="100vw"
            className="object-cover object-[72%_68%] sm:object-[right_72%]"
          />
          {/* ============Airy Left-Side Scrim so Right Products Stay Crystal Clear =============*/}
          <div
            aria-hidden="true"
            className="absolute inset-0 bg-[linear-gradient(100deg,rgba(247,243,232,0.95)_0%,rgba(247,243,232,0.88)_52%,rgba(247,243,232,0.52)_100%)] md:bg-[linear-gradient(92deg,rgba(247,243,232,0.92)_0%,rgba(247,243,232,0.78)_36%,rgba(247,243,232,0.18)_56%,rgba(247,243,232,0)_72%)]"
          />
          <div
            aria-hidden="true"
            className="phg-sunlight-overlay absolute -inset-y-1/2 left-1/3 right-0 hidden md:block"
          />
        </div>

        <div className="relative z-10 mx-auto max-w-[1280px] px-4 sm:px-6">
          <div className="max-w-[510px]">
            {/*========== Breadcrumb ===========*/}
            <motion.nav
              initial={{ opacity: 0, y: 12 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.9, ease: SMOOTH_GLIDE }}
              aria-label={isBangla ? "ব্রেডক্রাম্ব" : "Breadcrumb"}
              className="mb-3 flex items-center gap-1.5 text-[11px] font-medium text-[#5e6a59]"
            >
              <Link href="/" className="transition hover:text-[#1e3f25]">
                {isBangla ? "হোম" : "Home"}
              </Link>
              <ChevronRight size={12} className="text-[#9ea596]" />
              <span className="font-semibold text-[#1e3f25]">
                {isBangla ? "আমাদের সম্পর্কে" : "About Us"}
              </span>
            </motion.nav>

            {/*========= About Us Pill ==========*/}
            <motion.span
              initial={{ opacity: 0, y: 14 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.95, delay: 0.1, ease: SMOOTH_GLIDE }}
              className="mb-3 inline-flex items-center gap-1.5 rounded-full border border-[#24452c]/12 bg-[#e5edd9]/90 px-3.5 py-1 text-[11px] font-bold tracking-wide text-[#1f4424] shadow-2xs backdrop-blur-xs"
            >
              <Leaf size={12} className="text-[#346530]" />
              <span>{isBangla ? "আমাদের সম্পর্কে" : "About Us"}</span>
            </motion.span>

            {/*========== Brand Display Title ==========*/}
            <motion.h1
              initial={{ opacity: 0, y: 24 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 1.15, delay: 0.18, ease: SMOOTH_GLIDE }}
              className="font-playfair text-4xl font-bold tracking-[-0.02em] text-[#152e1b] sm:text-5xl lg:text-[54px] lg:leading-[1.08]"
            >
              Pure Hill Glow
            </motion.h1>

            {/* ========Italic Brand Subtitle =========*/}
            <motion.p
              initial={{ opacity: 0, y: 16 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 1.05, delay: 0.28, ease: SMOOTH_GLIDE }}
              className="mt-1.5 font-playfair text-lg italic font-medium text-[#224525] sm:text-2xl"
            >
              {isBangla
                ? "প্রাকৃতিক সৌন্দর্য, খাঁটি আপনি"
                : "Natural Beauty, Pure You"}
            </motion.p>

            {/* ==========Delicate Centered-Leaf Divider ============*/}
            <motion.div
              initial={{ opacity: 0, scaleX: 0 }}
              animate={{ opacity: 1, scaleX: 1 }}
              transition={{ duration: 1.0, delay: 0.38, ease: SMOOTH_GLIDE }}
              style={{ originX: 0 }}
              className="mt-3.5 flex items-center gap-2.5"
            >
              <span className="h-px w-20 bg-[#9aab8d]" />
              <Leaf size={14} className="text-[#346530]" />
              <span className="h-px w-20 bg-[#9aab8d]" />
            </motion.div>

            {/* ============Core Brand Mission Copy ============*/}
            <motion.p
              initial={{ opacity: 0, y: 18 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 1.1, delay: 0.46, ease: SMOOTH_GLIDE }}
              className="mt-4 max-w-[465px] text-xs leading-relaxed text-[#2f3c2e] sm:text-[14.5px] sm:leading-7"
            >
              {isBangla ? (
                <>
                  <strong className="font-semibold text-[#152e1b]">
                    Bandarban-এর পাহাড়ি অঞ্চলের
                  </strong>{" "}
                  আসল ও অরিজিনাল cosmetic products সরাসরি আপনার হাতে। নকলের
                  ভিড়ে,{" "}
                  <strong className="font-semibold text-[#152e1b]">
                    Pure Hill Glow
                  </strong>{" "}
                  আপনার বিশ্বাস ও সৌন্দর্য নিশ্চিত করে।
                </>
              ) : (
                <>
                  At{" "}
                  <strong className="font-semibold text-[#152e1b]">
                    Pure Hill Glow
                  </strong>
                  , we bring authentic, original cosmetic &amp; skincare
                  products from the{" "}
                  <strong className="font-semibold text-[#152e1b]">
                    hills of Bandarban
                  </strong>
                  , Myanmar, and Thailand straight to your hands—safeguarding
                  your trust and natural beauty.
                </>
              )}
            </motion.p>
          </div>
        </div>

        {/*======== Organic Curved Cream Arch Transition at Bottom of Hero ============*/}
        <svg
          aria-hidden="true"
          viewBox="0 0 1440 72"
          preserveAspectRatio="none"
          className="pointer-events-none absolute -bottom-px left-0 h-10 w-full sm:h-14 lg:h-[68px]"
        >
          <path
            d="M0,48 Q720,-22 1440,48 L1440,72 L0,72 Z"
            fill="#faf6ee"
          />
        </svg>
      </section>

      <div className="mx-auto max-w-[1280px] px-4 sm:px-6">
        {/* =========================================================
            2. THREE FLOATING PILLAR CARDS (STATIC OUTER CARDS)
        ========================================================= */}
        <section className="relative z-20 -mt-12 sm:-mt-14">
          {/* Subtle Botanical Leaf Sprigs Peeking Left & Right */}
          <Leaf
            aria-hidden="true"
            className="phg-float-slow pointer-events-none absolute -left-8 top-6 hidden h-20 w-20 -rotate-45 text-[#4a7c3f]/25 xl:block"
          />
          <Leaf
            aria-hidden="true"
            className="phg-float-slow pointer-events-none absolute -right-8 top-8 hidden h-20 w-20 rotate-[40deg] text-[#4a7c3f]/25 xl:block"
            style={{ animationDelay: "1.4s" }}
          />

          <div className="grid grid-cols-1 gap-8 md:grid-cols-3 md:gap-6 lg:gap-7">
            {PILLARS.map((pillar, index) => {
              const Icon = pillar.icon;
              return (
                <div
                  key={pillar.titleEn}
                  className="group relative flex h-full flex-col items-center rounded-[26px] border border-[#ece3d1] bg-[#fffdf8] px-6 pb-7 pt-11 text-center shadow-[0_14px_34px_rgba(24,52,30,0.06)] transition-all duration-300 hover:-translate-y-1 hover:border-[#bdd0b3] hover:shadow-[0_20px_42px_rgba(24,52,30,0.1)]"
                >
                  {/*============ Floating Circular Forest Medallion =============*/}
                  <motion.span
                    initial={{ opacity: 0, scale: 0.78 }}
                    whileInView={{ opacity: 1, scale: 1 }}
                    viewport={VIEWPORT_ONCE}
                    transition={{
                      duration: 0.85,
                      delay: index * 0.12,
                      ease: SMOOTH_GLIDE,
                    }}
                    className="absolute -top-7 left-1/2 flex h-14 w-14 -translate-x-1/2 items-center justify-center rounded-full bg-[#1e4b25] text-white shadow-md ring-[5px] ring-[#faf6ee] transition-transform duration-300 group-hover:scale-110"
                  >
                    <Icon size={24} strokeWidth={1.75} />
                  </motion.span>

                  <motion.div
                    initial={{ opacity: 0, y: 16 }}
                    whileInView={{ opacity: 1, y: 0 }}
                    viewport={VIEWPORT_ONCE}
                    transition={{
                      duration: 0.95,
                      delay: 0.08 + index * 0.12,
                      ease: SMOOTH_GLIDE,
                    }}
                  >
                    <h2 className="font-playfair !text-xl !font-bold text-[#162d1b]">
                      {isBangla ? pillar.titleBn : pillar.titleEn}
                    </h2>

                    <p className="mt-2.5 !text-xs leading-relaxed text-[#4f5d4d] sm:!text-[13.5px] sm:leading-6">
                      {isBangla ? pillar.descBn : pillar.descEn}
                    </p>
                  </motion.div>
                </div>
              );
            })}
          </div>
        </section>

        {/* =========================================================
            3. OUR STORY — "A JOURNEY ROOTED IN NATURE" + POLAROID
        ========================================================= */}
        <section
          ref={storyRef}
          className="relative mt-16 grid items-center gap-10 lg:mt-20 lg:grid-cols-12 lg:gap-12"
        >
          {/* ============Faint Sketched Bandarban Mountain Line-Art Accent (Top Right)=========== */}
          <svg
            aria-hidden="true"
            viewBox="0 0 320 120"
            fill="none"
            className="pointer-events-none absolute -right-4 -top-6 hidden h-28 w-72 text-[#335a33]/12 lg:block"
          >
            <path
              d="M10 108 L85 48 L128 76 L205 18 L272 68 L312 108"
              stroke="currentColor"
              strokeWidth="1.6"
              strokeLinecap="round"
              strokeLinejoin="round"
            />
            <path
              d="M62 108 L138 56 L190 88 L248 44 L310 108"
              stroke="currentColor"
              strokeWidth="1.2"
              strokeLinecap="round"
              strokeLinejoin="round"
              strokeDasharray="3 3"
            />
          </svg>

          {/*========== Left: Bandarban Hills Polaroid / Torn-Paper Frame with Soft Parallax ============*/}
          <motion.div
            initial={{ opacity: 0, x: -24, rotate: -2 }}
            whileInView={{ opacity: 1, x: 0, rotate: -1.6 }}
            viewport={VIEWPORT_ONCE}
            transition={{ duration: 1.15, ease: SMOOTH_GLIDE }}
            className="mx-auto w-full max-w-[490px] lg:col-span-5 lg:max-w-none"
          >
            <div className="group rounded-sm border border-[#e7deca] bg-[#fbf7ec] p-3 pb-5 shadow-[0_18px_46px_rgba(24,52,30,0.13)] transition-transform duration-700 hover:rotate-0 sm:p-4 sm:pb-6">
              <div className="relative aspect-[16/10.5] w-full overflow-hidden rounded-[2px] bg-[#e7e2d4]">
                <motion.div
                  style={{ y: hillParallaxY }}
                  className="absolute -bottom-[8%] -top-[8%] inset-x-0"
                >
                  <Image
                    src="/assets/bandarban-hills.jpg"
                    alt={
                      isBangla
                        ? "বান্দরবানের সবুজ পাহাড় ও প্রকৃতি"
                        : "Misty hills of Bandarban, Bangladesh"
                    }
                    fill
                    sizes="(max-width: 1024px) 100vw, 45vw"
                    className="object-cover transition-transform duration-700 ease-out group-hover:scale-105"
                  />
                </motion.div>
                {/* ========Torn-Paper Cream Wave Edge at Bottom of Photo ===========*/}
                <svg
                  aria-hidden="true"
                  viewBox="0 0 400 26"
                  preserveAspectRatio="none"
                  className="pointer-events-none absolute -bottom-px left-0 h-5 w-full"
                >
                  <path
                    d="M0,18 Q55,4 115,15 T230,10 T345,16 L400,10 L400,26 L0,26 Z"
                    fill="#fbf7ec"
                  />
                </svg>
              </div>

              <p className="mt-2 text-center font-playfair text-xl italic font-semibold leading-snug text-[#1b3a21] sm:text-2xl">
                {isBangla ? (
                  <>
                    পাহাড় থেকে,
                    <br />
                    আপনার উজ্জ্বলতায়...
                  </>
                ) : (
                  <>
                    From the Hills,
                    <br />
                    For Your Glow...
                  </>
                )}
              </p>
            </div>
          </motion.div>

          {/*========== Right: Editorial Brand Story ==============*/}
          <ScrollReveal
            direction="up"
            distance={26}
            duration={1.0}
            className="relative z-10 lg:col-span-7"
          >
            <span className="inline-flex items-center gap-1.5 rounded-full border border-[#24452c]/12 bg-[#e8f0dd] px-3.5 py-1 text-[11px] font-bold text-[#1f4424]">
              <Leaf size={12} className="text-[#346530]" />
              <span>{isBangla ? "আমাদের গল্প" : "Our Story"}</span>
            </span>

            <h2 className="mt-3 font-playfair !text-2xl !font-bold leading-tight text-[#162d1b] sm:!text-4xl">
              {isBangla
                ? "প্রকৃতির শিকড়ে গড়া আমাদের পথচলা"
                : "A Journey Rooted in Nature"}
            </h2>

            <p className="mt-4 !text-xs leading-relaxed text-[#465345] sm:!text-[15px] sm:leading-7">
              {isBangla ? (
                <>
                  <strong className="font-semibold text-[#162d1b]">
                    Pure Hill Glow
                  </strong>
                  -এর জন্ম একটি সহজ বিশ্বাস থেকে—প্রকৃতির কাছেই রয়েছে আপনার
                  ত্বকের সেরা যত্ন।{" "}
                  <strong className="font-semibold text-[#162d1b]">
                    বান্দরবানের পাহাড়ি অঞ্চলের
                  </strong>{" "}
                  সমৃদ্ধ ভেষজ ঐতিহ্য এবং{" "}
                  <strong className="font-semibold text-[#162d1b]">
                    মিয়ানমার ও থাইল্যান্ডের
                  </strong>{" "}
                  আসল ও অরিজিনাল স্কিনকেয়ার পণ্য সরাসরি আপনার হাতে পৌঁছে দিতেই
                  আমাদের এই যাত্রা শুরু।
                </>
              ) : (
                <>
                  <strong className="font-semibold text-[#162d1b]">
                    Pure Hill Glow
                  </strong>{" "}
                  was born from a simple belief — nature has the best care for
                  your skin. Inspired by the rich herbal tradition of{" "}
                  <strong className="font-semibold text-[#162d1b]">
                    Bandarban
                  </strong>{" "}
                  and the natural beauty secrets of{" "}
                  <strong className="font-semibold text-[#162d1b]">
                    Myanmar and Thailand
                  </strong>
                  , we started this journey to bring authentic treasures
                  directly to you.
                </>
              )}
            </p>

            <p className="mt-3 !text-xs leading-relaxed text-[#465345] sm:!text-[15px] sm:leading-7">
              {isBangla
                ? "নকলের ভিড়ে আসল পণ্য চেনা আজ কঠিন—তাই প্রতিটি পণ্য আমরা নিজেরা যাচাই করে ভালোবাসা ও যত্নসহকারে আপনার কাছে পৌঁছে দিই, যেন আপনার বিশ্বাস ও সৌন্দর্য দুটোই সুরক্ষিত থাকে।"
                : "What began as a passion for genuine natural skincare has grown into a trusted brand, committed to delivering 100% authentic products with care and love."}
            </p>

            <div className="mt-6">
              <Link
                href="/products"
                className="phg-btn-shine group inline-flex items-center gap-2 rounded-full bg-[#1e4625] px-6 py-3 text-xs font-semibold text-white shadow-[0_10px_24px_rgba(30,70,37,0.22)] transition-all duration-300 hover:-translate-y-0.5 hover:bg-[#143319] sm:text-sm"
              >
                <span>{isBangla ? "আরও জানুন" : "Know More"}</span>
                <ArrowRight
                  size={15}
                  className="transition-transform duration-300 group-hover:translate-x-1"
                />
              </Link>
            </div>
          </ScrollReveal>
        </section>

        {/* =========================================================
            4. WHY CHOOSE PURE HILL GLOW + CALLIGRAPHIC BRAND SLOGAN
        ========================================================= */}
        <section className="relative mt-16 overflow-hidden rounded-[28px] border border-[#dce6cf] bg-[linear-gradient(118deg,#ebf1e1_0%,#e5eed8_56%,#eef3e4_100%)] px-6 py-8 shadow-[0_12px_34px_rgba(24,52,30,0.05)] sm:px-10 sm:py-10 lg:mt-20">
          {/* Subtle Botanical Watermarks */}
          <Leaf
            aria-hidden="true"
            className="phg-float-slow pointer-events-none absolute -right-8 -top-8 h-40 w-40 rotate-[-32deg] text-[#2b542f]/[0.07]"
          />
          <Leaf
            aria-hidden="true"
            className="pointer-events-none absolute bottom-2 right-[30%] h-24 w-24 rotate-[18deg] text-[#2b542f]/[0.06]"
          />

          <div className="relative z-10 grid items-center gap-8 lg:grid-cols-12 lg:gap-10">
            {/* Left: Why Choose Pure Hill Glow */}
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={VIEWPORT_ONCE}
              transition={{ duration: 0.95, ease: SMOOTH_GLIDE }}
              className="lg:col-span-7"
            >
              <span className="inline-flex items-center gap-1.5 rounded-full border border-[#24452c]/12 bg-[#f6f9f0]/90 px-3.5 py-1 text-[11px] font-bold text-[#1f4424]">
                <Leaf size={12} className="text-[#346530]" />
                <span>
                  {isBangla
                    ? "কেন Pure Hill Glow বেছে নেবেন?"
                    : "Why Choose Pure Hill Glow?"}
                </span>
              </span>

              <h2 className="mt-3 font-playfair !text-2xl !font-bold text-[#162d1b] sm:!text-3xl">
                {isBangla
                  ? "কারণ আপনার ত্বক প্রাপ্য সেরা ও আসল যত্ন"
                  : "Because Your Skin Deserves the Best"}
              </h2>

              <p className="mt-2 max-w-lg !text-xs leading-relaxed text-[#485647] sm:!text-sm">
                {isBangla
                  ? "নকলের ভিড়ে, Pure Hill Glow আপনার বিশ্বাস ও সৌন্দর্য নিশ্চিত করে—প্রকৃতির খাঁটি উপাদান ও নিখুঁত মান যাচাইয়ের মাধ্যমে।"
                  : "We bring you the goodness of nature with trusted quality, authentic products, and the care you deserve."}
              </p>

              {/* 4 Clean Icon-Only Micro-Pillars with Hairline Dividers */}
              <div className="mt-6 grid grid-cols-2 gap-y-5 border-t border-[#d0ddbc] pt-5 sm:grid-cols-4 sm:gap-y-0">
                {WHY_ITEMS.map(({ icon: Icon, en, bn }, idx) => (
                  <div
                    key={en}
                    className={`flex flex-col items-center px-2 text-center ${idx > 0 ? "sm:border-l sm:border-[#cad8b5]" : ""
                      }`}
                  >
                    <Icon
                      size={23}
                      strokeWidth={1.75}
                      className="text-[#214b26]"
                    />
                    <span className="mt-2 whitespace-pre-line text-[11.5px] font-bold leading-snug text-[#1a341f] sm:text-xs">
                      {isBangla ? bn : en}
                    </span>
                  </div>
                ))}
              </div>
            </motion.div>

            {/* Right: Direct Calligraphic Brand Promise (No Box, Angled with Brush Underline) */}
            <motion.div
              initial={{ opacity: 0, y: 20, scale: 0.96 }}
              whileInView={{ opacity: 1, y: 0, scale: 1 }}
              viewport={VIEWPORT_ONCE}
              transition={{ duration: 1.05, delay: 0.14, ease: SMOOTH_GLIDE }}
              className="flex flex-col items-center justify-center py-2 text-center lg:col-span-5"
            >
              <div className="-rotate-2">
                <blockquote className="font-playfair text-2xl italic font-bold leading-snug text-[#18381f] sm:text-[28px]">
                  {isBangla ? (
                    <>
                      “আমরা শুধু পণ্য না,
                      <br />
                      আপনার বিশ্বাসও বিক্রি করি।”
                    </>
                  ) : (
                    <>
                      &ldquo;We don&apos;t just sell products —
                      <br />
                      we deliver your trust.&rdquo;
                    </>
                  )}
                </blockquote>

                {/* Hand-Drawn Curved Brush Underline */}
                <svg
                  aria-hidden="true"
                  viewBox="0 0 240 20"
                  className="mx-auto mt-2.5 h-4 w-52 text-[#1d4425]/80"
                  fill="none"
                >
                  <path
                    d="M6 15 C75 3, 165 3, 234 11"
                    stroke="currentColor"
                    strokeWidth="2.8"
                    strokeLinecap="round"
                  />
                </svg>
              </div>
            </motion.div>
          </div>
        </section>
      </div>

      {/* =========================================================
          5. FULL-WIDTH CURVED DEEP-FOREST EDITORIAL CTA BANNER
      ========================================================= */}
      <section className="relative mt-14 overflow-hidden pt-10 sm:mt-16 sm:pt-14">
        {/* Smooth Curved Organic Wave Top Edge */}
        <svg
          aria-hidden="true"
          viewBox="0 0 1440 70"
          preserveAspectRatio="none"
          className="pointer-events-none absolute left-0 top-0 h-11 w-full sm:h-16"
        >
          <path
            d="M0,55 Q360,5 720,30 T1440,22 L1440,70 L0,70 Z"
            fill="#163b1f"
          />
        </svg>

        <div className="relative bg-[linear-gradient(110deg,#13361c_0%,#1b4626_55%,#153b1f_100%)] py-9 text-white sm:py-11">
          {/* Decorative Foliage Silhouettes */}
          <Leaf
            aria-hidden="true"
            className="phg-float-slow pointer-events-none absolute -bottom-6 left-[3%] h-28 w-28 rotate-[32deg] text-white/10"
          />
          <Leaf
            aria-hidden="true"
            className="phg-float-slow pointer-events-none absolute -top-6 right-[26%] h-24 w-24 rotate-[-30deg] text-white/8"
            style={{ animationDelay: "1.6s" }}
          />

          <div className="relative z-10 mx-auto flex max-w-[1280px] flex-col items-center justify-between gap-6 px-4 text-center sm:px-6 md:flex-row">
            <div className="hidden md:block md:w-36" aria-hidden="true" />

            <motion.div
              initial={{ opacity: 0, y: 18 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={VIEWPORT_ONCE}
              transition={{ duration: 0.95, ease: SMOOTH_GLIDE }}
              className="flex flex-col items-center text-center"
            >
              <div className="flex items-center gap-3.5">
                <span className="hidden h-px w-14 bg-white/35 sm:block" />
                <h2 className="font-playfair !text-2xl !font-bold italic text-white sm:!text-3xl">
                  {isBangla
                    ? "প্রাকৃতিকভাবে উজ্জ্বল হোন, সুন্দর থাকুন"
                    : "Glow Naturally, Live Beautifully"}
                </h2>
                <span className="hidden h-px w-14 bg-white/35 sm:block" />
              </div>
              <p className="mt-1.5 text-xs font-medium tracking-wide text-[#e5dec9] sm:text-sm">
                {isBangla
                  ? "Pure Hill Glow-এর সাথে"
                  : "with Pure Hill Glow"}
              </p>
            </motion.div>

            <motion.div
              initial={{ opacity: 0, y: 14 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={VIEWPORT_ONCE}
              transition={{ duration: 0.95, delay: 0.12, ease: SMOOTH_GLIDE }}
            >
              <Link
                href="/products"
                className="phg-btn-shine group inline-flex shrink-0 items-center gap-2 rounded-full bg-[#fffdf8] px-7 py-3 text-xs font-bold text-[#16381e] shadow-md transition-all duration-300 hover:-translate-y-0.5 hover:bg-[#efc477] sm:text-sm"
              >
                <span>{isBangla ? "শপিং করুন" : "Shop Now"}</span>
                <ArrowRight
                  size={15}
                  className="transition-transform duration-300 group-hover:translate-x-1"
                />
              </Link>
            </motion.div>
          </div>
        </div>
      </section>
    </main>
  );
};

export default AboutPage;
