"use client";

import axios from "axios";
import Link from "next/link";
import { useState } from "react";
import { useSelector } from "react-redux";
import toast from "react-hot-toast";
import SeoHead from "@/components/shared/SeoHead";
import { buildBreadcrumbSchema } from "@/lib/seo";
import {
  Check,
  CheckCircle2,
  ChevronRight,
  Clock,
  Copy,
  ExternalLink,
  Leaf,
  Loader2,
  Mail,
  MapPin,
  MessageCircle,
  Phone,
  Send,
} from "lucide-react";

const SUPPORT_EMAIL = "purehillglow@gmail.com";
const GMAIL_COMPOSE_URL = `https://mail.google.com/mail/?view=cm&fs=1&to=${SUPPORT_EMAIL}`;

const ContactPage = () => {
  const language = useSelector((state) => state.language?.language);
  const isBangla = language === "bn";

  const [form, setForm] = useState({
    name: "",
    email: "",
    phone: "",
    subject: "",
    message: "",
  });
  const [submitting, setSubmitting] = useState(false);
  const [submittedSuccess, setSubmittedSuccess] = useState(false);
  const [copiedEmail, setCopiedEmail] = useState(false);

  const handleCopyEmail = async (e) => {
    e.preventDefault();
    e.stopPropagation();
    try {
      await navigator.clipboard.writeText(SUPPORT_EMAIL);
      setCopiedEmail(true);
      toast.success(
        isBangla ? "ইমেইল কপি করা হয়েছে!" : "Email copied to clipboard!"
      );
      setTimeout(() => setCopiedEmail(false), 2000);
    } catch {
      toast.error(isBangla ? "কপি করা যায়নি" : "Could not copy email");
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!form.name.trim() || !form.message.trim()) {
      toast.error(
        isBangla
          ? "অনুগ্রহ করে আপনার নাম ও বার্তা লিখুন।"
          : "Please enter your name and message."
      );
      return;
    }

    setSubmitting(true);
    setSubmittedSuccess(false);
    try {
      await axios.post("/api/messages", {
        name: form.name.trim(),
        email: form.email.trim(),
        phone: form.phone.trim(),
        subject: form.subject.trim(),
        message: form.message.trim(),
      });

      toast.success(
        isBangla
          ? "আপনার বার্তা সফলভাবে পাঠানো হয়েছে! আমরা শীঘ্রই যোগাযোগ করব।"
          : "Message sent successfully! Our team will get back to you soon."
      );
      setSubmittedSuccess(true);
      setForm({ name: "", email: "", phone: "", subject: "", message: "" });
    } catch (err) {
      toast.error(
        err?.response?.data?.error ||
        (isBangla
          ? "বার্তা পাঠানো যায়নি। অনুগ্রহ করে আবার চেষ্টা করুন।"
          : "Failed to send message. Please try again.")
      );
    } finally {
      setSubmitting(false);
    }
  };

  const handleWhatsAppSend = () => {
    if (!form.name.trim() || !form.message.trim()) {
      toast.error(
        isBangla
          ? "WhatsApp-এ পাঠাতে আগে আপনার নাম ও বার্তা লিখুন।"
          : "Please enter your name and message first."
      );
      return;
    }

    const text = [
      isBangla ? "নতুন বার্তা — Pure Hill Glow" : "New Inquiry — Pure Hill Glow",
      `${isBangla ? "নাম" : "Name"}: ${form.name.trim()}`,
      ...(form.phone.trim()
        ? [`${isBangla ? "ফোন" : "Phone"}: ${form.phone.trim()}`]
        : []),
      ...(form.email.trim()
        ? [`${isBangla ? "ইমেইল" : "Email"}: ${form.email.trim()}`]
        : []),
      ...(form.subject.trim()
        ? [`${isBangla ? "বিষয়" : "Subject"}: ${form.subject.trim()}`]
        : []),
      "",
      `${isBangla ? "বার্তা" : "Message"}:`,
      form.message.trim(),
    ].join("\n");

    const whatsappUrl = `https://wa.me/8801762144200?text=${encodeURIComponent(
      text
    )}`;
    window.open(whatsappUrl, "_blank", "noopener,noreferrer");
  };

  const inputClass =
    "mt-1.5 w-full rounded-xl border border-[#e3dac7] bg-[#fffdf8] px-3.5 py-2.5 text-sm text-[#18311d] outline-none transition placeholder:text-[#969c90] focus:border-[#24452c] focus:ring-2 focus:ring-[#24452c]/12";

  return (
    <main className="min-h-screen bg-[#faf6ee] pb-16 pt-[116px]">
      <SeoHead
        title="Contact Us — Bandarban Helpline & Customer Support"
        description="Contact Pure Hill Glow in Bandarban, Bangladesh for authentic Thanaka skincare advice, order inquiries, or WhatsApp support (+880 1762-144200)."
        path="/contact"
        jsonLd={buildBreadcrumbSchema([
          { name: "Home", path: "/" },
          { name: "Contact Us", path: "/contact" },
        ])}
      />
      {/* ============ Editorial Hero Banner ============ */}
      <section className="relative overflow-hidden bg-[linear-gradient(110deg,#14391f_0%,#1d4929_55%,#375c37_100%)] text-white">
        <div className="pointer-events-none absolute -right-10 -top-20 h-56 w-56 rounded-full border-[28px] border-white/5" />
        <Leaf
          aria-hidden="true"
          className="pointer-events-none absolute -bottom-8 right-[12%] h-36 w-36 rotate-[-32deg] text-white/10"
        />
        <div className="wrapper relative mx-auto flex min-h-44 flex-col justify-center px-4 py-8 sm:px-6">
          <nav
            aria-label={isBangla ? "ব্রেডক্রাম্ব" : "Breadcrumb"}
            className="mb-3 flex items-center gap-2 text-[11px] text-white/75"
          >
            <Link href="/" className="transition hover:text-white">
              {isBangla ? "হোম" : "Home"}
            </Link>
            <ChevronRight size={13} />
            <span className="font-semibold text-[#efc477]">
              {isBangla ? "যোগাযোগ" : "Contact Us"}
            </span>
          </nav>

          <h1 className="font-playfair text-3xl font-bold sm:text-4xl">
            {isBangla ? (
              <>
                আমাদের সাথে <span className="text-[#efc477]">যোগাযোগ করুন</span>
              </>
            ) : (
              <>
                Get in <span className="text-[#efc477]">Touch</span>
              </>
            )}
          </h1>
          <p className="mt-2 max-w-2xl text-xs leading-relaxed text-white/80 sm:text-sm">
            {isBangla
              ? "পণ্য, অর্ডার বা স্কিনকেয়ার পরামর্শের জন্য যেকোনো সময় আমাদের সাথে যোগাযোগ করুন।"
              : "Have a question about our products, your order, or skincare recommendations? We're here to help."}
          </p>
        </div>
      </section>

      <div className="wrapper mx-auto px-4 sm:px-6">
        <div className="relative z-10 -mt-6 grid items-start gap-6 lg:grid-cols-12">
          {/* ============ Left Direct Contact Info (5 Cols) ============ */}
          <div className="space-y-4 lg:col-span-5">
            <div className="rounded-3xl border border-[#e9e0cf] bg-white p-6 shadow-[0_12px_34px_rgba(24,52,30,0.05)]">
              <h2 className="font-playfair !text-xl !font-bold text-[#162d1b]">
                {isBangla ? "সরাসরি যোগাযোগের তথ্য" : "Direct Contact Info"}
              </h2>
              <p className="mt-1 !text-xs text-[#646e5f]">
                {isBangla
                  ? "দ্রুত উত্তরের জন্য কল, WhatsApp অথবা ইমেইল করুন।"
                  : "Call, WhatsApp, or email us directly for quick support."}
              </p>

              <div className="mt-5 space-y-3.5">
                <a
                  href="tel:+8801762144200"
                  className="flex items-center gap-3.5 rounded-2xl border border-[#efe8da] bg-[#faf7f0] p-3.5 transition hover:border-[#24452c]/35"
                >
                  <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-[#eaf3e4] text-[#1e4326]">
                    <Phone size={18} />
                  </span>
                  <div>
                    <p className="!text-xs font-semibold text-[#646e5f]">
                      {isBangla ? "ফোন / হেল্পলাইন" : "Phone / Helpline"}
                    </p>
                    <p className="!text-sm font-bold text-[#162d1b]">
                      +880 1762-144200
                    </p>
                  </div>
                </a>

                <a
                  href="https://wa.me/8801762144200"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="flex items-center gap-3.5 rounded-2xl border border-[#efe8da] bg-[#faf7f0] p-3.5 transition hover:border-[#24452c]/35"
                >
                  <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-[#eaf3e4] text-[#1e4326]">
                    <MessageCircle size={18} />
                  </span>
                  <div className="min-w-0 flex-1">
                    <p className="!text-xs font-semibold text-[#646e5f]">
                      WhatsApp & Messenger
                    </p>
                    <p className="!text-sm font-bold text-[#162d1b]">
                      {isBangla ? "সরাসরি চ্যাট করুন" : "Chat with Pure Hill Glow"}
                    </p>
                  </div>
                  <ExternalLink size={14} className="shrink-0 text-[#646e5f]" />
                </a>

                {/* ============ Email Card (Opens Gmail Compose + Copy Button) ============ */}
                <div className="flex items-center justify-between gap-2 rounded-2xl border border-[#efe8da] bg-[#faf7f0] p-3.5 transition hover:border-[#24452c]/35">
                  <a
                    href={GMAIL_COMPOSE_URL}
                    target="_blank"
                    rel="noopener noreferrer"
                    title={
                      isBangla
                        ? "Gmail-এ ইমেইল পাঠান"
                        : "Compose email in Gmail"
                    }
                    className="flex min-w-0 flex-1 items-center gap-3.5"
                  >
                    <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-[#eaf3e4] text-[#1e4326]">
                      <Mail size={18} />
                    </span>
                    <div className="min-w-0">
                      <p className="!text-xs font-semibold text-[#646e5f]">
                        {isBangla ? "ইমেইল (ক্লিক করে মেইল পাঠান)" : "Email "}
                      </p>
                      <p className="truncate !text-sm font-bold text-[#162d1b] underline-offset-2 hover:underline">
                        {SUPPORT_EMAIL}
                      </p>
                    </div>
                  </a>

                  <button
                    type="button"
                    onClick={handleCopyEmail}
                    title={isBangla ? "ইমেইল কপি করুন" : "Copy email address"}
                    className="inline-flex shrink-0 cursor-pointer items-center gap-1 rounded-xl border border-[#24452c]/15 bg-white px-2.5 py-1.5 text-[11px] font-semibold text-[#1e4326] shadow-2xs transition hover:border-[#24452c]/40 hover:bg-[#eaf3e4]"
                  >
                    {copiedEmail ? (
                      <>
                        <Check size={13} className="text-emerald-600" />
                        <span>{isBangla ? "কপি হয়েছে" : "Copied"}</span>
                      </>
                    ) : (
                      <>
                        <Copy size={13} />
                        <span>{isBangla ? "কপি" : "Copy"}</span>
                      </>
                    )}
                  </button>
                </div>

                <div className="flex items-center gap-3.5 rounded-2xl border border-[#efe8da] bg-[#faf7f0] p-3.5">
                  <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-[#eaf3e4] text-[#1e4326]">
                    <MapPin size={18} />
                  </span>
                  <div>
                    <p className="!text-xs font-semibold text-[#646e5f]">
                      {isBangla ? "অবস্থান" : "Location"}
                    </p>
                    <p className="!text-sm font-bold text-[#162d1b]">
                      {isBangla
                        ? "বান্দরবান সদর, বান্দরবান, বাংলাদেশ"
                        : "Bandarban Sadar, Bandarban, Bangladesh"}
                    </p>
                  </div>
                </div>

                <div className="flex items-center gap-3.5 rounded-2xl border border-[#efe8da] bg-[#faf7f0] p-3.5">
                  <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-[#f5efe0] text-[#9b6c24]">
                    <Clock size={18} />
                  </span>
                  <div>
                    <p className="!text-xs font-semibold text-[#646e5f]">
                      {isBangla ? "সাপোর্ট সময়" : "Support Hours"}
                    </p>
                    <p className="!text-sm font-bold text-[#162d1b]">
                      {isBangla
                        ? "প্রতিদিন সকাল ৯টা – রাত ১০টা"
                        : "Everyday, 9:00 AM – 10:00 PM"}
                    </p>
                  </div>
                </div>
              </div>
            </div>
          </div>

          {/* ============ Right Inquiry Form (7 Cols) ============ */}
          <form
            onSubmit={handleSubmit}
            className="rounded-3xl border border-[#e9e0cf] bg-white p-6 shadow-[0_12px_34px_rgba(24,52,30,0.05)] sm:p-8 lg:col-span-7"
          >
            <h2 className="font-playfair !text-2xl !font-bold text-[#162d1b]">
              {isBangla ? "আমাদের বার্তা পাঠান" : "Send Us a Message"}
            </h2>
            <p className="mt-1 !text-xs text-[#646e5f] sm:!text-sm">
              {isBangla
                ? "নিচের ফর্মটি পূরণ করে সরাসরি বার্তা পাঠান—আমাদের টিম দ্রুত আপনার সাথে যোগাযোগ করবে।"
                : "Fill out the form below to message us directly—our team will get back to you promptly."}
            </p>

            {submittedSuccess && (
              <div className="mt-5 flex items-start gap-3 rounded-2xl border border-emerald-200 bg-emerald-50/90 p-4 text-emerald-900">
                <CheckCircle2
                  size={18}
                  className="mt-0.5 shrink-0 text-emerald-600"
                />
                <div className="text-xs sm:text-sm">
                  <p className="font-bold">
                    {isBangla
                      ? "ধন্যবাদ! আপনার বার্তাটি আমাদের কাছে পৌঁছেছে।"
                      : "Thank you! Your message has been received."}
                  </p>
                  <p className="mt-0.5 text-emerald-800/80">
                    {isBangla
                      ? "আমাদের সাপোর্ট টিম খুব শীঘ্রই আপনার সাথে যোগাযোগ করবে।"
                      : "Our support team will review your inquiry and reply shortly."}
                  </p>
                </div>
              </div>
            )}

            <div className="mt-6 grid gap-4 sm:grid-cols-2">
              <label className="text-xs font-semibold text-[#1e3f25]">
                {isBangla ? "আপনার নাম *" : "Your Name *"}
                <input
                  type="text"
                  required
                  value={form.name}
                  onChange={(e) => setForm({ ...form, name: e.target.value })}
                  placeholder={isBangla ? "আপনার পূর্ণ নাম" : "Enter your name"}
                  className={inputClass}
                />
              </label>

              <label className="text-xs font-semibold text-[#1e3f25]">
                {isBangla ? "ফোন নম্বর" : "Phone Number"}
                <input
                  type="tel"
                  value={form.phone}
                  onChange={(e) => setForm({ ...form, phone: e.target.value })}
                  placeholder="01XXXXXXXXX"
                  className={inputClass}
                />
              </label>

              <label className="text-xs font-semibold text-[#1e3f25]">
                {isBangla ? "ইমেইল (ঐচ্ছিক)" : "Email Address (Optional)"}
                <input
                  type="email"
                  value={form.email}
                  onChange={(e) => setForm({ ...form, email: e.target.value })}
                  placeholder="you@example.com"
                  className={inputClass}
                />
              </label>

              <label className="text-xs font-semibold text-[#1e3f25]">
                {isBangla ? "বিষয়" : "Subject"}
                <input
                  type="text"
                  value={form.subject}
                  onChange={(e) =>
                    setForm({ ...form, subject: e.target.value })
                  }
                  placeholder={
                    isBangla
                      ? "যেমন: পণ্য পরামর্শ / অর্ডার সহায়তা"
                      : "e.g. Product advice, Order inquiry"
                  }
                  className={inputClass}
                />
              </label>

              <label className="text-xs font-semibold text-[#1e3f25] sm:col-span-2">
                {isBangla ? "আপনার বার্তা *" : "Your Message *"}
                <textarea
                  rows={4}
                  required
                  value={form.message}
                  onChange={(e) =>
                    setForm({ ...form, message: e.target.value })
                  }
                  placeholder={
                    isBangla
                      ? "আপনার প্রশ্ন বা মতামত এখানে লিখুন..."
                      : "Write your message or question here..."
                  }
                  className={`${inputClass} resize-y`}
                />
              </label>
            </div>

            <div className="mt-6 flex flex-wrap items-center gap-3">
              <button
                type="submit"
                disabled={submitting}
                className="inline-flex w-full cursor-pointer items-center justify-center gap-2 rounded-full bg-[#1e3f25] px-6 py-3.5 text-sm font-bold text-white shadow-md transition hover:bg-[#142d1a] disabled:cursor-not-allowed disabled:opacity-60 sm:w-auto"
              >
                {submitting ? (
                  <Loader2 size={15} className="animate-spin" />
                ) : (
                  <Send size={15} />
                )}
                <span>
                  {submitting
                    ? isBangla
                      ? "পাঠানো হচ্ছে..."
                      : "Sending..."
                    : isBangla
                      ? "বার্তা পাঠান"
                      : "Send Message"}
                </span>
              </button>

              <button
                type="button"
                onClick={handleWhatsAppSend}
                className="inline-flex w-full cursor-pointer items-center justify-center gap-2 rounded-full border border-[#24452c]/25 bg-[#f4f8f1] px-5 py-3.5 text-sm font-semibold text-[#1e3f25] transition hover:border-[#24452c] hover:bg-[#e7f1e1] sm:w-auto"
              >
                <MessageCircle size={15} />
                <span>
                  {isBangla ? "WhatsApp-এ পাঠান" : "Send via WhatsApp"}
                </span>
              </button>
            </div>
          </form>
        </div>
      </div>
    </main>
  );
};

export default ContactPage;
