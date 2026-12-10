"use client";

import { AnimatePresence, motion } from "framer-motion";
import { addToCart } from "@/redux/features/cart/cartSlice";
import {
  clearWishlist,
  removeFromWishlist,
} from "@/redux/features/wishlist/wishlistSlice";
import {
  Check,
  ChevronRight,
  Eye,
  Heart,
  Leaf,
  ShoppingBag,
  ShoppingCart,
  Trash2,
} from "lucide-react";
import Image from "next/image";
import Link from "next/link";
import { useDispatch, useSelector } from "react-redux";
import toast from "react-hot-toast";

const localized = (value, language) => {
  if (typeof value === "string") return value;
  return language === "bn" ? value?.bn || value?.en : value?.en || value?.bn;
};

const SMOOTH_GLIDE = [0.22, 0.61, 0.36, 1];

const WishlistPage = () => {
  const dispatch = useDispatch();
  const language = useSelector((state) => state.language?.language);
  const wishlistItems = useSelector(
    (state) => state.wishlist?.wishlistItems || []
  );
  const cartItems = useSelector((state) => state.cart?.cartItems || []);
  const isBangla = language === "bn";

  const formatPrice = (price) =>
    `৳${Number(price || 0).toLocaleString(isBangla ? "bn-BD" : "en-BD")}`;

  const handleMoveAllToCart = () => {
    let count = 0;
    wishlistItems.forEach((product) => {
      if (Number(product.stock) > 0) {
        dispatch(addToCart(product));
        count++;
      }
    });
    if (count > 0) {
      toast.success(
        isBangla
          ? `${count}টি পণ্য কার্টে যোগ করা হয়েছে!`
          : `${count} items added to cart!`
      );
    }
  };

  return (
    <main className="min-h-screen overflow-x-clip bg-[#faf6ee] pb-16 pt-[100px] sm:pt-[116px]">
      {/* ============ Hero Banner (Matches Product Details & Store Pages) ============ */}
      <section className="relative overflow-hidden bg-[linear-gradient(110deg,#14391f_0%,#1d4929_55%,#375c37_100%)] text-white">
        <div className="pointer-events-none absolute -right-10 -top-20 h-56 w-56 rounded-full border-[28px] border-white/5" />
        <Leaf
          aria-hidden="true"
          className="phg-float-slow pointer-events-none absolute -bottom-8 right-[12%] h-28 w-28 rotate-[-35deg] text-white/10 sm:h-32 sm:w-32"
        />
        <div className="relative mx-auto flex min-h-[136px] max-w-[1400px] flex-col justify-center px-3 pb-9 pt-5 min-[360px]:px-4 sm:min-h-40 sm:px-6 sm:pb-11 sm:pt-6">
          <motion.nav
            initial={{ opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.95, ease: SMOOTH_GLIDE }}
            aria-label="Breadcrumb"
            className="mb-2 flex items-center gap-1.5 text-[11px] text-white/75"
          >
            <Link href="/" className="transition hover:text-white">
              {isBangla ? "হোম" : "Home"}
            </Link>
            <ChevronRight size={12} className="text-white/45" />
            <span className="font-semibold text-[#efc477]">
              {isBangla ? "উইশলিস্ট" : "Wishlist"}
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
                আমার <span className="text-[#efc477]">উইশলিস্ট</span>
              </>
            ) : (
              <>
                My <span className="text-[#efc477]">Wishlist</span>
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
              ? "আপনার পছন্দের তালিকায় সংরক্ষিত সকল খাঁটি স্কিনকেয়ার পণ্য"
              : "All your favorite authentic botanical skincare saved in one place"}
          </motion.p>
        </div>
      </section>

      <div className="mx-auto max-w-[1400px] px-3 min-[360px]:px-4 sm:px-6">
        {wishlistItems.length === 0 ? (
          <motion.section
            initial={{ opacity: 0, y: 24, scale: 0.98 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            transition={{ duration: 1.0, delay: 0.16, ease: SMOOTH_GLIDE }}
            className="relative z-10 mx-auto -mt-5 flex max-w-xl flex-col items-center rounded-3xl border border-[#ebe3d3] bg-white px-6 py-14 text-center shadow-[0_12px_36px_rgba(24,52,30,0.06)]"
          >
            <span className="phg-float-gentle flex h-16 w-16 items-center justify-center rounded-full bg-[#edf3e6] text-[#1e3f25]">
              <Heart size={28} />
            </span>
            <h2 className="mt-4 font-playfair text-xl font-bold text-[#162d1b] sm:text-2xl">
              {isBangla ? "আপনার উইশলিস্ট খালি" : "Your Wishlist is Empty"}
            </h2>
            <p className="mt-2 max-w-sm text-xs leading-relaxed text-[#5c685a] sm:text-sm">
              {isBangla
                ? "যেকোনো পণ্যের ওপর হার্ট (♡) আইকনে ক্লিক করে আপনার পছন্দের তালিকায় সংরক্ষণ করতে পারেন।"
                : "Tap the heart icon on any product to save your favorite items here for later."}
            </p>
            <Link
              href="/products"
              className="phg-btn-shine mt-6 inline-flex items-center gap-2 rounded-full bg-[#1e3f25] px-6 py-3 text-xs font-semibold text-white shadow-sm transition hover:bg-[#142d1a] active:scale-[0.98] sm:text-sm"
            >
              <ShoppingBag size={16} />
              <span>{isBangla ? "পণ্য ঘুরে দেখুন" : "Explore Products"}</span>
            </Link>
          </motion.section>
        ) : (
          <div className="relative z-10 -mt-6 space-y-6">
            {/* ============ Action Bar (Static Container, Animated Inner Content) ============ */}
            <div className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-[#ebe3d3] bg-white/95 px-4 py-3.5 shadow-[0_10px_30px_rgba(24,52,30,0.05)] backdrop-blur-xs sm:px-5 sm:py-4">
              <motion.p
                initial={{ opacity: 0, x: -16 }}
                animate={{ opacity: 1, x: 0 }}
                transition={{ duration: 0.95, delay: 0.16, ease: SMOOTH_GLIDE }}
                className="flex items-center gap-2 text-xs font-semibold text-[#18311d] sm:text-sm"
              >
                <motion.span
                  initial={{ scale: 0.6, opacity: 0 }}
                  animate={{ scale: 1, opacity: 1 }}
                  transition={{ duration: 0.7, delay: 0.24, ease: SMOOTH_GLIDE }}
                >
                  <Heart size={15} className="fill-[#c0483e] text-[#c0483e]" />
                </motion.span>
                <span>
                  {isBangla
                    ? `মোট ${wishlistItems.length.toLocaleString(
                        "bn-BD"
                      )}টি পণ্য সংরক্ষিত আছে`
                    : `${wishlistItems.length} ${
                        wishlistItems.length === 1 ? "item" : "items"
                      } saved in your wishlist`}
                </span>
              </motion.p>

              <div className="flex flex-wrap items-center gap-2">
                <motion.button
                  type="button"
                  initial={{ opacity: 0, y: 12 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ duration: 0.85, delay: 0.24, ease: SMOOTH_GLIDE }}
                  whileTap={{ scale: 0.96 }}
                  onClick={handleMoveAllToCart}
                  className="phg-btn-shine inline-flex cursor-pointer items-center gap-1.5 rounded-full bg-[#1e3f25] px-4 py-2 text-xs font-semibold text-white shadow-xs transition hover:bg-[#142d1a]"
                >
                  <ShoppingCart size={14} />
                  <span>
                    {isBangla ? "সব কার্টে যোগ করুন" : "Add All to Cart"}
                  </span>
                </motion.button>

                <motion.button
                  type="button"
                  initial={{ opacity: 0, y: 12 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ duration: 0.85, delay: 0.34, ease: SMOOTH_GLIDE }}
                  whileTap={{ scale: 0.96 }}
                  onClick={() => dispatch(clearWishlist())}
                  className="inline-flex cursor-pointer items-center gap-1.5 rounded-full border border-[#e6cbc8] bg-[#fdf5f4] px-3.5 py-2 text-xs font-semibold text-[#b2382f] transition hover:bg-[#f9e4e2]"
                >
                  <Trash2 size={13} />
                  <span>{isBangla ? "সব মুছে ফেলুন" : "Clear All"}</span>
                </motion.button>
              </div>
            </div>

            {/* ============ Unified Store Product Card Grid ============ */}
            <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 sm:gap-4 xl:grid-cols-4">
              <AnimatePresence mode="popLayout">
                {wishlistItems.map((product, index) => {
                  const name =
                    localized(product.name, language) ||
                    (isBangla ? "পণ্য" : "Product");
                  const unit = localized(product.unit, language);
                  const catName = localized(
                    product.category_id?.name,
                    language
                  );
                  const discount = Number(product.discount) || 0;
                  const originalPrice =
                    discount > 0 && discount < 100
                      ? Math.round(product.price / (1 - discount / 100))
                      : null;
                  const isOutOfStock = Number(product.stock) <= 0;
                  const cartEntry = cartItems.find(
                    (item) => item._id === product._id
                  );
                  const isInCart = Boolean(cartEntry);
                  const baseDelay = 0.22 + Math.min(index, 7) * 0.1;

                  return (
                    <motion.article
                      key={product._id}
                      layout
                      initial={{ opacity: 0, y: 30, scale: 0.96 }}
                      animate={{ opacity: 1, y: 0, scale: 1 }}
                      exit={{ opacity: 0, scale: 0.9, y: -12 }}
                      transition={{
                        duration: 0.95,
                        delay: baseDelay,
                        ease: SMOOTH_GLIDE,
                      }}
                      className="group relative flex h-full flex-col overflow-hidden rounded-2xl border border-[#ebe3d3] bg-white transition-all duration-300 hover:border-[#cad6c1] hover:shadow-[0_18px_38px_rgba(24,52,30,0.09)]"
                    >
                      {/* Remove from Wishlist Button */}
                      <motion.button
                        type="button"
                        initial={{ opacity: 0, scale: 0.7 }}
                        animate={{ opacity: 1, scale: 1 }}
                        transition={{
                          duration: 0.65,
                          delay: baseDelay + 0.24,
                          ease: SMOOTH_GLIDE,
                        }}
                        whileTap={{ scale: 0.82 }}
                        onClick={() => dispatch(removeFromWishlist(product._id))}
                        title={
                          isBangla
                            ? "উইশলিস্ট থেকে সরান"
                            : "Remove from wishlist"
                        }
                        aria-label={
                          isBangla
                            ? "উইশলিস্ট থেকে সরান"
                            : "Remove from wishlist"
                        }
                        className="absolute right-2.5 top-2.5 z-10 flex h-8 w-8 cursor-pointer items-center justify-center rounded-full bg-white/90 text-[#c0483e] shadow-xs backdrop-blur-sm transition-all duration-200 hover:scale-110 hover:bg-[#c0483e] hover:text-white"
                      >
                        <Trash2 size={14} />
                      </motion.button>

                      {/* Product Image Stage (Smooth Scale-In) */}
                      <Link
                        href={`/products/${product._id}`}
                        aria-label={
                          isBangla
                            ? `${name} পণ্যের বিস্তারিত দেখুন`
                            : `View details for ${name}`
                        }
                        className="relative block aspect-square w-full overflow-hidden bg-[#f7f3ea] [clip-path:inset(0)]"
                      >
                        {product.images?.[0] ? (
                          <motion.div
                            initial={{ opacity: 0, scale: 1.07 }}
                            animate={{ opacity: 1, scale: 1 }}
                            transition={{
                              duration: 1.1,
                              delay: baseDelay + 0.08,
                              ease: SMOOTH_GLIDE,
                            }}
                            className="relative h-full w-full"
                          >
                            <Image
                              src={product.images[0]}
                              alt={name}
                              fill
                              sizes="(max-width: 640px) 48vw, (max-width: 1024px) 30vw, 22vw"
                              className={`object-cover object-center transition-all duration-1000 ease-[cubic-bezier(0.22,0.61,0.36,1)] ${
                                product.images?.[1]
                                  ? "opacity-100 group-hover:scale-105 group-hover:opacity-0"
                                  : "group-hover:scale-105"
                              }`}
                            />
                            {product.images?.[1] && (
                              <Image
                                src={product.images[1]}
                                alt={`${name} alternate view`}
                                fill
                                sizes="(max-width: 640px) 48vw, (max-width: 1024px) 30vw, 22vw"
                                className="object-cover object-center scale-[1.02] opacity-0 transition-all duration-1000 ease-[cubic-bezier(0.22,0.61,0.36,1)] group-hover:scale-105 group-hover:opacity-100"
                              />
                            )}
                          </motion.div>
                        ) : (
                          <div className="flex h-full items-center justify-center text-xs text-dark/50">
                            {isBangla ? "ছবি নেই" : "No image"}
                          </div>
                        )}

                        {/* Status Badge */}
                        <motion.div
                          initial={{ opacity: 0, y: -8 }}
                          animate={{ opacity: 1, y: 0 }}
                          transition={{
                            duration: 0.7,
                            delay: baseDelay + 0.2,
                            ease: SMOOTH_GLIDE,
                          }}
                          className="absolute left-2.5 top-2.5"
                        >
                          {discount > 0 ? (
                            <span className="rounded-full bg-[#a84232] px-2.5 py-1 text-[10px] font-bold tracking-wide text-white shadow-xs">
                              -{discount}%
                            </span>
                          ) : (
                            <span className="inline-flex items-center gap-1 rounded-full border border-[#e3dac7] bg-[#fffdf8]/95 px-2.5 py-1 text-[10px] font-bold text-[#1e3f25] shadow-xs">
                              <Leaf size={10} className="text-[#3f6b36]" />
                              {isBangla ? "আসল পণ্য" : "Authentic"}
                            </span>
                          )}
                        </motion.div>

                        {/* Hover Quick View Pill */}
                        {!isOutOfStock && (
                          <div className="pointer-events-none absolute inset-x-2 bottom-2 flex justify-center translate-y-2 opacity-0 transition-all duration-300 group-hover:translate-y-0 group-hover:opacity-100">
                            <span className="inline-flex items-center gap-1 rounded-full bg-[#1a3420]/90 px-3 py-1 text-[10px] font-semibold text-white shadow-md backdrop-blur-xs">
                              <Eye size={11} />
                              {isBangla ? "দ্রুত দেখুন" : "Quick View"}
                            </span>
                          </div>
                        )}

                        {isOutOfStock && (
                          <div className="absolute inset-0 flex items-center justify-center bg-black/35 backdrop-blur-[1px]">
                            <span className="rounded-full bg-white/95 px-3 py-1 text-[11px] font-bold text-[#2b3028]">
                              {isBangla ? "স্টক শেষ" : "Out of Stock"}
                            </span>
                          </div>
                        )}
                      </Link>

                      {/* Product Info Body (Element-by-Element Stagger) */}
                      <div className="flex flex-1 flex-col p-3 sm:p-3.5">
                        {(unit || catName) && (
                          <motion.p
                            initial={{ opacity: 0, y: 10 }}
                            animate={{ opacity: 1, y: 0 }}
                            transition={{
                              duration: 0.7,
                              delay: baseDelay + 0.2,
                              ease: SMOOTH_GLIDE,
                            }}
                            className="truncate text-[10px] font-semibold uppercase tracking-[0.08em] text-[#7a8675]"
                          >
                            {unit || catName}
                          </motion.p>
                        )}

                        <motion.div
                          initial={{ opacity: 0, y: 12 }}
                          animate={{ opacity: 1, y: 0 }}
                          transition={{
                            duration: 0.75,
                            delay: baseDelay + 0.28,
                            ease: SMOOTH_GLIDE,
                          }}
                        >
                          <Link
                            href={`/products/${product._id}`}
                            className="mt-1 line-clamp-2 min-h-[2.4rem] text-[13px] font-semibold leading-snug text-[#18311d] transition-colors group-hover:text-[#2a5432] sm:text-sm"
                          >
                            {name}
                          </Link>
                        </motion.div>

                        <motion.div
                          initial={{ opacity: 0, y: 12 }}
                          animate={{ opacity: 1, y: 0 }}
                          transition={{
                            duration: 0.75,
                            delay: baseDelay + 0.36,
                            ease: SMOOTH_GLIDE,
                          }}
                          className="mt-2 flex items-baseline gap-2"
                        >
                          <span className="text-[15px] font-bold text-[#1e4326] sm:text-base">
                            {formatPrice(product.price)}
                          </span>
                          {originalPrice && (
                            <span className="text-xs text-[#8f958a] line-through">
                              {formatPrice(originalPrice)}
                            </span>
                          )}
                        </motion.div>

                        <motion.button
                          type="button"
                          initial={{ opacity: 0, y: 14 }}
                          animate={{ opacity: 1, y: 0 }}
                          transition={{
                            duration: 0.8,
                            delay: baseDelay + 0.44,
                            ease: SMOOTH_GLIDE,
                          }}
                          whileTap={{ scale: 0.96 }}
                          onClick={() => dispatch(addToCart(product))}
                          disabled={isOutOfStock}
                          className={`mt-auto flex w-full cursor-pointer items-center justify-center gap-1.5 rounded-full py-2.5 text-xs font-semibold transition-all duration-200 disabled:cursor-not-allowed disabled:border-[#e5e5e5] disabled:bg-[#f5f5f5] disabled:text-[#9a9a9a] sm:mt-3 ${
                            isInCart
                              ? "bg-[#1e3f25] text-white shadow-xs hover:bg-[#142d1a]"
                              : "border border-[#d5e1ce] bg-[#f3f7ef] text-[#1e4025] hover:border-[#1e3f25] hover:bg-[#1e3f25] hover:text-white"
                          }`}
                        >
                          {isInCart ? (
                            <>
                              <Check size={14} className="text-emerald-300" />
                              <span>
                                {isBangla
                                  ? `কার্টে আছে (${cartEntry.cartQuantity})`
                                  : `In Cart (${cartEntry.cartQuantity})`}
                              </span>
                            </>
                          ) : (
                            <>
                              <ShoppingBag size={14} />
                              <span>
                                {isOutOfStock
                                  ? isBangla
                                    ? "স্টকে নেই"
                                    : "Out of Stock"
                                  : isBangla
                                    ? "কার্টে যোগ করুন"
                                    : "Add to Cart"}
                              </span>
                            </>
                          )}
                        </motion.button>
                      </div>
                    </motion.article>
                  );
                })}
              </AnimatePresence>
            </div>
          </div>
        )}
      </div>
    </main>
  );
};

export default WishlistPage;
