"use client";

import axios from "axios";
import { AnimatePresence, motion } from "framer-motion";
import { LUXURY_EASE, VIEWPORT_ONCE } from "@/components/shared/MotionPrimitives";
import Loading from "@/components/ui/Loading";
import { BadgeCheck, MapPin, Star } from "lucide-react";
import { useEffect, useMemo, useState } from "react";
import toast from "react-hot-toast";
import { useSelector } from "react-redux";

const RATING_OPTIONS = [
  {
    value: 5,
    en: "5 Stars - Excellent Natural Quality",
    bn: "৫ স্টার - অসাধারণ ও খাঁটি কোয়ালিটি",
  },
  {
    value: 4,
    en: "4 Stars - Very Good Product",
    bn: "৪ স্টার - খুবই ভালো পণ্য",
  },
  {
    value: 3,
    en: "3 Stars - Good & Satisfactory",
    bn: "৩ স্টার - মোটামুটি ভালো",
  },
  {
    value: 2,
    en: "2 Stars - Could Be Better",
    bn: "২ স্টার - আরও ভালো হতে পারত",
  },
  {
    value: 1,
    en: "1 Star - Not Satisfied",
    bn: "১ স্টার - সন্তুষ্ট নই",
  },
];

const getInitials = (name = "") => {
  const parts = String(name).trim().split(/\s+/).filter(Boolean);
  if (parts.length === 0) return "PH";
  if (parts.length === 1) return parts[0].slice(0, 2).toUpperCase();
  return (parts[0][0] + parts[parts.length - 1][0]).toUpperCase();
};

const localized = (value, language) => {
  if (typeof value === "string") return value;
  return language === "bn" ? value?.bn || value?.en || "" : value?.en || value?.bn || "";
};

const getReviewField = (review, field, language) => {
  const lang = language === "bn" ? "bn" : "en";
  return review?.translations?.[lang]?.[field] || review?.[field] || "";
};

