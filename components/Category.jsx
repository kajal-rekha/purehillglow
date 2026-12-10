"use client";

import { motion } from "framer-motion";
import Image from "next/image";
import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import {
  LUXURY_EASE,
  ScrollReveal,
  VIEWPORT_ONCE,
} from "@/components/shared/MotionPrimitives";
import Loading from "./ui/Loading";
import {
  Leaf,
  Droplets,
  Flower2,
  Package,
  FlaskConical,
  CircleDot,
  SprayCan,
  HandHeart,
  ArrowRight,
  ChevronLeft,
  ChevronRight,
} from "lucide-react";
import { Swiper, SwiperSlide } from "swiper/react";
import { useSelector } from "react-redux";
import Error from "./ui/Error";
import "swiper/css";

/* ============ In-Memory Cache for Instant Navigation ============ */
let cachedCategories = null;

const CATEGORY_ICONS = [
  Leaf,
  Droplets,
  Flower2,
  Package,
  FlaskConical,
  CircleDot,
  SprayCan,
  HandHeart,
];

const localized = (value, language) => {
  if (!value) return "";
  if (typeof value === "string") return value;
  return language === "bn" ? value.bn || value.en : value.en || value.bn;
};

const Category = () => {
  const [categories, setCategories] = useState(cachedCategories || []);
  const [loading, setLoading] = useState(!cachedCategories);
  const [error, setError] = useState(null);
  const swiperRef = useRef(null);
  const language = useSelector((state) => state.language.language);
  const isBangla = language === "bn";

  /* ============ Fetch Categories ============ */
  useEffect(() => {
    if (cachedCategories) return;

    const controller = new AbortController();
    fetch("/api/categories", { signal: controller.signal })
      .then((res) => {
        if (!res.ok) throw new Error("Failed to fetch categories");
        return res.json();
      })
      .then((data) => {
        if (Array.isArray(data)) {
          cachedCategories = data;
          setCategories(data);
        }
      })
      .catch((err) => {
        if (err.name !== "AbortError") setError("Failed to load categories.");
      })
      .finally(() => {
        if (!controller.signal.aborted) setLoading(false);
      });

    return () => controller.abort();
  }, []);

  return (
    <section
      id="shop-by-category"
      className="w-full scroll-mt-28 py-10 sm:py-14"
    >
      {loading ? (
        <div className="flex w-full justify-center py-10">
          <Loading />
        </div>
      ) : error ? (
        <div className="flex w-full flex-col items-center justify-center py-10 text-center">
          <Error />
          <p className="mt-2 text-sm text-red">{error}</p>
        </div>
      ) : categories.length === 0 ? (
        <div className="flex w-full items-center justify-center py-10">
          <p className="text-sm text-[#555d4d]">
            {isBangla
              ? "বর্তমানে কোনো ক্যাটাগরি পাওয়া যায়নি।"
              : "No categories available at the moment."}
          </p>
        </div>
      ) : (
        <>
          {/* ============ SECTION HEADER ============ */}
          <ScrollReveal direction="up" distance={20} duration={0.5} className="mb-7 px-4 text-center sm:mb-9">
            <span className="mb-2.5 inline-flex items-center gap-1.5 rounded-full border border-[#406836]/20 bg-[#eef3e3] px-3.5 py-1 text-[11px] font-semibold uppercase tracking-wider text-[#325b29]">
              <Leaf size={13} />
              <span>
                {isBangla ? "প্রাকৃতিক কালেকশন" : "Botanical Collections"}
              </span>
            </span>

            <h2 className="font-playfair !text-2xl !font-bold text-[#1f3823] sm:!text-3xl">
              {isBangla ? "ক্যাটাগরি অনুযায়ী শপ করুন" : "Shop by Category"}
            </h2>

            <p className="mx-auto mt-2 max-w-md !text-xs text-[#636c5b] sm:!text-sm">
              {isBangla
                ? "পাহাড়ি ভেষজ, থানাকা ও প্রাকৃতিক উপাদানে তৈরি প্রতিদিনের স্কিনকেয়ার যত্ন"
                : "Pure Thanaka, herbal care & botanical essentials sourced from Bandarban"}
            </p>
          </ScrollReveal>

          {/* ============ INFINITE LOOP CATEGORY SLIDER ============ */}
          <div className="wrapper relative px-3 sm:px-8 md:px-12">
            <button
              type="button"
              onClick={() => swiperRef.current?.slidePrev()}
              aria-label={isBangla ? "পূর্ববর্তী ক্যাটাগরি" : "Previous categories"}
              className="absolute left-0 top-1/2 z-10 hidden h-10 w-10 -translate-y-1/2 cursor-pointer items-center justify-center rounded-full border border-[#e2dcce] bg-white/95 text-[#243e2a] shadow-md backdrop-blur-sm transition-all hover:scale-105 hover:bg-[#2d4e35] hover:text-white md:flex"
            >
              <ChevronLeft size={20} />
            </button>

            <button
              type="button"
              onClick={() => swiperRef.current?.slideNext()}
              aria-label={isBangla ? "পরবর্তী ক্যাটাগরি" : "Next categories"}
              className="absolute right-0 top-1/2 z-10 hidden h-10 w-10 -translate-y-1/2 cursor-pointer items-center justify-center rounded-full border border-[#e2dcce] bg-white/95 text-[#243e2a] shadow-md backdrop-blur-sm transition-all hover:scale-105 hover:bg-[#2d4e35] hover:text-white md:flex"
            >
              <ChevronRight size={20} />
            </button>

            <Swiper
              className="!py-4 -my-3"
              onSwiper={(swiper) => {
                swiperRef.current = swiper;
              }}
              loop={categories.length > 5}
              rewind={categories.length <= 5}
              spaceBetween={10}
              slidesPerView={1.45}
              breakpoints={{
                340: { slidesPerView: 2, spaceBetween: 10 },
                640: { slidesPerView: 3, spaceBetween: 14 },
                768: { slidesPerView: 3.5, spaceBetween: 16 },
                1024: { slidesPerView: 4, spaceBetween: 18 },
                1280: { slidesPerView: 5, spaceBetween: 20 },
              }}
            >
              {categories.map((category, i) => {
                const CategoryIcon = CATEGORY_ICONS[i % CATEGORY_ICONS.length];
                const catName = localized(category.name, language);

                return (
                  <SwiperSlide key={category._id} className="!h-auto">
                    <motion.div
                      initial={{ opacity: 0, y: 28, scale: 0.94 }}
                      whileInView={{ opacity: 1, y: 0, scale: 1 }}
                      viewport={VIEWPORT_ONCE}
                      transition={{
                        duration: 0.85,
                        delay: Math.min(i, 5) * 0.11,
                        ease: LUXURY_EASE,
                      }}
                      className="h-full"
                    >
                      <Link
                        href={`/products?category=${category._id}`}
                        className="group relative flex h-full flex-col overflow-hidden rounded-2xl border border-[#e6decb] bg-[#fffdf8] p-2.5 shadow-[0_4px_16px_rgba(33,59,28,0.04)] transition-all duration-300 hover:border-[#678f56] hover:shadow-[0_12px_28px_rgba(33,59,28,0.12)] sm:p-3"
                      >
                        {/* ============ Category Product Thumbnail with Unified Botanical Backdrop ============ */}
                        <div className="relative aspect-square w-full overflow-hidden rounded-xl border border-[#dde6cf] bg-gradient-to-b from-[#f5f8ef] via-[#edf3e3] to-[#e3ecd5] p-2.5 [clip-path:inset(0_round_0.75rem)] sm:p-3">
                          <motion.div
                            initial={{ scale: 0.92, opacity: 0 }}
                            whileInView={{ scale: 1, opacity: 1 }}
                            viewport={VIEWPORT_ONCE}
                            transition={{
                              duration: 0.65,
                              delay: Math.min(i, 5) * 0.07 + 0.08,
                              ease: LUXURY_EASE,
                            }}
                            className="relative h-full w-full overflow-hidden rounded-lg"
                          >
                            <Image
                              src={category.image}
                              alt={catName || "Category"}
                              fill
                              sizes="(max-width: 640px) 45vw, (max-width: 768px) 30vw, (max-width: 1280px) 22vw, 18vw"
                              className="object-contain object-center mix-blend-multiply transition-transform duration-300 ease-out group-hover:scale-105"
                            />
                          </motion.div>

                          {/* ============ Corner Icon Badge ============ */}
                          <span className="absolute right-2 top-2 z-10 flex h-7 w-7 items-center justify-center rounded-full border border-[#e3ebd6] bg-white/95 text-[#2c5224] shadow-xs backdrop-blur-xs transition-transform duration-300 group-hover:scale-110">
                            <CategoryIcon size={14} strokeWidth={2} />
                          </span>
                        </div>

                        {/* ============ Category Title & Action ============ */}
                        <div className="mt-3 flex flex-1 flex-col justify-between text-center">
                          <h3 className="line-clamp-1 !text-xs !font-bold text-[#1f3823] transition-colors group-hover:text-[#285a21] sm:!text-sm">
                            <span className="phg-underline-slide">{catName}</span>
                          </h3>

                          <div className="mt-1 flex items-center justify-center gap-1 text-[11px] font-semibold text-[#66725e] transition group-hover:text-[#285a21]">
                            <span>{isBangla ? "কালেকশন দেখুন" : "Explore"}</span>
                            <ArrowRight
                              size={11}
                              className="transition-transform duration-300 group-hover:translate-x-1.5"
                            />
                          </div>
                        </div>
                      </Link>
                    </motion.div>
                  </SwiperSlide>
                );
              })}
            </Swiper>
          </div>
        </>
      )}
    </section>
  );
};

export default Category;
