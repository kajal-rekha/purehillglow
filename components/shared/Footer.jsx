"use client";

import Image from "next/image";
import Link from "next/link";
import { useSelector } from "react-redux";
import {
    ScrollReveal,
    StaggerContainer,
    StaggerItem,
} from "@/components/shared/MotionPrimitives";
import {
    ArrowUp,
    Facebook,
    Mail,
    MapPin,
    MessageCircle,
    Phone,
    ShieldCheck,
    Truck,
} from "lucide-react";

const Footer = () => {
    const currentYear = new Date().getFullYear();
    const language = useSelector((state) => state.language.language);
    const isBangla = language === "bn";

    const quickLinks = [
        { label: isBangla ? "হোম" : "Home", href: "/" },
        { label: isBangla ? "সব পণ্য" : "All Products", href: "/products" },
        { label: isBangla ? "আমাদের সম্পর্কে" : "About Us", href: "/about" },
        { label: isBangla ? "সাধারণ জিজ্ঞাসা" : "FAQ", href: "/faq" },
    ];

    const careLinks = [
        {
            label: isBangla ? "আমার অর্ডার" : "My Orders",
            href: "/my-orders",
        },
        {
            label: isBangla ? "ডেলিভারি তথ্য" : "Delivery Information",
            href: "/faq",
        },
        {
            label: isBangla ? "রিটার্ন ও রিফান্ড" : "Returns & Refunds",
            href: "/faq",
        },
        {
            label: isBangla ? "যোগাযোগ করুন" : "Contact Us",
            href: "/contact",
        },
    ];

    const textLinkClass =
        "text-[11px] leading-5 text-white/75 transition-colors hover:text-white sm:text-xs";

    return (
        <footer className="mt-auto overflow-hidden bg-[#203b1c] text-white">
            <div className="wrapper px-5 py-9 sm:px-6 sm:py-11">
                <StaggerContainer
                    stagger={0.12}
                    className="grid grid-cols-2 gap-x-6 gap-y-8 md:grid-cols-2 md:gap-8 lg:grid-cols-[1.2fr_0.8fr_1fr_1.15fr_0.75fr]"
                >
                    <StaggerItem className="col-span-2 md:col-span-1">
                        <Link
                            href="/"
                            aria-label="Pure Hill Glow home"
                            className="mb-3 inline-flex items-center gap-2.5"
                        >
                            <span className="relative flex h-11 w-12 shrink-0 items-center justify-center rounded-xl bg-[#faf6ee] p-1 shadow-xs">
                                <Image
                                    src="/assets/phg-monogram.png"
                                    alt="Pure Hill Glow"
                                    fill
                                    sizes="48px"
                                    className="object-contain p-1"
                                />
                            </span>
                            <span className="flex flex-col leading-none">
                                <span className="font-playfair text-base font-bold tracking-[0.04em] text-white sm:text-lg">
                                    PURE HILL GLOW
                                </span>
                                <span className="mt-1 text-[9.5px] italic tracking-[0.03em] text-[#efc477]">
                                    Authentic Products from Bandarban
                                </span>
                            </span>
                        </Link>
                        <p className="max-w-[260px] !text-[11px] leading-5 text-white/70 sm:!text-xs">
                            {isBangla
                                ? "বান্দরবানের প্রাকৃতিক সৌন্দর্য ও ঐতিহ্য থেকে অনুপ্রাণিত খাঁটি পণ্য—আপনার প্রতিদিনের যত্নে।"
                                : "Authentic products inspired by the natural beauty and traditions of Bandarban, thoughtfully selected for your everyday care."}
                        </p>
                        <div className="mt-4 flex items-center gap-2">
                            <Link
                                href="https://wa.me/8801762144200"
                                target="_blank"
                                rel="noopener noreferrer"
                                aria-label="WhatsApp"
                                className="flex h-8 w-8 items-center justify-center rounded-full border border-white/20 text-white/80 transition-all duration-200 hover:scale-110 hover:border-white hover:bg-white/10 hover:text-white active:scale-95"
                            >
                                <MessageCircle size={15} />
                            </Link>
                            <Link
                                href="https://m.me/purehillglow"
                                target="_blank"
                                rel="noopener noreferrer"
                                aria-label="Messenger"
                                className="flex h-8 w-8 items-center justify-center rounded-full border border-white/20 text-white/80 transition-all duration-200 hover:scale-110 hover:border-white hover:bg-white/10 hover:text-white active:scale-95"
                            >
                                <Facebook size={15} />
                            </Link>
                            <a
                                href="mailto:hello@purehillglow.com"
                                aria-label="Email"
                                className="flex h-8 w-8 items-center justify-center rounded-full border border-white/20 text-white/80 transition-all duration-200 hover:scale-110 hover:border-white hover:bg-white/10 hover:text-white active:scale-95"
                            >
                                <Mail size={15} />
                            </a>
                        </div>
                    </StaggerItem>

                    <StaggerItem>
                        <h4 className="mb-3 text-xs font-semibold text-white sm:text-sm">
                            {isBangla ? "দ্রুত লিংক" : "Quick Links"}
                        </h4>
                        <ul className="space-y-1">
                            {quickLinks.map((link) => (
                                <li key={link.href}>
                                    <Link href={link.href} className={textLinkClass}>
                                        {link.label}
                                    </Link>
                                </li>
                            ))}
                        </ul>
                    </StaggerItem>

                    <StaggerItem>
                        <h4 className="mb-3 text-xs font-semibold text-white sm:text-sm">
                            {isBangla ? "কাস্টমার কেয়ার" : "Customer Care"}
                        </h4>
                        <ul className="space-y-1">
                            {careLinks.map((link) => (
                                <li key={link.label}>
                                    {link.external ? (
                                        <a
                                            href={link.href}
                                            target={
                                                link.href.startsWith("https://")
                                                    ? "_blank"
                                                    : undefined
                                            }
                                            rel={
                                                link.href.startsWith("https://")
                                                    ? "noopener noreferrer"
                                                    : undefined
                                            }
                                            className={textLinkClass}
                                        >
                                            {link.label}
                                        </a>
                                    ) : (
                                        <Link href={link.href} className={textLinkClass}>
                                            {link.label}
                                        </Link>
                                    )}
                                </li>
                            ))}
                        </ul>
                    </StaggerItem>

                    <StaggerItem>
                        <h4 className="mb-3 text-xs font-semibold text-white sm:text-sm">
                            {isBangla ? "যোগাযোগ" : "Contact Us"}
                        </h4>
                        <ul className="space-y-2.5">
                            <li className="flex items-start gap-2">
                                <MapPin
                                    size={14}
                                    className="mt-0.5 shrink-0 text-[#c5d29a]"
                                />
                                <span className="text-[11px] leading-4 text-white/75 sm:text-xs">
                                    {isBangla ? "বান্দরবান, বাংলাদেশ" : "Bandarban, Bangladesh"}
                                </span>
                            </li>
                            <li className="flex items-center gap-2">
                                <Phone
                                    size={14}
                                    className="shrink-0 text-[#c5d29a]"
                                />
                                <a
                                    href="tel:+8801762144200"
                                    className={textLinkClass}
                                >
                                    +880 1762 144200
                                </a>
                            </li>
                            <li className="flex items-center gap-2">
                                <Mail
                                    size={14}
                                    className="shrink-0 text-[#c5d29a]"
                                />
                                <a
                                    href="mailto:hello@purehillglow.com"
                                    className={`${textLinkClass} break-all`}
                                >
                                    hello@purehillglow.com
                                </a>
                            </li>
                        </ul>
                    </StaggerItem>

                    <StaggerItem className="col-span-2 md:col-span-1">
                        <h4 className="mb-3 text-xs font-semibold text-white sm:text-sm">
                            {isBangla ? "পেমেন্ট পদ্ধতি" : "We Accept"}
                        </h4>
                        <div className="flex flex-wrap gap-2">
                            {[
                                { label: "bKash", className: "font-bold text-[#e2136e]" },
                                { label: isBangla ? "ব্যাংক" : "Bank", className: "font-semibold text-[#305d8c]" },
                                { label: "COD", className: "font-bold text-[#55713e]" },
                            ].map((method) => (
                                <span
                                    key={method.label}
                                    className={`rounded border border-white/20 bg-white px-2 py-1 text-[9px] transition-transform duration-200 hover:-translate-y-0.5 ${method.className}`}
                                >
                                    {method.label}
                                </span>
                            ))}
                        </div>
                        <p className="mt-2 !text-[9px] text-white/60">
                            {isBangla
                                ? "নিরাপদ পেমেন্টে নিশ্চিন্ত কেনাকাটা"
                                : "Secure and convenient checkout"}
                        </p>
                    </StaggerItem>
                </StaggerContainer>

                <ScrollReveal
                    direction="up"
                    distance={18}
                    delay={0.25}
                    duration={0.85}
                    className="mt-8 flex flex-col gap-3 border-t border-white/15 pt-4 sm:flex-row sm:items-center sm:justify-between"
                >
                    <p className="!text-[10px] text-white/60 sm:!text-[11px]">
                        © {currentYear} Pure Hill Glow.{" "}
                        {isBangla ? "সর্বস্বত্ব সংরক্ষিত।" : "All rights reserved."}
                    </p>
                    <div className="flex flex-wrap items-center gap-3 text-[9px] text-white/65 sm:text-[10px]">
                        <span className="inline-flex items-center gap-1">
                            <ShieldCheck size={13} className="text-[#c5d29a]" />
                            {isBangla ? "নিরাপদ কেনাকাটা" : "Secure shopping"}
                        </span>
                        <span className="inline-flex items-center gap-1">
                            <Truck size={13} className="text-[#c5d29a]" />
                            {isBangla ? "সারাদেশে ডেলিভারি" : "Delivery across Bangladesh"}
                        </span>
                        <button
                            type="button"
                            onClick={() => window.scrollTo({ top: 0, behavior: "smooth" })}
                            aria-label={isBangla ? "উপরে ফিরে যান" : "Back to top"}
                            className="inline-flex cursor-pointer items-center gap-1 rounded-full border border-white/25 bg-white/10 px-2.5 py-1 text-[10px] font-semibold text-white transition-all duration-200 hover:-translate-y-0.5 hover:border-white/50 hover:bg-white/20 active:scale-95"
                        >
                            <ArrowUp size={12} />
                            <span>{isBangla ? "উপরে যান" : "Back to Top"}</span>
                        </button>
                    </div>
                </ScrollReveal>
            </div>
        </footer>
    );
};

export default Footer;
