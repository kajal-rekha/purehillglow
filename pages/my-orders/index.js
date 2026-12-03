"use client";

import axios from "axios";
import { AnimatePresence, motion } from "framer-motion";
import { VIEWPORT_ONCE } from "@/components/shared/MotionPrimitives";
import {
    Calendar,
    CheckCircle2,
    ChevronRight,
    Clock,
    CreditCard,
    Leaf,
    MapPin,
    Package,
    Phone,
    Printer,
    RefreshCw,
    ShieldCheck,
    ShoppingBag,
    Truck,
    User,
    XCircle,
} from "lucide-react";
import Image from "next/image";
import Link from "next/link";
import { useCallback, useEffect, useMemo, useState } from "react";
import { useSelector } from "react-redux";
import { printOrderInvoice } from "@/lib/printInvoice";
import Loading from "@/components/ui/Loading";

const SMOOTH_GLIDE = [0.22, 0.61, 0.36, 1];

const STATUS_TABS = [
    { key: "all", en: "All Orders", bn: "সব অর্ডার" },
    { key: "pending", en: "Pending", bn: "পেন্ডিং" },
    { key: "processing", en: "Processing", bn: "প্রসেসিং" },
    { key: "delivered", en: "Delivered", bn: "ডেলিভারড" },
    { key: "cancelled", en: "Cancelled", bn: "বাতিল" },
];

const getStatusConfig = (status, isBangla) => {
    switch (status) {
        case "delivered":
            return {
                label: isBangla ? "ডেলিভারি সম্পন্ন" : "Delivered",
                badgeClass: "bg-primary/15 text-primary border-primary/25",
                Icon: CheckCircle2,
            };
        case "processing":
            return {
                label: isBangla ? "প্রসেসিং চলছে" : "Processing",
                badgeClass: "bg-blue/15 text-blue border-blue/25",
                Icon: Truck,
            };
        case "cancelled":
            return {
                label: isBangla ? "বাতিল" : "Cancelled",
                badgeClass: "bg-red/10 text-red border-red/20",
                Icon: XCircle,
            };
        default:
            return {
                label: isBangla ? "পেন্ডিং" : "Pending",
                badgeClass: "bg-orange/15 text-orange border-orange/25",
                Icon: Clock,
            };
    }
};