export default function ProductReviews({ product }) {
  const language = useSelector((state) => state.language?.language);
  const user = useSelector((state) => state.auth?.userAndToken?.user);
  const isBangla = language === "bn";

  const productId = product?._id;
  const productDisplayName = localized(product?.name, language);

  const [reviews, setReviews] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showAll, setShowAll] = useState(false);
  const [showForm, setShowForm] = useState(false);
  const [submitting, setSubmitting] = useState(false);

  const [formData, setFormData] = useState({
    rating: 5,
    name: "",
    location: "",
    title: "",
    comment: "",
  });

  useEffect(() => {
    if (user?.username && !formData.name) {
      setFormData((prev) => ({ ...prev, name: user.username }));
    }
  }, [user?.username, formData.name]);

  useEffect(() => {
    if (!productId) return;
    let active = true;
    setLoading(true);
    axios
      .get(`/api/reviews?product_id=${productId}`)
      .then(({ data }) => {
        if (active && Array.isArray(data)) {
          setReviews(data);
        }
      })
      .catch(() => {})
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
  }, [productId]);

  const averageRating = useMemo(() => {
    if (reviews.length === 0) return 0;
    const sum = reviews.reduce((acc, r) => acc + (Number(r.rating) || 5), 0);
    return (sum / reviews.length).toFixed(1);
  }, [reviews]);

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!formData.name.trim() || formData.name.trim().length < 2) {
      toast.error(isBangla ? "অনুগ্রহ করে আপনার নাম লিখুন" : "Please enter your name");
      return;
    }
    if (!formData.comment.trim() || formData.comment.trim().length < 5) {
      toast.error(
        isBangla
          ? "অনুগ্রহ করে অন্তত ৫ অক্ষরের বিস্তারিত মতামত লিখুন"
          : "Please write a review (at least 5 characters)"
      );
      return;
    }

    setSubmitting(true);
    try {
      const { data } = await axios.post("/api/reviews", {
        name: formData.name.trim(),
        location: formData.location.trim() || (isBangla ? "বাংলাদেশ" : "Bangladesh"),
        product_id: productId,
        productName: product?.name?.en || productDisplayName || "",
        productNameEn: product?.name?.en || "",
        productNameBn: product?.name?.bn || "",
        rating: Number(formData.rating) || 5,
        title: formData.title.trim(),
        comment: formData.comment.trim(),
      });

      if (data?.data) {
        setReviews((prev) => [data.data, ...prev]);
      }

      toast.success(
        isBangla
          ? "ধন্যবাদ! আপনার রিভিউটি সফলভাবে জমা হয়েছে।"
          : "Thank you! Your review has been published."
      );

      setFormData({
        rating: 5,
        name: user?.username || "",
        location: "",
        title: "",
        comment: "",
      });
      setShowForm(false);
    } catch (error) {
      toast.error(
        error?.response?.data?.error ||
          (isBangla ? "রিভিউ জমা দেওয়া যায়নি, আবার চেষ্টা করুন" : "Failed to submit review")
      );
    } finally {
      setSubmitting(false);
    }
  };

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
      id="product-reviews"
      className="mt-12 rounded-3xl border border-[#e7dfd0] bg-white p-6 shadow-[0_12px_34px_rgba(24,52,30,0.04)] sm:p-8"
    >
      {/* ============ Header Row ============ */}
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <div className="flex flex-wrap items-center gap-3">
            <h2 className="font-playfair text-2xl font-bold tracking-tight text-[#162d1b] sm:text-3xl">
              {isBangla ? "গ্রাহকদের রিভিউ ও রেটিং" : "Customer Reviews & Ratings"}
            </h2>
            {reviews.length > 0 && (
              <span className="inline-flex items-center gap-1 rounded-full border border-[#e6d7b7] bg-[#fbf6ea] px-3 py-1 text-xs font-bold text-[#8a6420]">
                <Star size={12} fill="currentColor" className="text-[#d4a03a]" />
                <span>{averageRating}</span>
                <span className="font-normal text-[#6f7b6d]">
                  ({reviews.length})
                </span>
              </span>
            )}
          </div>
          <p className="mt-1 text-xs text-[#606c5d] sm:text-sm">
            {isBangla
              ? "পিওর হিল গ্লো থেকে কেনা যাচাইকৃত ক্রেতাদের বাস্তব প্রতিক্রিয়া"
              : "Real feedback from verified Pure Hill Glow customers"}
          </p>
        </div>

        <button
          type="button"
          onClick={() => setShowForm((prev) => !prev)}
          className="inline-flex w-fit shrink-0 cursor-pointer items-center justify-center rounded-xl bg-[#234d2c] px-5 py-2.5 text-xs font-semibold text-white shadow-xs transition hover:bg-[#193820] sm:text-sm"
        >
          {showForm
            ? isBangla
              ? "বাতিল"
              : "Cancel"
            : isBangla
            ? "রিভিউ লিখুন"
            : "Write a Review"}
        </button>
      </div>

      {/* ============ Divider ============ */}
      <hr className="my-6 border-[#ece4d5]" />

      {/* ============ Collapsible Review Form (Smooth Height + Opacity) ============ */}
      <AnimatePresence initial={false}>
        {showForm && (
          <motion.div
            key="review-form"
            initial={{ height: 0, opacity: 0 }}
            animate={{ height: "auto", opacity: 1 }}
            exit={{ height: 0, opacity: 0 }}
            transition={{ duration: 0.42, ease: LUXURY_EASE }}
            className="overflow-hidden"
          >
            <div className="mb-8 rounded-2xl border border-[#ebe3d3] bg-[#fdfbf7] p-5 sm:p-6">
          <h3 className="text-base font-bold text-[#162d1b] sm:text-lg">
            {isBangla
              ? "আপনার অভিজ্ঞতা ও মতামত জানান"
              : "Share Your Experience & Feedback"}
          </h3>

          <form onSubmit={handleSubmit} className="mt-4 space-y-4">
            {/* Rating Dropdown + Live Stars */}
            <div>
              <label className="mb-1.5 block text-xs font-semibold text-[#1e3f25]">
                {isBangla ? "রেটিং" : "Rating"}
              </label>
              <div className="flex flex-wrap items-center gap-3">
                <select
                  value={formData.rating}
                  onChange={(e) =>
                    setFormData((prev) => ({
                      ...prev,
                      rating: Number(e.target.value),
                    }))
                  }
                  className="w-full max-w-xs cursor-pointer rounded-xl border border-[#dfd6c3] bg-white px-3.5 py-2.5 text-xs font-medium text-[#162d1b] outline-none transition focus:border-[#234d2c]"
                >
                  {RATING_OPTIONS.map((opt) => (
                    <option key={opt.value} value={opt.value}>
                      {isBangla ? opt.bn : opt.en}
                    </option>
                  ))}
                </select>

                <div className="flex items-center gap-1">
                  {[1, 2, 3, 4, 5].map((star) => (
                    <button
                      key={star}
                      type="button"
                      onClick={() =>
                        setFormData((prev) => ({ ...prev, rating: star }))
                      }
                      aria-label={`${star} star`}
                      className="cursor-pointer p-0.5 transition-transform hover:scale-110"
                    >
                      <Star
                        size={18}
                        fill={star <= formData.rating ? "currentColor" : "none"}
                        className={
                          star <= formData.rating
                            ? "text-[#d4a03a]"
                            : "text-[#d9d2c3]"
                        }
                      />
                    </button>
                  ))}
                </div>
              </div>
            </div>

            {/* Name + City */}
            <div className="grid gap-4 sm:grid-cols-2">
              <div>
                <label className="mb-1.5 block text-xs font-semibold text-[#1e3f25]">
                  {isBangla ? "আপনার নাম *" : "Your Name *"}
                </label>
                <input
                  type="text"
                  required
                  maxLength={100}
                  value={formData.name}
                  onChange={(e) =>
                    setFormData((prev) => ({ ...prev, name: e.target.value }))
                  }
                  placeholder={isBangla ? "যেমন: সাদিয়া আফরিন" : "e.g. Sadia Afrin"}
                  className="w-full rounded-xl border border-[#dfd6c3] bg-white px-3.5 py-2.5 text-xs text-[#162d1b] placeholder:text-[#969f92] outline-none transition focus:border-[#234d2c]"
                />
              </div>

              <div>
                <label className="mb-1.5 block text-xs font-semibold text-[#1e3f25]">
                  {isBangla ? "শহর / জেলা" : "City / Location"}
                </label>
                <input
                  type="text"
                  maxLength={80}
                  value={formData.location}
                  onChange={(e) =>
                    setFormData((prev) => ({ ...prev, location: e.target.value }))
                  }
                  placeholder={
                    isBangla ? "যেমন: ঢাকা, চট্টগ্রাম, বান্দরবান" : "e.g. Dhaka, Chattogram"
                  }
                  className="w-full rounded-xl border border-[#dfd6c3] bg-white px-3.5 py-2.5 text-xs text-[#162d1b] placeholder:text-[#969f92] outline-none transition focus:border-[#234d2c]"
                />
              </div>
            </div>

            {/* Review Title */}
            <div>
              <label className="mb-1.5 block text-xs font-semibold text-[#1e3f25]">
                {isBangla ? "রিভিউ শিরোনাম" : "Review Title"}
              </label>
              <input
                type="text"
                maxLength={140}
                value={formData.title}
                onChange={(e) =>
                  setFormData((prev) => ({ ...prev, title: e.target.value }))
                }
                placeholder={
                  isBangla
                    ? "যেমন: চমৎকার কোয়ালিটি ও ত্বকে দারুণ মানিয়েছে"
                    : "e.g. Authentic quality & gentle on skin"
                }
                className="w-full rounded-xl border border-[#dfd6c3] bg-white px-3.5 py-2.5 text-xs text-[#162d1b] placeholder:text-[#969f92] outline-none transition focus:border-[#234d2c]"
              />
            </div>

            {/* Detailed Review */}
            <div>
              <label className="mb-1.5 block text-xs font-semibold text-[#1e3f25]">
                {isBangla ? "বিস্তারিত মতামত *" : "Detailed Review *"}
              </label>
              <textarea
                rows={4}
                required
                maxLength={1500}
                value={formData.comment}
                onChange={(e) =>
                  setFormData((prev) => ({ ...prev, comment: e.target.value }))
                }
                placeholder={
                  isBangla
                    ? "পণ্যের কোয়ালিটি, ব্যবহারের অভিজ্ঞতা বা ডেলিভারি সম্পর্কে লিখুন..."
                    : "Write about the product quality, skincare results, or delivery experience..."
                }
                className="w-full resize-none rounded-xl border border-[#dfd6c3] bg-white px-3.5 py-2.5 text-xs leading-relaxed text-[#162d1b] placeholder:text-[#969f92] outline-none transition focus:border-[#234d2c]"
              />
            </div>

            <div>
              <button
                type="submit"
                disabled={submitting}
                className="inline-flex cursor-pointer items-center gap-2 rounded-xl bg-[#234d2c] px-6 py-2.5 text-xs font-semibold text-white shadow-xs transition hover:bg-[#193820] disabled:cursor-not-allowed disabled:opacity-60 sm:text-sm"
              >
                {submitting && <Loading isLoading={submitting} size={14} color="#ffffff" />}
                <span>
                  {submitting
                    ? isBangla
                      ? "জমা হচ্ছে..."
                      : "Submitting..."
                    : isBangla
                    ? "রিভিউ জমা দিন"
                    : "Submit Review"}
                </span>
              </button>
            </div>
          </form>
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* ============ Reviews List or Empty Prompt ============ */}
      {loading ? (
        <div className="flex items-center gap-2.5 py-4 text-xs text-[#6d7769]">
          <Loading size={18} />
          <span>{isBangla ? "রিভিউ লোড হচ্ছে..." : "Loading reviews..."}</span>
        </div>
      ) : reviews.length === 0 ? (
        <p className="py-2 text-sm italic text-[#637060]">
          {isBangla
            ? "এই পণ্যটিতে এখনো কোনো রিভিউ নেই। প্রথম রিভিউ দিয়ে আপনার অভিজ্ঞতা শেয়ার করুন!"
            : "No reviews for this product yet. Be the first to share your experience!"}
        </p>
      ) : (
        <div>
          <ul className="divide-y divide-[#efe7d8]">
            {(showAll ? reviews : reviews.slice(0, 5)).map((review, rIdx) => {
              const ratingValue = Math.min(5, Math.max(1, Number(review.rating) || 5));
              const dateStr = formatDate(review.createdAt);
              const displayTitle = getReviewField(review, "title", language);
              const displayComment = getReviewField(review, "comment", language);
              const displayLocation =
                getReviewField(review, "location", language) ||
                (isBangla ? "বাংলাদেশ" : "Bangladesh");

              return (
                <motion.li
                  key={review._id}
                  initial={{ opacity: 0, y: 20 }}
                  whileInView={{ opacity: 1, y: 0 }}
                  viewport={VIEWPORT_ONCE}
                  transition={{
                    duration: 0.75,
                    delay: Math.min(rIdx, 4) * 0.1,
                    ease: LUXURY_EASE,
                  }}
                  className="py-5 first:pt-1 last:pb-1"
                >
                  {/* Top Row: Reviewer Info + Stars & Date */}
                  <div className="flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-between">
                    <div className="flex min-w-0 items-center gap-3">
                      <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-gradient-to-br from-[#1e3f25] to-[#34613b] font-playfair text-xs font-bold text-[#f4d799]">
                        {getInitials(review.name)}
                      </span>
                      <div className="min-w-0">
                        <div className="flex flex-wrap items-center gap-2">
                          <p className="truncate text-sm font-bold text-[#162d1b]">
                            {review.name}
                          </p>
                          {review.verified !== false && (
                            <span className="inline-flex shrink-0 items-center gap-1 rounded-full bg-[#eef4e8] px-2 py-0.5 text-[10px] font-semibold text-[#234d2c]">
                              <BadgeCheck size={11} className="text-[#2f6b3a]" />
                              {isBangla ? "ভেরিফায়েড ক্রেতা" : "Verified Buyer"}
                            </span>
                          )}
                        </div>
                        <p className="mt-0.5 inline-flex items-center gap-1 text-[11px] text-[#6d7769]">
                          <MapPin size={10} />
                          <span>{displayLocation}</span>
                        </p>
                      </div>
                    </div>

                    <div className="flex items-center gap-2.5 sm:flex-col sm:items-end sm:gap-1">
                      <div className="flex items-center gap-0.5 text-[#d4a03a]">
                        {Array.from({ length: 5 }, (_, idx) => (
                          <Star
                            key={idx}
                            size={14}
                            fill={idx < ratingValue ? "currentColor" : "none"}
                            className={
                              idx < ratingValue ? "text-[#d4a03a]" : "text-[#e0d8c8]"
                            }
                          />
                        ))}
                      </div>
                      {dateStr && (
                        <span className="text-[11px] text-[#7c8679]">{dateStr}</span>
                      )}
                    </div>
                  </div>

                  {/* Review Title & Comment */}
                  <div className="mt-3 sm:pl-12">
                    {displayTitle && (
                      <h4 className="text-sm font-bold text-[#162d1b]">
                        {displayTitle}
                      </h4>
                    )}
                    <p className="mt-1 text-xs leading-relaxed text-[#3d4a3c] sm:text-sm">
                      {displayComment}
                    </p>
                  </div>
                </motion.li>
              );
            })}
          </ul>

          {reviews.length > 5 && (
            <div className="mt-4 flex justify-center border-t border-[#efe7d8] pt-4">
              <button
                type="button"
                onClick={() => setShowAll((prev) => !prev)}
                className="cursor-pointer rounded-full border border-[#d6ccb7] bg-[#fcfaf5] px-5 py-2 text-xs font-semibold text-[#1e3f25] transition hover:border-[#1e3f25] hover:bg-white"
              >
                {showAll
                  ? isBangla
                    ? "কম দেখুন"
                    : "Show Fewer Reviews"
                  : isBangla
                  ? `সব রিভিউ দেখুন (${reviews.length})`
                  : `Show All Reviews (${reviews.length})`}
              </button>
            </div>
          )}
        </div>
      )}
    </section>
  );
}
