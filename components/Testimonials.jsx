"use client";

import axios from "axios";
import { motion } from "framer-motion";
import {
  BadgeCheck,
  ChevronLeft,
  ChevronRight,
  Leaf,
  MapPin,
  MessageSquareQuote,
  Quote,
  Star,
} from "lucide-react";
import Link from "next/link";
import { useEffect, useMemo, useRef, useState } from "react";
import { useSelector } from "react-redux";
import { Swiper, SwiperSlide } from "swiper/react";
import { LUXURY_EASE, VIEWPORT_ONCE } from "@/components/shared/MotionPrimitives";
import "swiper/css";

const fallbackTestimonials = {
  en: [
    {
      _id: "starter-1",
      comment:
        "The products feel wonderfully gentle on my skin, and I love knowing they are authentic botanical skincare sourced straight from Bandarban.",
      name: "Tamla Jannat",
      location: "Chattogram",
      productName: "Natural Thanaka Care",
      rating: 5,
      verified: true,
    },
    {
      _id: "starter-2",
      comment:
        "I tried the Win Win Thanaka Cake and really loved the cooling, fresh feeling after every use. My skin looks noticeably brighter and calmer.",
      name: "Marma Sweety",
      location: "Bandarban",
      productName: "Win Win Thanaka Cake",
      rating: 5,
      verified: true,
    },
    {
      _id: "starter-3",
      comment:
        "Authentic products, careful packaging, and super smooth Cash on Delivery. Truly my favorite place for original Burmese & Thai skincare.",
      name: "Sadia Afrin",
      location: "Dhaka",
      productName: "Thai Herbal Soap Collection",
      rating: 5,
      verified: true,
    },
    {
      _id: "starter-4",
      comment:
        "The Arché Pearl Cream and Shwe Pyi Nann lotion are 100% genuine. Delivery to Sylhet was fast and everything arrived safely sealed.",
      name: "Nusrat Jahan",
      location: "Sylhet",
      productName: "Arché Pearl Cream",
      rating: 5,
      verified: true,
    },
  ],
  bn: [
    {
      _id: "starter-1",
      comment:
        "পণ্যগুলো ত্বকে বেশ কোমল লাগে, আর বান্দরবান থেকে সরাসরি সংগৃহীত আসল প্রাকৃতিক স্কিনকেয়ার পেয়ে আমি খুবই সন্তুষ্ট।",
      name: "তামলা জান্নাত",
      location: "চট্টগ্রাম",
      productName: "ন্যাচারাল থানাকা কেয়ার",
      rating: 5,
      verified: true,
    },
    {
      _id: "starter-2",
      comment:
        "উইন উইন থানাকা কেক ব্যবহার করে দারুণ লেগেছে। ব্যবহারের পর ত্বকে বেশ সতেজ ও শীতল অনুভূতি হয় এবং কালচে ভাবও কমেছে।",
      name: "মারমা সুইটি",
      location: "বান্দরবান",
      productName: "উইন উইন থানাকা কেক",
      rating: 5,
      verified: true,
    },
    {
      _id: "starter-3",
      comment:
        "১০০% অরিজিনাল পণ্য, সুন্দর প্যাকেজিং আর ঝামেলাহীন ক্যাশ অন ডেলিভারি। খাঁটি বার্মিজ ও থাই স্কিনকেয়ারের জন্য সেরা ঠিকানা।",
      name: "সাদিয়া আফরিন",
      location: "ঢাকা",
      productName: "থাই হারবাল সাবান সংগ্রহ",
      rating: 5,
      verified: true,
    },
    {
      _id: "starter-4",
      comment:
        "আর্চে পার্ল ক্রিম আর শুয়ে পি নান লোশন দুটোই একদম আসল। সিলেটে খুব দ্রুত ডেলিভারি পেয়েছি এবং প্যাকেজিংও চমৎকার ছিল।",
      name: "নুসরাত জাহান",
      location: "সিলেট",
      productName: "আর্চে পার্ল ক্রিম",
      rating: 5,
      verified: true,
    },
  ],
};

