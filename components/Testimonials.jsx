"use client";

import { useSelector } from "react-redux";
import { BadgeCheck, Leaf, MapPin, MessageSquareQuote, Quote, Star } from "lucide-react";

const testimonials = {
  en: [
    {
      quote:
        "The products feel wonderfully gentle on my skin, and I love knowing they are authentic botanical skincare sourced straight from Bandarban.",
      name: "Tamla Jannat",
      location: "Chattogram",
      initials: "TJ",
      product: "Natural Thanaka Care",
    },
    {
      quote:
        "I tried the Win Win Thanaka Cake and really loved the cooling, fresh feeling after every use. My skin looks noticeably brighter and calmer.",
      name: "Marma Sweety",
      location: "Bandarban",
      initials: "MS",
      product: "Win Win Thanaka Cake",
    },
    {
      quote:
        "Authentic products, careful packaging, and super smooth Cash on Delivery. Truly my favorite place for original Burmese & Thai skincare.",
      name: "Sadia Afrin",
      location: "Dhaka",
      initials: "SA",
      product: "Thai Herbal Soap Collection",
    },
  ],
  bn: [
    {
      quote:
        "পণ্যগুলো ত্বকে বেশ কোমল লাগে, আর বান্দরবান থেকে সরাসরি সংগৃহীত আসল প্রাকৃতিক স্কিনকেয়ার পেয়ে আমি খুবই সন্তুষ্ট।",
      name: "তামলা জান্নাত",
      location: "চট্টগ্রাম",
      initials: "ত",
      product: "ন্যাচারাল থানাকা কেয়ার",
    },
    {
      quote:
        "উইন উইন থানাকা কেক ব্যবহার করে দারুণ লেগেছে। ব্যবহারের পর ত্বকে বেশ সতেজ ও শীতল অনুভূতি হয় এবং কালচে ভাবও কমেছে।",
      name: "মারমা সুইটি",
      location: "বান্দরবান",
      initials: "ম",
      product: "উইন উইন থানাকা কেক",
    },
    {
      quote:
        "১০০% অরিজিনাল পণ্য, সুন্দর প্যাকেজিং আর ঝামেলাহীন ক্যাশ অন ডেলিভারি। খাঁটি বার্মিজ ও থাই স্কিনকেয়ারের জন্য সেরা ঠিকানা।",
      name: "সাদিয়া আফরিন",
      location: "ঢাকা",
      initials: "স",
      product: "থাই হারবাল সাবান সংগ্রহ",
    },
  ],
};

const Testimonials = () => {
  const language = useSelector((state) => state.language.language);
  const isBangla = language === "bn";
  const reviews = testimonials[language] || testimonials.en;

  return (
    <section className="relative w-full overflow-hidden bg-gradient-to-b from-[#faf6ee] via-[#fffdf8] to-[#faf6ee] py-12 sm:py-16">
      {/* ============ Subtle Ambient Botanical Glow ============ */}
      <div className="pointer-events-none absolute -left-20 top-1/2 h-64 w-64 -translate-y-1/2 rounded-full bg-[#dce8d4]/35 blur-3xl" />
      <div className="pointer-events-none absolute -right-20 top-1/3 h-64 w-64 rounded-full bg-[#ebd9b4]/35 blur-3xl" />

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

        {/* ============ Editorial Review Cards ============ */}
        <div className="grid gap-5 md:grid-cols-3">
          {reviews.map((review) => (
            <article
              key={review.name}
              className="group relative flex flex-col overflow-hidden rounded-3xl border border-[#e9e0cf] bg-white p-6 shadow-[0_12px_34px_rgba(24,52,30,0.05)] transition-all duration-300 hover:-translate-y-1.5 hover:border-[#c8d5bf] hover:shadow-[0_18px_42px_rgba(24,52,30,0.1)]"
            >
              {/* Top Row: Quote Badge + Stars */}
              <div className="mb-4 flex items-center justify-between gap-2">
                <span className="flex h-10 w-10 items-center justify-center rounded-2xl bg-[#f7f2e5] text-[#b8893b] transition-colors group-hover:bg-[#1e3f25] group-hover:text-[#efc477]">
                  <Quote size={18} />
                </span>

                <div
                  className="flex items-center gap-0.5 text-[#d4a03a]"
                  aria-label={
                    isBangla ? "৫ এর মধ্যে ৫ স্টার" : "5 out of 5 stars"
                  }
                >
                  {Array.from({ length: 5 }, (_, index) => (
                    <Star
                      key={index}
                      size={13}
                      fill="currentColor"
                      strokeWidth={1}
                    />
                  ))}
                </div>
              </div>

              {/* Quote Body */}
              <p className="flex-1 text-left !text-[13px] leading-relaxed text-[#3a4739] sm:!text-sm sm:leading-7">
                &ldquo;{review.quote}&rdquo;
              </p>

              {/* Purchased Product Tag */}
              {review.product && (
                <div className="mt-4">
                  <span className="inline-flex items-center gap-1.5 rounded-full border border-[#dce6d5] bg-[#f4f8f1] px-3 py-1 text-[10px] font-semibold text-[#1e4326]">
                    <Leaf size={10} className="text-[#45723c]" />
                    {review.product}
                  </span>
                </div>
              )}

              {/* Reviewer Footer */}
              <div className="mt-5 flex items-center justify-between gap-3 border-t border-[#f0e9db] pt-4">
                <div className="flex items-center gap-3">
                  <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-gradient-to-br from-[#1e3f25] to-[#34613b] font-playfair text-xs font-bold text-[#f4d799] shadow-xs">
                    {review.initials}
                  </span>
                  <div className="min-w-0">
                    <p className="truncate !text-xs font-bold text-[#162d1b] sm:!text-[13px]">
                      {review.name}
                    </p>
                    <p className="mt-0.5 inline-flex items-center gap-1 !text-[11px] text-[#6d7769]">
                      <MapPin size={10} className="text-[#8a9486]" />
                      {review.location}
                    </p>
                  </div>
                </div>

                <span className="inline-flex shrink-0 items-center gap-1 rounded-full bg-[#eef4e8] px-2.5 py-1 text-[10px] font-semibold text-[#234d2c]">
                  <BadgeCheck size={12} className="text-[#2f6b3a]" />
                  {isBangla ? "ভেরিফায়েড" : "Verified"}
                </span>
              </div>
            </article>
          ))}
        </div>
      </div>
    </section>
  );
};

export default Testimonials;
