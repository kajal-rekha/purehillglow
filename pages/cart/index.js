"use client";

import { AnimatePresence, motion } from "framer-motion";
import Image from "next/image";
import Link from "next/link";
import { useEffect, useMemo, useState } from "react";
import { useDispatch, useSelector } from "react-redux";
import { ScrollReveal, VIEWPORT_ONCE } from "@/components/shared/MotionPrimitives";
import {
  ArrowRight,
  ChevronRight,
  Eye,
  Headphones,
  Leaf,
  Minus,
  PackageCheck,
  Plus,
  ShieldCheck,
  ShoppingBag,
  ShoppingCart,
  Trash2,
  Truck,
} from "lucide-react";
import {
  addToCart,
  clearCart,
  decreaseCart,
  increaseCart,
  removeFromCart,
} from "@/redux/features/cart/cartSlice";

const localized = (value, language) => {
  if (typeof value === "string") return value;
  return language === "bn" ? value?.bn || value?.en : value?.en || value?.bn;
};

const SMOOTH_GLIDE = [0.22, 0.61, 0.36, 1];

const getAvailableStock = (item) =>
  item.stock == null ? Infinity : Math.max(Number(item.stock) || 0, 0);

const CartPage = () => {
  const dispatch = useDispatch();
  const language = useSelector((state) => state.language.language);
  const cartItems = useSelector((state) => state.cart.cartItems);
  const isBangla = language === "bn";
  const [recommendations, setRecommendations] = useState([]);
  const [recommendationsError, setRecommendationsError] = useState(false);

  useEffect(() => {
    const controller = new AbortController();

    const fetchRecommendations = async () => {
      try {
        const response = await fetch("/api/products", {
          signal: controller.signal,
        });
        if (!response.ok) {
          throw new Error(`Failed to load products (${response.status}).`);
        }

        const products = await response.json();
        if (!Array.isArray(products)) {
          throw new Error("Unexpected products response format.");
        }

        setRecommendations(products.filter((item) => item.images?.[0]));
      } catch (error) {
        if (error.name !== "AbortError") {
          console.error("Failed to load cart recommendations:", error);
          setRecommendationsError(true);
        }
      }
    };

    fetchRecommendations();
    return () => controller.abort();
  }, []);

  const formatPrice = (price) =>
    `৳${Number(price || 0).toLocaleString(isBangla ? "bn-BD" : "en-BD")}`;

  const totals = useMemo(() => {
    const currentSubtotal = cartItems.reduce(
      (total, item) =>
        total + (Number(item.price) || 0) * (Number(item.cartQuantity) || 0),
      0
    );
    const originalSubtotal = cartItems.reduce((total, item) => {
      const price = Number(item.price) || 0;
      const discount = Number(item.discount) || 0;
      const originalPrice =
        discount > 0 && discount < 100
          ? Math.round(price / (1 - discount / 100))
          : price;
      return total + originalPrice * (Number(item.cartQuantity) || 0);
    }, 0);
    const discount = Math.max(originalSubtotal - currentSubtotal, 0);
    const delivery = cartItems.length === 0 ? 0 : 150;
    const quantity = cartItems.reduce(
      (total, item) => total + (Number(item.cartQuantity) || 0),
      0
    );

    return {
      currentSubtotal,
      originalSubtotal,
      discount,
      delivery,
      total: originalSubtotal - discount + delivery,
      quantity,
    };
  }, [cartItems]);

  const recommendedProducts = recommendations
    .filter((item) => !cartItems.some((cartItem) => cartItem._id === item._id))
    .slice(0, 4);

  return (
    <main className="min-h-screen overflow-x-clip bg-[#fbf8f2] pb-10 pt-[100px] sm:pt-[116px]">
      <section className="relative overflow-hidden bg-[linear-gradient(110deg,#14391f_0%,#1d4929_55%,#375c37_100%)] text-white">
        <div className="pointer-events-none absolute -right-10 -top-20 h-56 w-56 rounded-full border-[28px] border-white/5" />
        <Leaf
          aria-hidden="true"
          className="phg-float-slow pointer-events-none absolute -bottom-8 right-[12%] h-28 w-28 rotate-[-35deg] text-white/10 sm:h-32 sm:w-32"
        />
        <div className="wrapper relative mx-auto flex min-h-36 flex-col justify-center px-4 py-6 sm:min-h-40 sm:px-6 sm:py-7">
          <motion.nav
            initial={{ opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.95, ease: SMOOTH_GLIDE }}
            aria-label={isBangla ? "ব্রেডক্রাম্ব" : "Breadcrumb"}
            className="mb-3 flex items-center gap-2 text-[11px] text-white/75"
          >
            <Link href="/" className="transition hover:text-white">
              {isBangla ? "হোম" : "Home"}
            </Link>
            <ChevronRight size={13} />
            <span className="font-semibold text-[#efc477]">
              {isBangla ? "কার্ট" : "Cart"}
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
                আপনার শপিং <span className="text-[#efc477]">কার্ট</span>
              </>
            ) : (
              <>
                Your Shopping <span className="text-[#efc477]">Cart</span>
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
              ? "পণ্যগুলো দেখুন এবং অর্ডার সম্পন্ন করুন"
              : "Review your items and proceed to checkout"}
          </motion.p>
        </div>
      </section>

      <div className="wrapper mx-auto px-4 sm:px-6">
        {cartItems.length === 0 ? (
          <motion.section
            initial={{ opacity: 0, y: 24, scale: 0.98 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            transition={{ duration: 1.0, delay: 0.16, ease: SMOOTH_GLIDE }}
            className="mx-auto my-10 flex max-w-xl flex-col items-center rounded-2xl border border-[#eee5d6] bg-white px-6 py-12 text-center shadow-sm"
          >
            <span className="phg-float-gentle flex h-16 w-16 items-center justify-center rounded-full bg-[#edf2e7] text-[#24452c]">
              <ShoppingBag size={30} />
            </span>
            <h2 className="mt-4 font-playfair text-2xl font-bold text-[#24452c]">
              {isBangla ? "আপনার কার্ট খালি" : "Your cart is empty"}
            </h2>
            <p className="mt-2 text-sm text-dark/65">
              {isBangla
                ? "পছন্দের পণ্য কার্টে যোগ করে এখানে দেখতে পাবেন।"
                : "Add your favorite products and they will appear here."}
            </p>
            <Link
              href="/products"
              className="phg-btn-shine mt-5 inline-flex items-center gap-2 rounded-xl bg-[#20452b] px-5 py-3 text-sm font-semibold text-white transition hover:bg-[#17351f]"
            >
              {isBangla ? "কেনাকাটা শুরু করুন" : "Start Shopping"}
              <ArrowRight size={16} />
            </Link>
          </motion.section>
        ) : (
          <>
            <section className="relative z-10 -mt-5 grid items-start gap-4 lg:grid-cols-[minmax(0,1.8fr)_minmax(290px,0.82fr)] lg:gap-5">
              <div className="overflow-hidden rounded-2xl border border-[#eee5d6] bg-white shadow-[0_8px_30px_rgba(54,58,39,0.07)]">
                <header className="flex items-center justify-between border-b border-[#eee8df] px-4 py-3.5 sm:px-5">
                  <motion.h2
                    initial={{ opacity: 0, x: -14 }}
                    animate={{ opacity: 1, x: 0 }}
                    transition={{ duration: 0.9, delay: 0.16, ease: SMOOTH_GLIDE }}
                    className="flex items-center gap-2 font-playfair text-lg font-bold text-[#203c28]"
                  >
                    <ShoppingCart size={19} />
                    {isBangla ? "কার্টের পণ্য" : "Cart Items"} (
                    {cartItems.length.toLocaleString(isBangla ? "bn-BD" : "en-BD")})
                  </motion.h2>
                  <motion.button
                    type="button"
                    initial={{ opacity: 0, x: 14 }}
                    animate={{ opacity: 1, x: 0 }}
                    transition={{ duration: 0.9, delay: 0.22, ease: SMOOTH_GLIDE }}
                    whileTap={{ scale: 0.95 }}
                    onClick={() => dispatch(clearCart())}
                    className="inline-flex cursor-pointer items-center gap-1.5 text-[11px] font-medium text-dark/60 transition hover:text-red-600 sm:text-xs"
                  >
                    <Trash2 size={14} />
                    {isBangla ? "সব মুছুন" : "Clear Cart"}
                  </motion.button>
                </header>

                <ul className="divide-y divide-[#eee8df] px-4 sm:px-5">
                  <AnimatePresence mode="popLayout">
                    {cartItems.map((item, idx) => {
                      const itemName = localized(item.name, language);
                      const price = Number(item.price) || 0;
                      const quantity = Number(item.cartQuantity) || 1;
                      const itemTotal = price * quantity;
                      const stock = getAvailableStock(item);
                      const originalPrice =
                        Number(item.discount) > 0 && Number(item.discount) < 100
                          ? Math.round(price / (1 - Number(item.discount) / 100))
                          : null;

                      return (
                        <motion.li
                          key={item._id}
                          layout
                          initial={{ opacity: 0, y: 22 }}
                          animate={{ opacity: 1, y: 0 }}
                          exit={{ opacity: 0, x: -24, scale: 0.96 }}
                          transition={{
                            duration: 0.85,
                            delay: 0.2 + Math.min(idx, 5) * 0.1,
                            ease: SMOOTH_GLIDE,
                          }}
                          className="grid grid-cols-[76px_minmax(0,1fr)] gap-3 py-4 sm:grid-cols-[100px_minmax(0,1fr)_auto] sm:items-center sm:gap-4"
                        >
                        <Link
                          href={`/products/${item._id}`}
                          className="relative aspect-square overflow-hidden rounded-xl border border-[#eee8df] bg-[#f2eee4]"
                          aria-label={
                            isBangla
                              ? `${itemName} পণ্যের বিস্তারিত`
                              : `${itemName} product details`
                          }
                        >
                          {item.images?.[0] ? (
                            <Image
                              src={item.images[0]}
                              alt={itemName || "Product"}
                              fill
                              sizes="(max-width: 640px) 76px, 100px"
                              className="object-cover"
                            />
                          ) : (
                            <span className="flex h-full items-center justify-center text-[#315d3b]">
                              <Leaf size={24} />
                            </span>
                          )}
                          {Number(item.discount) > 0 && (
                            <span className="absolute left-1 top-1 rounded-full bg-[#21472b] px-1.5 py-0.5 text-[9px] font-bold text-white">
                              -{item.discount}%
                            </span>
                          )}
                        </Link>

                        <div className="min-w-0">
                          <Link
                            href={`/products/${item._id}`}
                            className="line-clamp-1 text-sm font-semibold text-[#253c2b] hover:text-[#43804e]"
                          >
                            {itemName}
                          </Link>
                          <p className="mt-0.5 truncate text-[11px] text-dark/60">
                            {localized(item.description, language)}
                          </p>
                          <div className="mt-1.5 flex flex-wrap items-center gap-2">
                            <span className="text-sm font-bold text-[#24452c]">
                              {formatPrice(price)}
                            </span>
                            {originalPrice && (
                              <span className="text-[10px] text-dark/45 line-through">
                                {formatPrice(originalPrice)}
                              </span>
                            )}
                            {item.unit && (
                              <span className="text-[10px] text-dark/55">
                                · {localized(item.unit, language)}
                              </span>
                            )}
                          </div>
                          <p
                            className={`mt-1 inline-flex items-center gap-1 text-[10px] ${
                              stock > 0 ? "text-[#43804e]" : "text-red-600"
                            }`}
                          >
                            <span
                              className={`h-1.5 w-1.5 rounded-full ${
                                stock > 0 ? "bg-[#56a85a]" : "bg-red-500"
                              }`}
                            />
                            {stock > 0
                              ? isBangla
                                ? `${Math.max(stock - quantity, 0).toLocaleString("bn-BD")} টি বাকি`
                                : `${Math.max(stock - quantity, 0).toLocaleString("en-BD")} in stock`
                              : isBangla
                                ? "স্টকে নেই"
                                : "Out of stock"}
                          </p>
                          <div className="mt-2 flex items-center gap-3">
                            <div className="flex h-8 items-center rounded-full border border-[#e7dfd2] bg-[#fffdfa]">
                              <button
                                type="button"
                                onClick={() => dispatch(decreaseCart(item))}
                                disabled={quantity <= 1}
                                aria-label={
                                  isBangla ? "পরিমাণ কমান" : "Decrease quantity"
                                }
                                className="flex h-full w-8 items-center justify-center text-[#435244] hover:text-[#1f432b] disabled:cursor-not-allowed disabled:opacity-40"
                              >
                                <Minus size={13} />
                              </button>
                              <span className="min-w-6 text-center text-xs font-semibold">
                                {quantity.toLocaleString(
                                  isBangla ? "bn-BD" : "en-BD"
                                )}
                              </span>
                              <button
                                type="button"
                                onClick={() => dispatch(increaseCart(item))}
                                disabled={quantity >= stock}
                                aria-label={
                                  isBangla ? "পরিমাণ বাড়ান" : "Increase quantity"
                                }
                                className="flex h-full w-8 items-center justify-center text-[#435244] hover:text-[#1f432b] disabled:cursor-not-allowed disabled:opacity-40"
                              >
                                <Plus size={13} />
                              </button>
                            </div>
                            <button
                              type="button"
                              onClick={() => dispatch(removeFromCart(item._id))}
                              className="inline-flex items-center gap-1 text-[10px] text-dark/55 transition hover:text-red-600"
                            >
                              <Trash2 size={12} />
                              {isBangla ? "মুছুন" : "Remove"}
                            </button>
                          </div>
                        </div>

                        <p className="col-start-2 text-right text-sm font-bold text-[#203c28] sm:col-start-3 sm:row-start-1">
                          {formatPrice(itemTotal)}
                        </p>
                      </motion.li>
                    );
                  })}
                  </AnimatePresence>
                </ul>
              </div>

              <aside className="overflow-hidden rounded-2xl border border-[#eee5d6] bg-white shadow-[0_8px_30px_rgba(54,58,39,0.07)] lg:sticky lg:top-32">
                <div className="bg-[#183d23] px-4 py-3 text-white">
                  <motion.h2
                    initial={{ opacity: 0, x: -12 }}
                    animate={{ opacity: 1, x: 0 }}
                    transition={{ duration: 0.9, delay: 0.18, ease: SMOOTH_GLIDE }}
                    className="flex items-center gap-2 font-playfair text-lg font-bold text-white"
                  >
                    <PackageCheck size={18} />
                    {isBangla ? "অর্ডারের সারাংশ" : "Order Summary"}
                  </motion.h2>
                </div>
                <motion.div
                  initial={{ opacity: 0, y: 16 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ duration: 1.0, delay: 0.26, ease: SMOOTH_GLIDE }}
                  className="space-y-3 p-4 sm:p-5"
                >
                  <div className="flex justify-between gap-3 text-xs text-dark/75">
                    <span>
                      {isBangla ? "সাবটোটাল" : "Subtotal"} (
                      {totals.quantity.toLocaleString(
                        isBangla ? "bn-BD" : "en-BD"
                      )}{" "}
                      {isBangla ? "টি পণ্য" : "items"})
                    </span>
                    <span className="font-medium text-dark">
                      {formatPrice(totals.originalSubtotal)}
                    </span>
                  </div>
                  <div className="flex justify-between gap-3 text-xs text-dark/75">
                    <span className="inline-flex items-center gap-1">
                      {isBangla ? "ডেলিভারি চার্জ" : "Delivery Charge"}
                      <Truck size={12} />
                    </span>
                    <span className="font-medium text-dark">
                      {totals.delivery === 0
                        ? isBangla
                          ? "ফ্রি"
                          : "Free"
                        : formatPrice(totals.delivery)}
                    </span>
                  </div>
                  <div className="flex justify-between gap-3 text-xs text-[#43804e]">
                    <span>{isBangla ? "ছাড়" : "Discount"}</span>
                    <span className="font-semibold">
                      - {formatPrice(totals.discount)}
                    </span>
                  </div>
                  <div className="border-t border-dashed border-[#ddd7ca] pt-3">
                    <div className="flex items-center justify-between gap-3">
                      <span className="font-playfair text-base font-bold text-[#203c28]">
                        {isBangla ? "সর্বমোট" : "Grand Total"}
                      </span>
                      <span className="text-xl font-bold text-[#203c28]">
                        {formatPrice(totals.total)}
                      </span>
                    </div>
                  </div>
                  <Link
                    href="/checkout"
                    className="phg-btn-shine group flex min-h-11 items-center justify-center gap-2 rounded-xl bg-[#edbd68] px-4 text-sm font-bold text-[#33240c] shadow-sm transition hover:bg-[#e6ad4f] active:scale-[0.98]"
                  >
                    <ShoppingBag size={16} />
                    {isBangla ? "অর্ডার সম্পন্ন করুন" : "Proceed to Checkout"}
                    <ArrowRight
                      size={16}
                      className="transition-transform duration-300 group-hover:translate-x-1"
                    />
                  </Link>
                  <div className="flex items-center justify-center gap-2 rounded-lg bg-[#f0f2e4] px-3 py-2 text-center text-[10px] leading-4 text-[#344b31]">
                    <ShieldCheck size={17} className="shrink-0" />
                    {isBangla
                      ? "আপনার অর্ডার নিরাপদ ও সুরক্ষিত"
                      : "Your order is safe & secure"}
                  </div>
                </motion.div>
              </aside>
            </section>

            <ScrollReveal
              direction="up"
              distance={26}
              duration={0.95}
              className="mt-6 grid grid-cols-2 overflow-hidden rounded-2xl border border-[#f0ebdd] bg-[#f4f2e5] sm:grid-cols-4"
            >
              {[
                {
                  icon: Leaf,
                  title: isBangla ? "১০০% খাঁটি" : "100% Authentic",
                  detail: isBangla ? "সরাসরি বান্দরবান থেকে" : "Direct from Bandarban",
                },
                {
                  icon: PackageCheck,
                  title: isBangla ? "ক্যাশ অন ডেলিভারি" : "Cash on Delivery",
                  detail: isBangla ? "পণ্য হাতে পেয়ে পেমেন্ট" : "Pay when you receive",
                },
                {
                  icon: Truck,
                  title: isBangla ? "দ্রুত ডেলিভারি" : "Fast Delivery",
                  detail: isBangla ? "সারা বাংলাদেশের ৬৪ জেলায়" : "Across 64 Districts",
                },
                {
                  icon: Headphones,
                  title: isBangla ? "সরাসরি সাপোর্ট" : "Direct Support",
                  detail: isBangla ? "০১৭৬২-১৪৪২০০" : "01762-144200",
                },
              ].map(({ icon: Icon, title, detail }, index) => (
                <div
                  key={title}
                  className={`flex items-center gap-2.5 px-3 py-3.5 sm:px-4 ${
                    index % 2 === 0 ? "border-r border-[#dedbc9]" : ""
                  } ${
                    index < 2 ? "border-b border-[#dedbc9] sm:border-b-0" : ""
                  } ${index === 2 ? "sm:border-l" : ""} ${
                    index === 1 ? "sm:border-r" : ""
                  }`}
                >
                  <Icon size={20} className="shrink-0 text-[#24452c]" />
                  <div className="min-w-0">
                    <p className="truncate text-[11px] font-bold text-[#273b2b] sm:text-xs">
                      {title}
                    </p>
                    <p className="truncate text-[10px] text-dark/60 sm:text-[11px]">
                      {detail}
                    </p>
                  </div>
                </div>
              ))}
            </ScrollReveal>

            {recommendedProducts.length > 0 && (
              <section className="mt-9">
                <ScrollReveal
                  direction="up"
                  distance={22}
                  duration={0.9}
                  className="mb-5 flex items-center justify-center gap-3"
                >
                  <span className="h-px w-10 bg-[#c4cdb9]" />
                  <h2 className="font-playfair text-xl font-bold text-[#18311d] sm:text-2xl">
                    {isBangla ? "আপনার পছন্দ হতে পারে" : "You May Also Like"}
                  </h2>
                  <Leaf size={15} className="text-[#315d3b]" />
                  <span className="h-px w-10 bg-[#c4cdb9]" />
                </ScrollReveal>
                <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-4 sm:gap-4">
                  {recommendedProducts.map((item, recIdx) => {
                    const itemName = localized(item.name, language);
                    const itemUnit = localized(item.unit, language);
                    const itemDiscount = Number(item.discount) || 0;
                    const itemOriginalPrice =
                      itemDiscount > 0 && itemDiscount < 100
                        ? Math.round(Number(item.price) / (1 - itemDiscount / 100))
                        : null;

                    return (
                      <motion.article
                        key={item._id}
                        initial={{ opacity: 0, y: 26 }}
                        whileInView={{ opacity: 1, y: 0 }}
                        viewport={VIEWPORT_ONCE}
                        transition={{
                          duration: 0.85,
                          delay: recIdx * 0.1,
                          ease: SMOOTH_GLIDE,
                        }}
                        className="group flex flex-col overflow-hidden rounded-2xl border border-[#ebe3d3] bg-white transition-all duration-300 hover:border-[#cad6c1] hover:shadow-[0_14px_30px_rgba(24,52,30,0.08)]"
                      >
                        <Link
                          href={`/products/${item._id}`}
                          className="relative block aspect-square overflow-hidden bg-[#f7f3ea] [clip-path:inset(0)]"
                        >
                          <Image
                            src={item.images[0]}
                            alt={itemName || "Product"}
                            fill
                            sizes="(max-width: 640px) 48vw, (max-width: 1024px) 32vw, 23vw"
                            className={`object-cover object-center transition-all duration-1000 ease-[cubic-bezier(0.22,0.61,0.36,1)] ${
                              item.images?.[1]
                                ? "opacity-100 group-hover:scale-105 group-hover:opacity-0"
                                : "group-hover:scale-105"
                            }`}
                          />
                          {item.images?.[1] && (
                            <Image
                              src={item.images[1]}
                              alt={`${itemName || "Product"} alternate view`}
                              fill
                              sizes="(max-width: 640px) 48vw, (max-width: 1024px) 32vw, 23vw"
                              className="object-cover object-center scale-[1.02] opacity-0 transition-all duration-1000 ease-[cubic-bezier(0.22,0.61,0.36,1)] group-hover:scale-105 group-hover:opacity-100"
                            />
                          )}
                          {itemDiscount > 0 ? (
                            <span className="absolute left-2.5 top-2.5 rounded-full bg-[#a84232] px-2.5 py-1 text-[10px] font-bold text-white shadow-xs">
                              -{itemDiscount}%
                            </span>
                          ) : (
                            <span className="absolute left-2.5 top-2.5 inline-flex items-center gap-1 rounded-full border border-[#e3dac7] bg-[#fffdf8]/95 px-2.5 py-1 text-[10px] font-bold text-[#1e3f25] shadow-xs">
                              <Leaf size={10} className="text-[#3f6b36]" />
                              {isBangla ? "আসল পণ্য" : "Authentic"}
                            </span>
                          )}
                          {Number(item.stock) > 0 && (
                            <div className="pointer-events-none absolute inset-x-2 bottom-2 flex justify-center translate-y-2 opacity-0 transition-all duration-300 group-hover:translate-y-0 group-hover:opacity-100">
                              <span className="inline-flex items-center gap-1 rounded-full bg-[#1a3420]/90 px-3 py-1 text-[10px] font-semibold text-white shadow-md backdrop-blur-xs">
                                <Eye size={11} />
                                {isBangla ? "দ্রুত দেখুন" : "Quick View"}
                              </span>
                            </div>
                          )}
                        </Link>
                        <div className="flex flex-1 flex-col p-3 sm:p-3.5">
                          {itemUnit && (
                            <p className="truncate text-[10px] font-semibold uppercase tracking-[0.08em] text-[#7a8675]">
                              {itemUnit}
                            </p>
                          )}
                          <Link
                            href={`/products/${item._id}`}
                            className="mt-1 line-clamp-2 min-h-[2.3rem] text-xs font-semibold leading-snug text-[#18311d] transition-colors group-hover:text-[#2a5432] sm:text-sm"
                          >
                            {itemName}
                          </Link>
                          <div className="mt-2 flex items-baseline gap-2">
                            <span className="text-sm font-bold text-[#1e4326] sm:text-base">
                              {formatPrice(item.price)}
                            </span>
                            {itemOriginalPrice && (
                              <span className="text-xs text-[#8f958a] line-through">
                                {formatPrice(itemOriginalPrice)}
                              </span>
                            )}
                          </div>
                          <button
                            type="button"
                            onClick={() => dispatch(addToCart(item))}
                            disabled={Number(item.stock) <= 0}
                            className="mt-auto inline-flex cursor-pointer items-center justify-center gap-1.5 rounded-full border border-[#d5e1ce] bg-[#f3f7ef] py-2 text-xs font-semibold text-[#1e4025] transition hover:border-[#1e3f25] hover:bg-[#1e3f25] hover:text-white disabled:cursor-not-allowed disabled:opacity-50 sm:mt-3"
                          >
                            <ShoppingBag size={13} />
                            {Number(item.stock) <= 0
                              ? isBangla
                                ? "স্টকে নেই"
                                : "Out of Stock"
                              : isBangla
                                ? "কার্টে যোগ করুন"
                                : "Add to Cart"}
                          </button>
                        </div>
                      </motion.article>
                    );
                  })}
                </div>
              </section>
            )}
            {recommendationsError && (
              <p className="mt-4 text-center text-xs text-dark/55">
                {isBangla
                  ? "সুপারিশ করা পণ্য লোড করা যায়নি।"
                  : "Recommended products could not be loaded."}
              </p>
            )}
          </>
        )}

        <ScrollReveal direction="scale" duration={1.0}>
          <section className="relative mt-10 overflow-hidden rounded-3xl border border-[#2d5a3c] bg-[linear-gradient(115deg,#13361e_0%,#1f4d2c_52%,#2f633c_100%)] p-6 text-white shadow-[0_14px_36px_rgba(20,57,31,0.16)] sm:px-9 sm:py-8">
            <div className="pointer-events-none absolute -right-12 -top-16 h-52 w-52 rounded-full border-[24px] border-white/5" />
            <div className="pointer-events-none absolute -bottom-16 left-1/3 h-44 w-44 rounded-full bg-[#efc477]/10 blur-2xl" />
            <Leaf
              aria-hidden="true"
              className="phg-float-slow pointer-events-none absolute -bottom-6 right-[22%] h-32 w-32 rotate-[-25deg] text-white/7"
            />

          <div className="relative z-10 flex flex-col justify-between gap-6 lg:flex-row lg:items-center">
            <div className="flex items-start gap-4">
              <span className="hidden h-13 w-13 shrink-0 items-center justify-center rounded-2xl border border-white/15 bg-white/10 text-[#efc477] shadow-inner backdrop-blur-xs sm:flex">
                <Leaf size={24} />
              </span>
              <div>
                <span className="inline-flex items-center gap-1.5 rounded-full border border-[#efc477]/35 bg-[#efc477]/15 px-3 py-0.5 text-[10px] font-bold uppercase tracking-wider text-[#f5d491]">
                  {isBangla ? "খাঁটি পাহাড়ি যত্ন" : "Pure Hill Glow Promise"}
                </span>
                <h3 className="mt-1.5 font-playfair !text-2xl !font-bold leading-tight text-white sm:!text-3xl">
                  {isBangla ? (
                    <>
                      পাহাড় থেকে{" "}
                      <span className="text-[#efc477]">আপনার ঘরে</span>
                    </>
                  ) : (
                    <>
                      From the Hills to{" "}
                      <span className="text-[#efc477]">Your Home</span>
                    </>
                  )}
                </h3>
                <p className="mt-1 max-w-md !text-xs text-white/80 sm:!text-sm">
                  {isBangla
                    ? "বান্দরবানের প্রাকৃতিক সৌন্দর্য ও খাঁটি স্কিনকেয়ার পণ্য পৌঁছে যাচ্ছে আপনার হাতের মুঠোয়।"
                    : "Bringing authentic, chemical-free botanical skincare from Bandarban closer to you."}
                </p>
              </div>
            </div>

            <div className="flex flex-wrap items-center gap-3 sm:gap-4">
              <div className="hidden items-center gap-2.5 xl:flex">
                <span className="inline-flex items-center gap-1.5 rounded-xl border border-white/12 bg-white/8 px-3.5 py-2 text-xs font-medium text-white/90 backdrop-blur-xs">
                  <ShieldCheck size={15} className="text-[#efc477]" />
                  {isBangla ? "১০০% অরিজিনাল" : "100% Authentic"}
                </span>
                <span className="inline-flex items-center gap-1.5 rounded-xl border border-white/12 bg-white/8 px-3.5 py-2 text-xs font-medium text-white/90 backdrop-blur-xs">
                  <Truck size={15} className="text-[#efc477]" />
                  {isBangla ? "দ্রুত ডেলিভারি" : "Fast Delivery"}
                </span>
              </div>

              <Link
                href="/products"
                className="phg-btn-shine group inline-flex items-center gap-2 rounded-xl bg-[#efc477] px-5 py-3 text-xs font-bold text-[#153820] shadow-md transition duration-300 hover:-translate-y-0.5 hover:bg-[#f6d38c] hover:shadow-lg sm:text-sm"
              >
                <span>
                  {isBangla ? "কেনাকাটা চালিয়ে যান" : "Continue Shopping"}
                </span>
                <ArrowRight
                  size={15}
                  className="transition-transform duration-300 group-hover:translate-x-1"
                />
              </Link>
            </div>
          </div>
          </section>
        </ScrollReveal>
      </div>
    </main>
  );
};

export default CartPage;