const getInitials = (name = "") => {
  const parts = String(name).trim().split(/\s+/).filter(Boolean);
  if (parts.length === 0) return "PH";
  if (parts.length === 1) return parts[0].slice(0, 2).toUpperCase();
  return (parts[0][0] + parts[parts.length - 1][0]).toUpperCase();
};

const getReviewField = (review, field, language) => {
  const lang = language === "bn" ? "bn" : "en";
  return review?.translations?.[lang]?.[field] || review?.[field] || "";
};

const Testimonials = () => {
  const language = useSelector((state) => state.language.language);
  const isBangla = language === "bn";
  const swiperRef = useRef(null);

  const [dbReviews, setDbReviews] = useState([]);

  useEffect(() => {
    let active = true;
    axios
      .get("/api/reviews")
      .then(({ data }) => {
        if (active && Array.isArray(data)) {
          setDbReviews(data);
        }
      })
      .catch(() => { });
    return () => {
      active = false;
    };
  }, []);

  const displayedReviews = useMemo(() => {
    const starter = fallbackTestimonials[language] || fallbackTestimonials.en;
    return dbReviews.length >= 4
      ? dbReviews
      : [...dbReviews, ...starter.slice(0, Math.max(0, 4 - dbReviews.length))];
  }, [dbReviews, language]);

  const formatDate = (dateStr) => {
    if (!dateStr) return "";
    try {
      return new Date(dateStr).toLocaleDateString(isBangla ? "bn-BD" : "en-BD", {
        day: "numeric",
        month: "short",
        year: "numeric",
      });
    } catch {
      return "";
    }
  };

  return (
    <section
      id="customer-reviews"
      className="relative w-full overflow-hidden bg-gradient-to-b from-[#faf6ee] via-[#fffdf8] to-[#faf6ee] py-12 sm:py-16"
    >
      {/* ============ Subtle Ambient Botanical Glow ============ */}
      <div className="pointer-events-none absolute -left-20 top-1/2 h-64 w-64 -translate-y-1/2 rounded-full bg-[#dce8d4]/35 blur-3xl" />
      <div className="pointer-events-none absolute -right-20 top-1/3 h-64 w-64 -translate-y-1/2 rounded-full bg-[#ebd9b4]/35 blur-3xl" />

      <div className="wrapper relative z-10 px-4">
        {/* ============ Editorial Section Header ============ */}
        <div className="mx-auto mb-9 max-w-xl text-center sm:mb-11">
          <span className="mb-2.5 inline-flex items-center gap-1.5 rounded-full border border-[#24452c]/15 bg-white px-3.5 py-1 text-[10px] font-bold uppercase tracking-[0.14em] text-[#24452c] shadow-2xs">
            <MessageSquareQuote size={12} className="text-[#b8893b]" />
            <span>{isBangla ? "গ্রাহকদের অভিজ্ঞতা" : "Customer Stories"}</span>
          </span>

          <h2 className="font-playfair !text-2xl !font-bold text-[#162d1b] sm:!text-3xl">
            {isBangla ? "আমাদের গ্রাহকেরা যা বলেন" : "What Our Customers Say"}
          </h2>

          <div className="mt-2.5 flex items-center justify-center gap-2">
            <span className="h-[2px] w-9 rounded-full bg-[#c49a4c]" />
            <Leaf size={13} className="text-[#3f6b36]" />
            <span className="h-[2px] w-9 rounded-full bg-[#c49a4c]" />
          </div>

          <p className="mt-2.5 !text-xs text-[#606c5d] sm:!text-sm">
            {isBangla
              ? "খাঁটি পাহাড়ি ও ভেষজ স্কিনকেয়ার ব্যবহার করে আমাদের গ্রাহকদের ভালোবাসার অনুভূতি"
              : "Real stories from skincare lovers enjoying authentic hill botanicals across Bangladesh"}
          </p>
        </div>

        {/* ============ Editorial Review Slider with Left/Right Arrows ============ */}
        <div className="relative md:px-12">
          <button
            type="button"
            onClick={() => swiperRef.current?.slidePrev()}
            aria-label={isBangla ? "পূর্ববর্তী রিভিউ" : "Previous reviews"}
            className="absolute left-0 top-1/2 z-10 hidden h-10 w-10 -translate-y-1/2 cursor-pointer items-center justify-center rounded-full border border-[#e2dcce] bg-white/95 text-[#243e2a] shadow-md backdrop-blur-sm transition-all hover:scale-105 hover:bg-[#2d4e35] hover:text-white md:flex"
          >
            <ChevronLeft size={20} />
          </button>

          <button
            type="button"
            onClick={() => swiperRef.current?.slideNext()}
            aria-label={isBangla ? "পরবর্তী রিভিউ" : "Next reviews"}
            className="absolute right-0 top-1/2 z-10 hidden h-10 w-10 -translate-y-1/2 cursor-pointer items-center justify-center rounded-full border border-[#e2dcce] bg-white/95 text-[#243e2a] shadow-md backdrop-blur-sm transition-all hover:scale-105 hover:bg-[#2d4e35] hover:text-white md:flex"
          >
            <ChevronRight size={20} />
          </button>

          <Swiper
            className="!py-4 -my-3"
            onSwiper={(swiper) => {
              swiperRef.current = swiper;
            }}
            loop={displayedReviews.length > 3}
            rewind={displayedReviews.length <= 3}
            spaceBetween={14}
            slidesPerView={1.12}
            breakpoints={{
              480: { slidesPerView: 1.35, spaceBetween: 16 },
              640: { slidesPerView: 2, spaceBetween: 16 },
              1024: { slidesPerView: 3, spaceBetween: 20 },
            }}
          >
            {displayedReviews.map((review, cardIdx) => {
              const ratingValue = Math.min(5, Math.max(1, Number(review.rating) || 5));
              const reviewDate = formatDate(review.createdAt);
              const displayTitle = getReviewField(review, "title", language);
              const displayComment = getReviewField(review, "comment", language);
              const displayProductName = getReviewField(review, "productName", language);
              const displayLocation =
                getReviewField(review, "location", language) ||
                (isBangla ? "বাংলাদেশ" : "Bangladesh");

              return (
                <SwiperSlide key={review._id} className="!h-auto">
                  <motion.div
                    initial={{ opacity: 0, y: 30 }}
                    whileInView={{ opacity: 1, y: 0 }}
                    viewport={VIEWPORT_ONCE}
                    transition={{
                      duration: 0.85,
                      delay: Math.min(cardIdx, 3) * 0.13,
                      ease: LUXURY_EASE,
                    }}
                    className="h-full"
                  >
                  <article className="group relative flex h-full flex-col overflow-hidden rounded-3xl border border-[#e9e0cf] bg-white p-5 shadow-[0_12px_34px_rgba(24,52,30,0.05)] transition-all duration-300 hover:border-[#c8d5bf] hover:shadow-[0_18px_42px_rgba(24,52,30,0.1)] sm:p-6">
                    {/* Top Row: Quote Badge + Stars */}
                    <div className="mb-4 flex items-center justify-between gap-2">
                      <motion.span
                        initial={{ opacity: 0, scale: 0.78 }}
                        whileInView={{ opacity: 1, scale: 1 }}
                        viewport={VIEWPORT_ONCE}
                        transition={{
                          duration: 0.45,
                          delay: Math.min(cardIdx, 3) * 0.08 + 0.1,
                          ease: LUXURY_EASE,
                        }}
                        className="flex h-10 w-10 items-center justify-center rounded-2xl bg-[#f7f2e5] text-[#b8893b] transition-all duration-300 group-hover:scale-110 group-hover:bg-[#1e3f25] group-hover:text-[#efc477]"
                      >
                        <Quote size={18} />
                      </motion.span>

                      <div
                        className="flex items-center gap-0.5 text-[#d4a03a]"
                        aria-label={
                          isBangla
                            ? `৫ এর মধ্যে ${ratingValue} স্টার`
                            : `${ratingValue} out of 5 stars`
                        }
                      >
                        {Array.from({ length: 5 }, (_, index) => (
                          <motion.span
                            key={index}
                            initial={{ opacity: 0, scale: 0.5 }}
                            whileInView={{ opacity: 1, scale: 1 }}
                            viewport={VIEWPORT_ONCE}
                            transition={{
                              duration: 0.3,
                              delay: Math.min(cardIdx, 3) * 0.08 + 0.12 + index * 0.06,
                              ease: LUXURY_EASE,
                            }}
                          >
                            <Star
                              size={13}
                              fill={index < ratingValue ? "currentColor" : "none"}
                              className={index < ratingValue ? "text-[#d4a03a]" : "text-[#e0d8c8]"}
                              strokeWidth={1.3}
                            />
                          </motion.span>
                        ))}
                      </div>
                    </div>

                    {/* Optional Review Title */}
                    {displayTitle && (
                      <h3 className="mb-1.5 text-left text-sm font-bold text-[#162d1b]">
                        {displayTitle}
                      </h3>
                    )}

                    {/* Quote Body */}
                    <p className="flex-1 text-left !text-[13px] leading-relaxed text-[#3a4739] sm:!text-sm sm:leading-7">
                      &ldquo;{displayComment}&rdquo;
                    </p>

                    {/* Purchased Product Tag */}
                    {displayProductName && (
                      <div className="mt-4">
                        {review.product_id ? (
                          <Link
                            href={`/products/${review.product_id}`}
                            className="inline-flex max-w-full items-center gap-1.5 rounded-full border border-[#dce6d5] bg-[#f4f8f1] px-3 py-1 text-[10px] font-semibold text-[#1e4326] transition hover:border-[#24452c]/35 hover:bg-[#e7f1e1]"
                          >
                            <Leaf size={10} className="shrink-0 text-[#45723c]" />
                            <span className="truncate">{displayProductName}</span>
                          </Link>
                        ) : (
                          <span className="inline-flex max-w-full items-center gap-1.5 rounded-full border border-[#dce6d5] bg-[#f4f8f1] px-3 py-1 text-[10px] font-semibold text-[#1e4326]">
                            <Leaf size={10} className="shrink-0 text-[#45723c]" />
                            <span className="truncate">{displayProductName}</span>
                          </span>
                        )}
                      </div>
                    )}

                    {/* Reviewer Footer */}
                    <div className="mt-5 flex items-center justify-between gap-2.5 border-t border-[#f0e9db] pt-4">
                      <div className="flex min-w-0 items-center gap-2.5 sm:gap-3">
                        <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-gradient-to-br from-[#1e3f25] to-[#34613b] font-playfair text-xs font-bold text-[#f4d799] shadow-xs sm:h-10 sm:w-10">
                          {getInitials(review.name)}
                        </span>
                        <div className="min-w-0">
                          <p className="truncate !text-xs font-bold text-[#162d1b] sm:!text-[13px]">
                            {review.name}
                          </p>
                          <p className="mt-0.5 inline-flex max-w-full items-center gap-1 !text-[11px] text-[#6d7769]">
                            <MapPin size={10} className="shrink-0 text-[#8a9486]" />
                            <span className="truncate">{displayLocation}</span>
                            {reviewDate && (
                              <span className="shrink-0 text-[#a0a89d]">· {reviewDate}</span>
                            )}
                          </p>
                        </div>
                      </div>

                      {review.verified !== false && (
                        <span className="inline-flex shrink-0 items-center gap-1 rounded-full bg-[#eef4e8] px-2.5 py-1 text-[10px] font-semibold text-[#234d2c]">
                          <BadgeCheck size={12} className="text-[#2f6b3a]" />
                          {isBangla ? "ভেরিফায়েড" : "Verified"}
                        </span>
                      )}
                    </div>
                  </article>
                  </motion.div>
                </SwiperSlide>
              );
            })}
          </Swiper>
        </div>
      </div>
    </section>
  );
};

export default Testimonials;