const MyOrdersPage = () => {
    const { userAndToken } = useSelector((state) => state.auth);
    const language = useSelector((state) => state.language?.language);
    const isBangla = language === "bn";
    const token = userAndToken?.token;

    const [orders, setOrders] = useState([]);
    const [isLoading, setIsLoading] = useState(false);
    const [error, setError] = useState("");
    const [activeTab, setActiveTab] = useState("all");

    const fetchOrders = useCallback(async () => {
        if (!token) return;
        setIsLoading(true);
        setError("");

        try {
            const { data } = await axios.get("/api/orders", {
                headers: { Authorization: `Bearer ${token}` },
            });
            setOrders(Array.isArray(data) ? data : []);
        } catch (err) {
            if (err?.response?.status === 404) {
                setOrders([]);
            } else if (err?.response?.status === 401) {
                setOrders([]);
            } else {
                setError(err?.response?.data?.error || "FETCH_ERROR");
            }
        } finally {
            setIsLoading(false);
        }
    }, [token]);

    useEffect(() => {
        fetchOrders();
    }, [fetchOrders]);

    const formatPrice = (price) =>
        `৳${Number(price || 0).toLocaleString(isBangla ? "bn-BD" : "en-BD")}`;

    const filteredOrders = useMemo(() => {
        if (activeTab === "all") return orders;
        return orders.filter((order) => order.orderStatus === activeTab);
    }, [orders, activeTab]);

    const counts = useMemo(() => {
        const map = {
            all: orders.length,
            pending: 0,
            processing: 0,
            delivered: 0,
            cancelled: 0,
        };
        orders.forEach((order) => {
            if (map[order.orderStatus] !== undefined) {
                map[order.orderStatus] += 1;
            }
        });
        return map;
    }, [orders]);

    return (
        <main className="min-h-screen overflow-x-clip bg-[#fbf8f2] pb-16 pt-[100px] sm:pt-[116px]">
            {/* ============ Hero Banner ============ */}
            <section className="relative overflow-hidden bg-[linear-gradient(110deg,#14391f_0%,#1d4929_55%,#375c37_100%)] text-white">
                <div className="pointer-events-none absolute -right-10 -top-20 h-56 w-56 rounded-full border-[28px] border-white/5" />
                <Leaf
                    aria-hidden="true"
                    className="phg-float-slow pointer-events-none absolute -bottom-8 right-[12%] h-28 w-28 rotate-[-35deg] text-white/10 sm:h-32 sm:w-32"
                />
                <div className="wrapper relative mx-auto flex min-h-36 flex-col justify-center px-4 pb-9 pt-5 sm:min-h-40 sm:px-6 sm:pb-11 sm:pt-6">
                    <motion.nav
                        initial={{ opacity: 0, y: 12 }}
                        animate={{ opacity: 1, y: 0 }}
                        transition={{ duration: 0.95, ease: SMOOTH_GLIDE }}
                        aria-label="Breadcrumb"
                        className="mb-2.5 flex items-center gap-2 text-[11px] text-white/75"
                    >
                        <Link href="/" className="transition hover:text-white">
                            {isBangla ? "হোম" : "Home"}
                        </Link>
                        <ChevronRight size={13} />
                        <Link href="/profile" className="transition hover:text-white">
                            {isBangla ? "প্রোফাইল" : "Profile"}
                        </Link>
                        <ChevronRight size={13} />
                        <span className="font-semibold text-[#efc477]">
                            {isBangla ? "আমার অর্ডার" : "My Orders"}
                        </span>
                    </motion.nav>
                    <motion.h1
                        initial={{ opacity: 0, y: 22 }}
                        animate={{ opacity: 1, y: 0 }}
                        transition={{ duration: 1.15, delay: 0.12, ease: SMOOTH_GLIDE }}
                        className="font-playfair text-2xl font-bold sm:text-4xl"
                    >
                        {isBangla ? (
                            <>
                                আমার{" "}
                                <span className="text-[#efc477]">
                                    অর্ডার হিস্ট্রি
                                </span>
                            </>
                        ) : (
                            <>
                                My{" "}
                                <span className="text-[#efc477]">
                                    Order History
                                </span>
                            </>
                        )}
                    </motion.h1>
                    <motion.p
                        initial={{ opacity: 0, y: 14 }}
                        animate={{ opacity: 1, y: 0 }}
                        transition={{ duration: 1.05, delay: 0.24, ease: SMOOTH_GLIDE }}
                        className="mt-1 text-xs text-white/80 sm:text-sm"
                    >
                        {isBangla
                            ? "আপনার সকল অর্ডারের বর্তমান অবস্থা এবং বিস্তারিত তথ্য এখানে দেখুন"
                            : "Track your current orders and review your past purchases"}
                    </motion.p>
                </div>
            </section>

            <div className="wrapper mx-auto px-4 sm:px-6">
                {!userAndToken ? (
                    <section className="mx-auto my-10 flex max-w-xl flex-col items-center rounded-2xl border border-[#eee5d6] bg-white px-6 py-10 text-center shadow-[0_8px_30px_rgba(54,58,39,0.07)]">
                        <span className="phg-float-gentle flex h-16 w-16 items-center justify-center rounded-full bg-[#edf2e7] text-[#24452c]">
                            <ShieldCheck size={30} />
                        </span>
                        <h2 className="mt-4 text-xl font-bold text-dark">
                            {isBangla ? "অনুগ্রহ করে লগইন করুন" : "Please Sign In"}
                        </h2>
                        <p className="mt-2 text-sm text-dark/70">
                            {isBangla
                                ? "আপনার অর্ডার হিস্ট্রি দেখতে আগে অ্যাকাউন্টে লগইন করুন।"
                                : "Please sign in to view your order history."}
                        </p>
                        <Link
                            href="/auth/login?redirect=/my-orders"
                            className="phg-btn-shine mt-5 inline-flex rounded-xl bg-primary px-6 py-3 text-sm font-semibold text-white transition hover:bg-secondary"
                        >
                            {isBangla ? "লগইন করুন" : "Sign In"}
                        </Link>
                    </section>
                ) : (
                    <div className="relative z-10 -mt-6 space-y-6">
                        {/* ============ Filter Bar & Refresh (Static Container, Animated Inner Content) ============ */}
                        <div className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-[#eee5d6] bg-white p-3.5 shadow-[0_8px_30px_rgba(54,58,39,0.06)] sm:px-5">
                            <div className="flex flex-wrap items-center gap-2">
                                {STATUS_TABS.map((tab, tIdx) => {
                                    const isActive = activeTab === tab.key;
                                    return (
                                        <motion.button
                                            key={tab.key}
                                            type="button"
                                            initial={{ opacity: 0, y: 10 }}
                                            animate={{ opacity: 1, y: 0 }}
                                            transition={{
                                                duration: 0.75,
                                                delay: 0.14 + tIdx * 0.06,
                                                ease: SMOOTH_GLIDE,
                                            }}
                                            whileTap={{ scale: 0.96 }}
                                            onClick={() =>
                                                setActiveTab(tab.key)
                                            }
                                            className={`inline-flex cursor-pointer items-center gap-1.5 rounded-xl px-3.5 py-2 text-xs font-semibold transition ${
                                                isActive
                                                    ? "bg-primary text-white shadow-sm"
                                                    : "bg-[#f6f8f5] text-dark hover:bg-green-light/70 hover:text-primary"
                                            }`}
                                        >
                                            <span>
                                                {isBangla ? tab.bn : tab.en}
                                            </span>
                                            <span
                                                className={`rounded-full px-1.5 py-0.2 text-[10px] ${
                                                    isActive
                                                        ? "bg-white/20 text-white"
                                                        : "bg-black/10 text-dark"
                                                }`}
                                            >
                                                {counts[tab.key] || 0}
                                            </span>
                                        </motion.button>
                                    );
                                })}
                            </div>

                            <motion.button
                                type="button"
                                initial={{ opacity: 0, x: 14 }}
                                animate={{ opacity: 1, x: 0 }}
                                transition={{ duration: 0.85, delay: 0.3, ease: SMOOTH_GLIDE }}
                                whileTap={{ scale: 0.96 }}
                                onClick={fetchOrders}
                                disabled={isLoading}
                                className="inline-flex cursor-pointer items-center gap-1.5 rounded-xl border border-primary/20 bg-green-light/40 px-3.5 py-2 text-xs font-semibold text-primary hover:bg-primary hover:text-white disabled:opacity-50 eq"
                            >
                                <RefreshCw
                                    size={14}
                                    className={isLoading ? "animate-spin" : ""}
                                />
                                <span>
                                    {isBangla ? "রিফ্রেশ" : "Refresh"}
                                </span>
                            </motion.button>
                        </div>

                        {/* ============ Orders List ============ */}
                        {isLoading ? (
                            <div className="flex flex-col items-center justify-center rounded-2xl border border-[#eee5d6] bg-white p-12 text-center shadow-[0_8px_30px_rgba(54,58,39,0.05)]">
                                <Loading />
                                <p className="mt-3 text-sm text-black/60">
                                    {isBangla
                                        ? "আপনার অর্ডারগুলো লোড হচ্ছে..."
                                        : "Loading your orders..."}
                                </p>
                            </div>
                        ) : error ? (
                            <div className="rounded-2xl border border-red/20 bg-white p-8 text-center">
                                <p className="text-sm font-medium text-red">
                                    {error === "FETCH_ERROR"
                                        ? isBangla
                                            ? "অর্ডার লোড করতে সমস্যা হয়েছে।"
                                            : "Failed to load orders."
                                        : error}
                                </p>
                                <button
                                    type="button"
                                    onClick={fetchOrders}
                                    className="mt-4 inline-flex rounded-xl bg-primary px-5 py-2 text-xs font-semibold text-white"
                                >
                                    {isBangla ? "আবার চেষ্টা করুন" : "Try Again"}
                                </button>
                            </div>
                        ) : filteredOrders.length === 0 ? (
                            <section className="mx-auto flex max-w-xl flex-col items-center rounded-2xl border border-[#eee5d6] bg-white px-6 py-12 text-center shadow-[0_8px_30px_rgba(54,58,39,0.05)]">
                                <span className="flex h-16 w-16 items-center justify-center rounded-full bg-[#edf2e7] text-primary">
                                    <ShoppingBag size={30} />
                                </span>
                                <h2 className="mt-4 text-lg font-bold text-dark">
                                    {isBangla
                                        ? "কোনো অর্ডার পাওয়া যায়নি"
                                        : "No Orders Found"}
                                </h2>
                                <p className="mt-1.5 text-sm text-black/60">
                                    {activeTab === "all"
                                        ? isBangla
                                            ? "আপনি এখনো কোনো অর্ডার করেননি। আমাদের অর্গানিক পণ্যগুলো ঘুরে দেখুন!"
                                            : "You haven't placed any orders yet. Explore our authentic hill products!"
                                        : isBangla
                                        ? "এই ক্যাটাগরিতে বর্তমানে কোনো অর্ডার নেই।"
                                        : `You have no ${activeTab} orders right now.`}
                                </p>
                                <Link
                                    href="/products"
                                    className="mt-5 inline-flex rounded-xl bg-primary px-6 py-2.5 text-sm font-semibold text-white hover:bg-secondary eq"
                                >
                                    {isBangla ? "পণ্য দেখুন" : "Browse Products"}
                                </Link>
                            </section>
                        ) : (
                            <AnimatePresence mode="wait">
                                <motion.div
                                    key={activeTab}
                                    initial={{ opacity: 0 }}
                                    animate={{ opacity: 1 }}
                                    exit={{ opacity: 0 }}
                                    transition={{ duration: 0.3, ease: SMOOTH_GLIDE }}
                                    className="space-y-5"
                                >
                                    {filteredOrders.map((order, orderIdx) => {
                                        const statusInfo = getStatusConfig(
                                            order.orderStatus,
                                            isBangla
                                        );
                                        const StatusIcon = statusInfo.Icon;
                                        const subtotal =
                                            (Number(order.totalAmount) || 0) -
                                            (Number(order.deliveryCharge) || 0);

                                        return (
                                            <motion.article
                                                key={order._id}
                                                initial={{ opacity: 0, y: 26 }}
                                                whileInView={{ opacity: 1, y: 0 }}
                                                viewport={VIEWPORT_ONCE}
                                                transition={{
                                                    duration: 0.9,
                                                    delay: Math.min(orderIdx, 4) * 0.1,
                                                    ease: SMOOTH_GLIDE,
                                                }}
                                                className="overflow-hidden rounded-2xl border border-[#eee5d6] bg-white shadow-[0_8px_30px_rgba(54,58,39,0.06)]"
                                            >
                                            {/* ============ Order Card Header ============ */}
                                            <header className="flex flex-wrap items-center justify-between gap-3 border-b border-[#eee8df] bg-[#f8fbf9] px-3.5 py-3.5 sm:px-6 sm:py-4">
                                                <div className="flex min-w-0 flex-wrap items-center gap-3 sm:gap-4">
                                                    <div className="min-w-0">
                                                        <span className="text-[11px] font-medium uppercase tracking-wider text-black/45">
                                                            {isBangla
                                                                ? "অর্ডার আইডি"
                                                                : "Order ID"}
                                                        </span>
                                                        <p className="break-all font-mono text-xs font-bold text-dark sm:text-sm">
                                                            {order.tran_id}
                                                        </p>
                                                    </div>

                                                    <div className="hidden h-7 w-px bg-[#e2e8e4] sm:block" />

                                                    <div className="flex items-center gap-1.5 text-xs text-black/60">
                                                        <Calendar size={14} />
                                                        <span>
                                                            {new Date(
                                                                order.createdAt
                                                            ).toLocaleDateString(
                                                                isBangla
                                                                    ? "bn-BD"
                                                                    : "en-US",
                                                                {
                                                                    year: "numeric",
                                                                    month: "short",
                                                                    day: "numeric",
                                                                    hour: "2-digit",
                                                                    minute: "2-digit",
                                                                }
                                                            )}
                                                        </span>
                                                    </div>
                                                </div>

                                                <div className="flex flex-wrap items-center gap-2.5">
                                                    <span className="inline-flex items-center gap-1.5 rounded-full border border-[#dfe7e2] bg-white px-3 py-1 text-xs font-medium text-dark">
                                                        <CreditCard size={13} />
                                                        <span className="uppercase">
                                                            {order.paymentMethod ||
                                                                "COD"}
                                                        </span>
                                                    </span>

                                                    <span
                                                        className={`inline-flex items-center gap-1.5 rounded-full border px-3 py-1 text-xs font-semibold ${statusInfo.badgeClass}`}
                                                    >
                                                        <StatusIcon size={14} />
                                                        <span>
                                                            {statusInfo.label}
                                                        </span>
                                                    </span>

                                                    <button
                                                        type="button"
                                                        onClick={() =>
                                                            printOrderInvoice({
                                                                order,
                                                                isBangla,
                                                            })
                                                        }
                                                        className="inline-flex cursor-pointer items-center gap-1.5 rounded-full border border-[#1e4326]/25 bg-white px-3 py-1 text-xs font-semibold text-[#1e4326] transition hover:border-[#1e4326] hover:bg-[#1e4326] hover:text-white"
                                                    >
                                                        <Printer size={13} />
                                                        <span>
                                                            {isBangla
                                                                ? "প্রিন্ট ইনভয়েস"
                                                                : "Print Invoice"}
                                                        </span>
                                                    </button>
                                                </div>
                                            </header>

                                            {/* ============ Order Tracking Progress Bar ============ */}
                                            <div className="border-b border-[#f0ece3] bg-white px-5 py-3.5 sm:px-6">
                                                {order.orderStatus ===
                                                "cancelled" ? (
                                                    <div className="flex items-center gap-2 rounded-xl border border-red-200 bg-red-50/70 px-3.5 py-2 text-xs font-semibold text-red-700">
                                                        <XCircle size={15} />
                                                        <span>
                                                            {isBangla
                                                                ? "এই অর্ডারটি বাতিল করা হয়েছে।"
                                                                : "This order has been cancelled."}
                                                        </span>
                                                    </div>
                                                ) : (
                                                    (() => {
                                                        const activeStep =
                                                            order.orderStatus ===
                                                            "delivered"
                                                                ? 2
                                                                : order.orderStatus ===
                                                                  "processing"
                                                                ? 1
                                                                : 0;
                                                        const steps = [
                                                            {
                                                                en: "Order Placed",
                                                                bn: "অর্ডার গৃহীত",
                                                                Icon: Clock,
                                                            },
                                                            {
                                                                en: "Processing",
                                                                bn: "প্রসেসিং চলছে",
                                                                Icon: Truck,
                                                            },
                                                            {
                                                                en: "Delivered",
                                                                bn: "ডেলিভারি সম্পন্ন",
                                                                Icon: CheckCircle2,
                                                            },
                                                        ];
                                                        return (
                                                            <div className="relative flex items-center justify-between">
                                                                <div className="absolute left-4 right-4 top-3.5 h-0.5 bg-[#e8e3d8]" />
                                                                <motion.div
                                                                    initial={{ width: "0%" }}
                                                                    whileInView={{
                                                                        width:
                                                                            activeStep === 0
                                                                                ? "0%"
                                                                                : activeStep === 1
                                                                                ? "50%"
                                                                                : "calc(100% - 2rem)",
                                                                    }}
                                                                    viewport={VIEWPORT_ONCE}
                                                                    transition={{
                                                                        duration: 1.05,
                                                                        delay: 0.25,
                                                                        ease: SMOOTH_GLIDE,
                                                                    }}
                                                                    className="absolute left-4 top-3.5 h-0.5 bg-[#1e4326]"
                                                                />
                                                                {steps.map(
                                                                    (
                                                                        step,
                                                                        idx
                                                                    ) => {
                                                                        const done =
                                                                            idx <=
                                                                            activeStep;
                                                                        const StepIcon =
                                                                            step.Icon;
                                                                        return (
                                                                            <div
                                                                                key={
                                                                                    step.en
                                                                                }
                                                                                className="relative z-10 flex flex-col items-center gap-1 bg-white px-2"
                                                                            >
                                                                                <span
                                                                                    className={`flex h-7 w-7 items-center justify-center rounded-full border text-xs transition ${
                                                                                        done
                                                                                            ? "border-[#1e4326] bg-[#1e4326] text-white shadow-2xs"
                                                                                            : "border-[#dfd8c8] bg-[#faf7f0] text-[#96a094]"
                                                                                    }`}
                                                                                >
                                                                                    <StepIcon
                                                                                        size={
                                                                                            13
                                                                                        }
                                                                                    />
                                                                                </span>
                                                                                <span
                                                                                    className={`text-[10px] font-semibold sm:text-[11px] ${
                                                                                        done
                                                                                            ? "text-[#162d1b]"
                                                                                            : "text-[#8b9489]"
                                                                                    }`}
                                                                                >
                                                                                    {isBangla
                                                                                        ? step.bn
                                                                                        : step.en}
                                                                                </span>
                                                                            </div>
                                                                        );
                                                                    }
                                                                )}
                                                            </div>
                                                        );
                                                    })()
                                                )}
                                            </div>

                                            {/* ============ Order Body ============ */}
                                            <div className="grid grid-cols-1 gap-4 p-3.5 sm:gap-6 sm:p-6 lg:grid-cols-[1.5fr_1fr]">
                                                {/* ============ Ordered Items ============ */}
                                                <div className="min-w-0">
                                                    <h3 className="mb-3 text-xs font-bold uppercase tracking-wider text-black/50">
                                                        {isBangla
                                                            ? `অর্ডারকৃত পণ্যসমূহ (${
                                                                  order
                                                                      .orderItems
                                                                      ?.length ||
                                                                  0
                                                              })`
                                                            : `Ordered Items (${
                                                                  order
                                                                      .orderItems
                                                                      ?.length ||
                                                                  0
                                                              })`}
                                                    </h3>

                                                    <div className="divide-y divide-[#f0ece3] rounded-xl border border-[#eee8df] bg-[#fdfcf9]">
                                                        {order.orderItems?.map(
                                                            (item, idx) => {
                                                                const populatedProduct =
                                                                    typeof item.product_id ===
                                                                    "object"
                                                                        ? item.product_id
                                                                        : null;
                                                                const productId =
                                                                    populatedProduct?._id ||
                                                                    item.product_id;
                                                                const thumb =
                                                                    populatedProduct
                                                                        ?.images?.[0];
                                                                const itemName =
                                                                    (isBangla
                                                                        ? populatedProduct
                                                                              ?.name
                                                                              ?.bn ||
                                                                          populatedProduct
                                                                              ?.name
                                                                              ?.en
                                                                        : populatedProduct
                                                                              ?.name
                                                                              ?.en ||
                                                                          populatedProduct
                                                                              ?.name
                                                                              ?.bn) ||
                                                                    item.name;
                                                                const itemUnit =
                                                                    (isBangla
                                                                        ? populatedProduct
                                                                              ?.unit
                                                                              ?.bn ||
                                                                          populatedProduct
                                                                              ?.unit
                                                                              ?.en
                                                                        : populatedProduct
                                                                              ?.unit
                                                                              ?.en ||
                                                                          populatedProduct
                                                                              ?.unit
                                                                              ?.bn) ||
                                                                    item.unit;
                                                                const qty =
                                                                    Number(
                                                                        item.cartQuantity
                                                                    ) || 1;
                                                                const lineTotal =
                                                                    (Number(
                                                                        item.price
                                                                    ) || 0) *
                                                                    qty;

                                                                return (
                                                                    <div
                                                                        key={
                                                                            item._id ||
                                                                            idx
                                                                        }
                                                                        className="flex items-center justify-between gap-2.5 p-3 sm:gap-3 sm:p-3.5"
                                                                    >
                                                                        <div className="flex min-w-0 flex-1 items-center gap-2.5 overflow-hidden sm:gap-3">
                                                                            {thumb ? (
                                                                                <Image
                                                                                    src={
                                                                                        thumb
                                                                                    }
                                                                                    alt={
                                                                                        itemName
                                                                                    }
                                                                                    width={
                                                                                        48
                                                                                    }
                                                                                    height={
                                                                                        48
                                                                                    }
                                                                                    className="h-11 w-11 shrink-0 rounded-lg border border-[#e8e2d5] object-cover sm:h-12 sm:w-12"
                                                                                />
                                                                            ) : (
                                                                                <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-lg bg-primary/10 text-primary sm:h-12 sm:w-12">
                                                                                    <Package
                                                                                        size={
                                                                                            18
                                                                                        }
                                                                                    />
                                                                                </div>
                                                                            )}

                                                                            <div className="min-w-0 flex-1 overflow-hidden">
                                                                                {productId ? (
                                                                                    <Link
                                                                                        href={`/products/${productId}`}
                                                                                        className="block truncate text-xs font-semibold text-dark hover:text-primary sm:text-sm"
                                                                                    >
                                                                                        {
                                                                                            itemName
                                                                                        }
                                                                                    </Link>
                                                                                ) : (
                                                                                    <p className="truncate text-xs font-semibold text-dark sm:text-sm">
                                                                                        {
                                                                                            itemName
                                                                                        }
                                                                                    </p>
                                                                                )}
                                                                                <p className="mt-0.5 truncate text-[11px] text-black/55 sm:text-xs">
                                                                                    {
                                                                                        itemUnit
                                                                                    }{" "}
                                                                                    •{" "}
                                                                                    {formatPrice(
                                                                                        item.price
                                                                                    )}{" "}
                                                                                    ×{" "}
                                                                                    {
                                                                                        qty
                                                                                    }
                                                                                </p>
                                                                            </div>
                                                                        </div>

                                                                        <span className="shrink-0 text-xs font-bold text-dark sm:text-sm">
                                                                            {formatPrice(
                                                                                lineTotal
                                                                            )}
                                                                        </span>
                                                                    </div>
                                                                );
                                                            }
                                                        )}
                                                    </div>
                                                </div>

                                                {/* ============ Delivery Info & Price Summary ============ */}
                                                <div className="flex min-w-0 flex-col justify-between gap-4 rounded-xl border border-[#eee8df] bg-[#f8fbf9] p-3.5 sm:p-4">
                                                    <div>
                                                        <h3 className="mb-2.5 text-xs font-bold uppercase tracking-wider text-black/50">
                                                            {isBangla
                                                                ? "ডেলিভারি ঠিকানা"
                                                                : "Delivery Details"}
                                                        </h3>
                                                        <div className="space-y-1.5 text-xs text-dark/80">
                                                            <p className="flex items-center gap-2 font-semibold text-dark">
                                                                <User
                                                                    size={14}
                                                                    className="text-primary"
                                                                />
                                                                <span>
                                                                    {
                                                                        order
                                                                            .deliveryDetails
                                                                            ?.name
                                                                    }
                                                                </span>
                                                            </p>
                                                            <p className="flex items-center gap-2">
                                                                <Phone
                                                                    size={14}
                                                                    className="text-primary"
                                                                />
                                                                <span>
                                                                    {
                                                                        order
                                                                            .deliveryDetails
                                                                            ?.phone
                                                                    }
                                                                </span>
                                                            </p>
                                                            <p className="flex items-start gap-2">
                                                                <MapPin
                                                                    size={14}
                                                                    className="mt-0.5 shrink-0 text-primary"
                                                                />
                                                                <span>
                                                                    {
                                                                        order
                                                                            .deliveryDetails
                                                                            ?.address
                                                                    }
                                                                    {order
                                                                        .deliveryDetails
                                                                        ?.thana
                                                                        ? `, ${order.deliveryDetails.thana}`
                                                                        : ""}
                                                                    {order
                                                                        .deliveryDetails
                                                                        ?.district
                                                                        ? `, ${order.deliveryDetails.district}`
                                                                        : ""}
                                                                </span>
                                                            </p>
                                                            {order
                                                                .deliveryDetails
                                                                ?.note && (
                                                                <p className="mt-1 rounded-lg bg-white p-2 text-[11px] italic text-black/60">
                                                                    {isBangla
                                                                        ? "নোট: "
                                                                        : "Note: "}
                                                                    {
                                                                        order
                                                                            .deliveryDetails
                                                                            .note
                                                                    }
                                                                </p>
                                                            )}
                                                        </div>
                                                    </div>

                                                    <div className="space-y-1.5 border-t border-[#e2ebe5] pt-3 text-xs">
                                                        <div className="flex justify-between text-black/60">
                                                            <span>
                                                                {isBangla
                                                                    ? "সাবটোটাল"
                                                                    : "Subtotal"}
                                                            </span>
                                                            <span>
                                                                {formatPrice(
                                                                    subtotal
                                                                )}
                                                            </span>
                                                        </div>
                                                        <div className="flex justify-between text-black/60">
                                                            <span>
                                                                {isBangla
                                                                    ? "ডেলিভারি চার্জ"
                                                                    : "Delivery Charge"}
                                                            </span>
                                                            <span>
                                                                {formatPrice(
                                                                    order.deliveryCharge
                                                                )}
                                                            </span>
                                                        </div>
                                                        <div className="flex justify-between border-t border-[#e2ebe5] pt-2 text-sm font-bold text-primary">
                                                            <span>
                                                                {isBangla
                                                                    ? "সর্বমোট"
                                                                    : "Total Amount"}
                                                            </span>
                                                            <span>
                                                                {formatPrice(
                                                                    order.totalAmount
                                                                )}
                                                            </span>
                                                        </div>
                                                    </div>
                                                </div>
                                            </div>
                                        </motion.article>
                                    );
                                })}
                                </motion.div>
                            </AnimatePresence>
                        )}
                    </div>
                )}
            </div>
        </main>
    );
};

export default MyOrdersPage;

