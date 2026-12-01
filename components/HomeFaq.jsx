"use client";

import { AnimatePresence, motion } from "framer-motion";
import Link from "next/link";
import { useState } from "react";
import { useSelector } from "react-redux";
import { ArrowRight, ChevronDown, HelpCircle, Leaf } from "lucide-react";
import {
  LUXURY_EASE,
  StaggerContainer,
  StaggerItem,
} from "@/components/shared/MotionPrimitives";

const HOME_FAQS = [
  {
    q: {
      en: "Are all Pure Hill Glow products 100% original and authentic?",
      bn: "পিওর হিল গ্লো-এর সব পণ্য কি ১০০% অরিজিনাল ও খাঁটি?",
    },
    a: {
      en: "Yes! Every Thanaka, Burmese, Thai, and hill herbal product is sourced directly from trusted suppliers in Bandarban and checked for quality before dispatch.",
      bn: "হ্যাঁ! আমাদের প্রতিটি থানাকা, বার্মিজ, থাই ও পাহাড়ি ভেষজ পণ্য বান্দরবানের বিশ্বস্ত সাপ্লায়ারদের কাছ থেকে সরাসরি সংগ্রহ ও মান যাচাই করে পাঠানো হয়।",
    },
  },
  {
    q: {
      en: "How do I use traditional Thanaka Cake or Paste for best results?",
      bn: "সেরা ফলাফলের জন্য থানাকা কেক বা পেস্ট কীভাবে ব্যবহার করব?",
    },
    a: {
      en: "Mix a small amount with clean water or rose water into a smooth paste, apply evenly on a cleansed face for 15–20 minutes, and rinse gently. Ready-to-use Thanaka creams and liquids can be applied directly.",
      bn: "সামান্য পরিষ্কার পানি বা গোলাপ জলের সাথে মিশিয়ে মসৃণ পেস্ট তৈরি করে পরিষ্কার মুখে ১৫–২০ মিনিট লাগিয়ে রাখুন, এরপর ধুয়ে ফেলুন। রেডি-টু-ইউজ থানাকা ক্রিম বা লিকুইড সরাসরি ব্যবহার করা যায়।",
    },
  },
  {
    q: {
      en: "Do you offer Cash on Delivery across Bangladesh?",
      bn: "সারাদেশে কি ক্যাশ অন ডেলিভারি (COD) সুবিধা আছে?",
    },
    a: {
      en: "Yes, we deliver nationwide across all 64 districts with Cash on Delivery (৳150 delivery charge). You can inspect your parcel before paying the delivery rider.",
      bn: "হ্যাঁ, সারাদেশের ৬৪ জেলায় ক্যাশ অন ডেলিভারি সুবিধা রয়েছে (ডেলিভারি চার্জ ১৫০ টাকা)। পণ্য হাতে পেয়ে যাচাই করে মূল্য পরিশোধ করতে পারবেন।",
    },
  },
  {
    q: {
      en: "How long does delivery take after placing an order?",
      bn: "অর্ডার করার পর ডেলিভারি পেতে কতদিন সময় লাগে?",
    },
    a: {
      en: "Orders are typically delivered within 2–5 business days anywhere in Bangladesh. You can track live status updates anytime in My Orders.",
      bn: "সাধারণত অর্ডার কনফার্ম হওয়ার ২ থেকে ৫ কর্মদিবসের মধ্যে বাংলাদেশের যেকোনো স্থানে ডেলিভারি পৌঁছে যায়। 'আমার অর্ডার' পেজ থেকে লাইভ স্ট্যাটাস ট্র্যাক করতে পারবেন।",
    },
  },
];

const HomeFaq = () => {
  const language = useSelector((state) => state.language?.language);
  const isBangla = language === "bn";
  const [openIndex, setOpenIndex] = useState(0);

  return (
    <section
      id="home-faq"
      className="w-full bg-[#fffdf8] py-12 sm:py-16"
    >
      <div className="wrapper px-4">
        <div className="mx-auto max-w-3xl">
          {/* ============ Header ============ */}
          <div className="mb-8 text-center">
            <span className="mb-2.5 inline-flex items-center gap-1.5 rounded-full border border-[#24452c]/15 bg-[#f4f8f1] px-3.5 py-1 text-[10px] font-bold uppercase tracking-[0.14em] text-[#24452c]">
              <HelpCircle size={12} className="text-[#3f6b36]" />
              <span>{isBangla ? "সাধারণ জিজ্ঞাসা" : "Quick Answers"}</span>
            </span>

            <h2 className="font-playfair !text-2xl !font-bold text-[#162d1b] sm:!text-3xl">
              {isBangla ? "সচরাচর জিজ্ঞাসিত প্রশ্ন" : "Frequently Asked Questions"}
            </h2>

            <div className="mt-2.5 flex items-center justify-center gap-2">
              <span className="h-[2px] w-9 rounded-full bg-[#c49a4c]" />
              <Leaf size={13} className="text-[#3f6b36]" />
              <span className="h-[2px] w-9 rounded-full bg-[#c49a4c]" />
            </div>
          </div>

          {/* ============ Accordion Cards (Smooth 450ms Height + Opacity) ============ */}
          <StaggerContainer stagger={0.12} className="space-y-3">
            {HOME_FAQS.map((item, idx) => {
              const isOpen = openIndex === idx;
              return (
                <StaggerItem key={idx} duration={0.8} y={24}>
                  <div
                    className={`overflow-hidden rounded-2xl border transition-colors duration-300 ${isOpen
                      ? "border-[#24452c]/30 bg-[#faf7f0]"
                      : "border-[#ebe3d3] bg-white hover:border-[#cad6c1]"
                      }`}
                  >
                    <button
                      type="button"
                      onClick={() => setOpenIndex(isOpen ? -1 : idx)}
                      aria-expanded={isOpen}
                      className="flex w-full cursor-pointer items-center justify-between gap-4 px-5 py-4 text-left"
                    >
                      <span className="text-sm font-bold text-[#162d1b]">
                        {isBangla ? item.q.bn : item.q.en}
                      </span>
                      <ChevronDown
                        size={17}
                        className={`shrink-0 text-[#24452c] transition-transform duration-300 ${isOpen ? "rotate-180" : ""
                          }`}
                      />
                    </button>
                    <AnimatePresence initial={false}>
                      {isOpen && (
                        <motion.div
                          key="answer"
                          initial={{ height: 0, opacity: 0 }}
                          animate={{ height: "auto", opacity: 1 }}
                          exit={{ height: 0, opacity: 0 }}
                          transition={{ duration: 0.42, ease: LUXURY_EASE }}
                          className="overflow-hidden"
                        >
                          <div className="border-t border-[#ece4d5] px-5 py-3.5 text-xs leading-relaxed text-[#485547] sm:text-sm">
                            {isBangla ? item.a.bn : item.a.en}
                          </div>
                        </motion.div>
                      )}
                    </AnimatePresence>
                  </div>
                </StaggerItem>
              );
            })}
          </StaggerContainer>

          {/* ============ Link to Full FAQ Page ============ */}
          <div className="mt-6 text-center">
            <Link
              href="/faq"
              className="inline-flex items-center gap-1.5 text-xs font-bold text-[#1e4326] transition hover:underline sm:text-sm"
            >
              <span>{isBangla ? "আরও প্রশ্ন ও উত্তর দেখুন" : "View All FAQs"}</span>
              <ArrowRight size={14} />
            </Link>
          </div>
        </div>
      </div>
    </section>
  );
};

export default HomeFaq;
