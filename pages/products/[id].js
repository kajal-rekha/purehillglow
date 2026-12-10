"use client";

import {
  AnimatePresence,
  motion,
  useMotionTemplate,
  useMotionValue,
  useSpring,
} from "framer-motion";
import Image from "next/image";
import Link from "next/link";
import { useRouter } from "next/router";
import { useEffect, useState } from "react";
import { useDispatch, useSelector } from "react-redux";
import ProductReviews from "@/components/ProductReviews";
import {
  LUXURY_EASE,
  ScrollReveal,
  StaggerContainer,
  StaggerItem,
  VIEWPORT_ONCE,
} from "@/components/shared/MotionPrimitives";
import {
  Award,
  Check,
  ChevronRight,
  Clock,
  Droplets,
  Eye,
  Headphones,
  Heart,
  Leaf,
  Minus,
  PackageCheck,
  Plus,
  RotateCcw,
  ShieldCheck,
  ShoppingBag,
  Truck,
  Zap,
} from "lucide-react";
import {
  addToCart,
  decreaseCart,
  increaseCart,
} from "@/redux/features/cart/cartSlice";
import { toggleWishlist } from "@/redux/features/wishlist/wishlistSlice";
import Loading from "@/components/ui/Loading";
import SeoHead from "@/components/shared/SeoHead";
import { buildBreadcrumbSchema, buildProductSchema } from "@/lib/seo";
import toast from "react-hot-toast";

const localized = (value, language) => {
  if (!value) return "";
  if (typeof value === "string") return value;
  if (Array.isArray(value)) return value;
  return language === "bn" ? value?.bn || value?.en : value?.en || value?.bn;
};

const SMOOTH_GLIDE = [0.22, 0.61, 0.36, 1];

const toList = (val) => {
  if (!val) return [];
  if (Array.isArray(val)) return val.filter(Boolean);
  if (typeof val === "string") {
    const sep = /\r?\n/.test(val) ? /\r?\n/ : /[,;]+/;
    return val
      .split(sep)
      .map((s) => s.trim())
      .filter(Boolean);
  }
  return [];
};

const ProductDetailsPage = ({ initialProduct = null }) => {
  const router = useRouter();
  const dispatch = useDispatch();
  const language = useSelector((state) => state.language.language);
  const wishlistItems = useSelector(
    (state) => state.wishlist?.wishlistItems || []
  );
  const cartItems = useSelector((state) => state.cart?.cartItems || []);
  const isBangla = language === "bn";

  const [product, setProduct] = useState(initialProduct);
  const [relatedProducts, setRelatedProducts] = useState([]);
  const [selectedImage, setSelectedImage] = useState(0);
  const [quantity, setQuantity] = useState(1);

  const ZOOM_LEVEL = 1.85;
  const MAX_PAN_PCT = ((ZOOM_LEVEL - 1) / ZOOM_LEVEL) * 50; // keeps edges aligned cleanly
  const rawZoomScale = useMotionValue(1);
  const rawPanX = useMotionValue(0);
  const rawPanY = useMotionValue(0);

  const smoothScale = useSpring(rawZoomScale, {
    stiffness: 95,
    damping: 24,
    mass: 0.8,
  });
  const smoothPanX = useSpring(rawPanX, {
    stiffness: 85,
    damping: 24,
    mass: 0.75,
  });
  const smoothPanY = useSpring(rawPanY, {
    stiffness: 85,
    damping: 24,
    mass: 0.75,
  });
  const zoomTransform = useMotionTemplate`scale(${smoothScale}) translate3d(${smoothPanX}%, ${smoothPanY}%, 0)`;

  const handleImageZoomMove = (e) => {
    const rect = e.currentTarget.getBoundingClientRect();
    const nx = Math.min(0.5, Math.max(-0.5, (e.clientX - rect.left) / rect.width - 0.5));
    const ny = Math.min(0.5, Math.max(-0.5, (e.clientY - rect.top) / rect.height - 0.5));
    rawZoomScale.set(ZOOM_LEVEL);
    rawPanX.set(-nx * 2 * MAX_PAN_PCT);
    rawPanY.set(-ny * 2 * MAX_PAN_PCT);
  };

  const handleImageZoomLeave = () => {
    rawZoomScale.set(1);
    rawPanX.set(0);
    rawPanY.set(0);
  };
  const [loading, setLoading] = useState(!initialProduct);
  const [error, setError] = useState("");

  const isFavorite = wishlistItems.some((item) => item._id === product?._id);

  useEffect(() => {
    const activeId = router.query.id || initialProduct?._id;
    if (!activeId || typeof activeId !== "string") return;

    const controller = new AbortController();
    const fetchProduct = async () => {
      let currentProduct =
        initialProduct && initialProduct._id === activeId
          ? initialProduct
          : null;

      if (!currentProduct) {
        setLoading(true);
        setError("");
      } else {
        setProduct(currentProduct);
        setSelectedImage(0);
        setQuantity(1);
        setLoading(false);
      }

      try {
        if (!currentProduct) {
          const response = await fetch(`/api/products/${activeId}`, {
            signal: controller.signal,
          });
          if (!response.ok) {
            throw new Error(
              response.status === 404
                ? "Product not found."
                : `Failed to load product (${response.status}).`
            );
          }

          currentProduct = await response.json();
          setProduct(currentProduct);
          setSelectedImage(0);
          setQuantity(1);
        }

        try {
          const relatedResponse = await fetch("/api/products", {
            signal: controller.signal,
          });
          if (relatedResponse.ok) {
            const products = await relatedResponse.json();
            if (Array.isArray(products)) {
              setRelatedProducts(
                products
                  .filter(
                    (item) =>
                      item._id !== currentProduct._id &&
                      item.images?.[0] &&
                      (!currentProduct.category_id?._id ||
                        item.category_id?._id === currentProduct.category_id._id)
                  )
                  .slice(0, 4)
              );
            }
          }
        } catch (relatedError) {
          if (relatedError.name !== "AbortError") {
            console.error("Failed to load related products:", relatedError);
          }
        }
      } catch (fetchError) {
        if (fetchError.name !== "AbortError") {
          console.error("Failed to load product details:", fetchError);
          setError(fetchError.message);
        }
      } finally {
        if (!controller.signal.aborted) setLoading(false);
      }
    };

    fetchProduct();
    return () => controller.abort();
  }, [router.isReady, router.query.id, initialProduct]);

  const formatPrice = (price) =>
    `৳${Number(price || 0).toLocaleString(isBangla ? "bn-BD" : "en-BD")}`;

  const name = localized(product?.name, language);
  const categoryName = localized(product?.category_id?.name, language);
  const subcategoryName = localized(product?.subcategory_id?.name, language);
  const discount = Number(product?.discount) || 0;
  const originalPrice =
    discount > 0 && discount < 100
      ? Math.round(Number(product?.price) / (1 - discount / 100))
      : null;
  const description = localized(product?.description, language);
  const rawIngredients = localized(product?.ingredients, language);
  const ingredientsList = toList(rawIngredients);
  const rawUsage = localized(product?.usage, language);
  const usageList = toList(rawUsage);
  const rawBenefits = localized(product?.benefits, language);
  const benefitsList = toList(rawBenefits);
  const tags = Array.isArray(product?.tags) ? product.tags : [];
  const stockCount = Number(product?.stock) || 0;
  const remainingStock = Math.max(stockCount - quantity, 0);
  const totalPrice = Number(product?.price || 0) * quantity;
  const totalOriginalPrice = originalPrice ? originalPrice * quantity : null;
  const origin = localized(product?.origin, language);
  const unit = localized(product?.unit, language);

  const mainCartEntry = cartItems.find((c) => c._id === product?._id);
  const isMainInCart = Boolean(mainCartEntry);

  const addProductToCart = (item = product, itemQuantity = quantity) => {
    dispatch(addToCart({ ...item, cartQuantity: itemQuantity }));
  };

  const displayQty = isMainInCart ? mainCartEntry.cartQuantity : quantity;

  const handleIncreaseQuantity = () => {
    if (stockCount > 0 && displayQty >= stockCount) {
      toast.error(
        isBangla
          ? `দুঃখিত, স্টকে আর অতিরিক্ত পণ্য নেই (${stockCount}টি উপলব্ধ)`
          : `Sorry, maximum stock reached (${stockCount} available)`
      );
      return;
    }
    if (isMainInCart) {
      dispatch(increaseCart(product));
    } else {
      const next = quantity + 1;
      setQuantity(next);
      toast.success(
        isBangla
          ? `পরিমাণ বাড়ানো হয়েছে (${next}টি)`
          : `Quantity increased (${next})`
      );
    }
  };

  const handleDecreaseQuantity = () => {
    if (displayQty <= 1) {
      toast.error(
        isBangla ? "সর্বনিম্ন পরিমাণ ১টি" : "Minimum quantity is 1"
      );
      return;
    }
    if (isMainInCart) {
      dispatch(decreaseCart(product));
    } else {
      const next = Math.max(1, quantity - 1);
      setQuantity(next);
      toast.error(
        isBangla
          ? `পরিমাণ কমানো হয়েছে (${next}টি)`
          : `Quantity decreased (${next})`
      );
    }
  };

  const whatsappUrl = `https://wa.me/8801762144200?text=${encodeURIComponent(
    isBangla
      ? `হ্যালো Pure Hill Glow, আমি "${name}" (${formatPrice(
        product?.price
      )} x ${quantity} = ${formatPrice(
        totalPrice
      )}) অর্ডার করতে চাই। বিস্তারিত জানালে উপকৃত হব।`
      : `Hello Pure Hill Glow, I would like to order "${name}" (${formatPrice(
        product?.price
      )} x ${quantity} = ${formatPrice(totalPrice)}).`
  )}`;

  if (loading) {
    return (
      <main className="flex min-h-[65vh] items-center justify-center bg-[#fcfaf6] pt-[120px] sm:pt-[136px]">
        <Loading />
      </main>
    );
  }

  if (error || !product) {
    return (
      <main className="flex min-h-[65vh] flex-col items-center justify-center bg-[#fcfaf6] px-4 pt-[120px] text-center sm:pt-[136px]">
        <p className="font-playfair text-2xl font-bold text-[#24452c] sm:text-3xl">
          {isBangla ? "পণ্যটি পাওয়া যায়নি" : "Product Unavailable"}
        </p>
        <p className="mt-2 text-sm text-dark/70">
          {isBangla
            ? "পণ্যটি খুঁজে পাওয়া যায়নি বা লোড করা সম্ভব হয়নি।"
            : error || "This product could not be found."}
        </p>
        <Link
          href="/"
          className="mt-5 inline-flex items-center gap-2 rounded-xl bg-[#24452c] px-6 py-2.5 text-xs font-semibold text-white shadow-sm transition hover:bg-[#183620]"
        >
          {isBangla ? "হোম পেজে ফিরে যান" : "Back to Home"}
        </Link>
      </main>
    );
  }

  return (
    <main
      key={product._id}
      className="min-h-screen overflow-x-clip bg-[#fbf8f2] pb-16 pt-[100px] sm:pt-[116px]"
    >
      <SeoHead
        title={`${product.name?.en || name} — ৳${product.price}`}
        description={(
          product.description?.en ||
          product.description?.bn ||
          `${product.name?.en || name} available at Pure Hill Glow, Bandarban, Bangladesh.`
        ).slice(0, 160)}
        keywords={[
          product.name?.en,
          product.name?.bn,
          product.category_id?.name?.en,
          product.subcategory_id?.name?.en,
          ...(Array.isArray(product.tags) ? product.tags : []),
          "Pure Hill Glow",
          "Bandarban skincare",
          "Bangladesh",
        ]
          .filter(Boolean)
          .join(", ")}
        path={`/products/${product._id}`}
        image={
          product.images?.find(
            (img) => typeof img === "string" && !img.startsWith("data:")
          ) || undefined
        }
        imageAlt={`${product.name?.en || name} — Pure Hill Glow`}
        ogType="product"
        jsonLd={[
          buildProductSchema(product),
          buildBreadcrumbSchema([
            { name: "Home", path: "/" },
            { name: "Products", path: "/products" },
            ...(product.category_id?.name?.en
              ? [
                  {
                    name: product.category_id.name.en,
                    path: `/products?category=${product.category_id._id}`,
                  },
                ]
              : []),
            {
              name: product.name?.en || name || "Product",
              path: `/products/${product._id}`,
            },
          ]),
        ]}
      />
      {/* ============ TOP HERO BANNER (Matches other store pages) ============ */}
      <section className="relative overflow-hidden bg-[linear-gradient(110deg,#14391f_0%,#1d4929_55%,#375c37_100%)] text-white">
        <div className="pointer-events-none absolute -right-10 -top-20 h-56 w-56 rounded-full border-[28px] border-white/5" />
        <Leaf
          aria-hidden="true"
          className="phg-float-slow pointer-events-none absolute -bottom-8 right-[12%] h-28 w-28 rotate-[-35deg] text-white/10 sm:h-32 sm:w-32"
        />
        <div className="relative mx-auto flex min-h-[112px] max-w-[1300px] flex-col justify-center px-3 py-4 min-[360px]:px-4 sm:min-h-32 sm:px-6 sm:py-5">
          <motion.nav
            initial={{ opacity: 0, y: 14 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 1.0, ease: SMOOTH_GLIDE }}
            aria-label={isBangla ? "ব্রেডক্রাম্ব" : "Breadcrumb"}
            className="mb-2 flex flex-wrap items-center gap-x-1.5 gap-y-1 text-[11px] text-white/75"
          >
            <Link href="/" className="transition hover:text-white">
              {isBangla ? "হোম" : "Home"}
            </Link>
            <ChevronRight size={12} className="shrink-0 text-white/45" />
            <Link href="/products" className="transition hover:text-white">
              {isBangla ? "সব পণ্য" : "Products"}
            </Link>
            {categoryName && (
              <>
                <ChevronRight size={12} className="shrink-0 text-white/45" />
                <Link
                  href={`/products?category=${product.category_id?._id || product.category_id || ""
                    }`}
                  className="break-words transition hover:text-white"
                >
                  {categoryName}
                </Link>
              </>
            )}
            {subcategoryName && (
              <>
                <ChevronRight size={12} className="shrink-0 text-white/45" />
                <span className="break-words text-white/70">{subcategoryName}</span>
              </>
            )}
            <ChevronRight size={12} className="shrink-0 text-white/45" />
            <span className="line-clamp-1 max-w-[140px] font-semibold text-[#efc477] min-[360px]:max-w-[200px] sm:max-w-none">
              {name}
            </span>
          </motion.nav>

          <div className="flex flex-wrap items-center justify-between gap-3">
            <div className="min-w-0 flex-1">
              <motion.h1
                initial={{ opacity: 0, y: 24 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 1.2, delay: 0.14, ease: SMOOTH_GLIDE }}
                className="font-playfair break-words text-xl font-bold leading-snug text-white min-[360px]:text-2xl sm:text-3xl"
              >
                {name}
              </motion.h1>
              <motion.div
                initial={{ opacity: 0, y: 16 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 1.1, delay: 0.3, ease: SMOOTH_GLIDE }}
                className="mt-1 flex flex-wrap items-center gap-x-2 gap-y-1 text-[11px] text-white/80 sm:gap-x-2.5 sm:text-xs"
              >
                {categoryName && (
                  <span className="inline-flex items-center gap-1 font-semibold text-[#efc477]">
                    <Leaf size={12} className="shrink-0" />
                    <span className="break-words">{categoryName}</span>
                  </span>
                )}
                <span className="text-white/40">•</span>
                <span>
                  {isBangla
                    ? "১০০% খাঁটি ও প্রাকৃতিক পাহাড়ি স্কিনকেয়ার"
                    : "100% Authentic Hill Skincare"}
                </span>
              </motion.div>
            </div>

            <motion.div
              initial={{ opacity: 0, scale: 0.9 }}
              animate={{ opacity: 1, scale: 1 }}
              transition={{ duration: 1.1, delay: 0.4, ease: SMOOTH_GLIDE }}
              className="hidden shrink-0 items-center gap-2 rounded-xl border border-white/10 bg-white/10 px-3.5 py-2 text-xs font-semibold text-white backdrop-blur-xs sm:flex"
            >
              <Leaf size={14} className="text-[#a2cf95]" />
              <span>{isBangla ? "বান্দরবান অরিজিন" : "Pure Bandarban"}</span>
            </motion.div>
          </div>
        </div>
      </section>

      <div className="mx-auto max-w-[1300px] px-3 pt-5 min-[360px]:px-4 sm:px-6 sm:pt-6">
        {/* ============ MAIN PRODUCT HERO GRID ============ */}
        <section className="grid items-start gap-8 rounded-3xl border border-[#ede7dc] bg-white p-4 shadow-[0_4px_24px_rgba(40,54,24,0.04)] sm:p-7 lg:grid-cols-2 lg:gap-10">
          {/* ============ LEFT GALLERY (Slow Smooth Scale + Fade) ============ */}
          <motion.div
            initial={{ opacity: 0, scale: 0.91, y: 32 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            transition={{ duration: 1.45, delay: 0.18, ease: SMOOTH_GLIDE }}
            className="flex flex-col gap-3"
          >
            {/* ============ Primary Main Image Stage (Smooth Crossfade + Cursor-Following Zoom) ============ */}
            <div
              onMouseMove={handleImageZoomMove}
              onMouseLeave={handleImageZoomLeave}
              className="relative aspect-square w-full overflow-hidden rounded-2xl border border-[#ede7dc] bg-[#f8f5ee] [clip-path:inset(0_round_1rem)] md:cursor-zoom-in"
            >
              <AnimatePresence mode="wait">
                {product.images?.[selectedImage] ? (
                  <motion.div
                    key={`${product._id}-${selectedImage}`}
                    initial={{ opacity: 0, scale: 0.96 }}
                    animate={{ opacity: 1, scale: 1 }}
                    exit={{ opacity: 0, scale: 1.02 }}
                    transition={{ duration: 0.65, ease: SMOOTH_GLIDE }}
                    className="relative h-full w-full"
                  >
                    <motion.div
                      style={{ transform: zoomTransform }}
                      className="relative h-full w-full will-change-transform"
                    >
                      <Image
                        src={product.images[selectedImage]}
                        alt={name || "Product"}
                        fill
                        priority
                        sizes="(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 600px"
                        className="object-cover"
                      />
                    </motion.div>
                  </motion.div>
                ) : (
                  <div className="flex h-full items-center justify-center text-sm text-dark/50">
                    {isBangla ? "ছবি নেই" : "No image available"}
                  </div>
                )}
              </AnimatePresence>

              {/* ============ Floating Badges ============ */}
              <motion.div
                initial={{ opacity: 0, y: -12 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 1.0, delay: 0.5, ease: SMOOTH_GLIDE }}
                className="absolute left-3 top-3 z-10 flex flex-col items-start gap-1.5"
              >
                {discount > 0 && (
                  <span className="rounded-full bg-[#a33d30] px-3 py-1 text-xs font-bold uppercase tracking-wider text-white shadow-sm">
                    -{discount}% {isBangla ? "ছাড়" : "OFF"}
                  </span>
                )}
                {product.featured && (
                  <span className="inline-flex items-center gap-1 rounded-full bg-[#2d4e35] px-3 py-1 text-[11px] font-semibold text-white shadow-sm">
                    <Award size={11} className="text-[#a2cf95]" />
                    {isBangla ? "জনপ্রিয় পছন্দ" : "Best Seller"}
                  </span>
                )}
                {origin && (
                  <span className="rounded-full bg-white/90 px-2.5 py-0.5 text-[10px] font-semibold text-[#3b4e3d] shadow-2xs backdrop-blur-xs">
                    {origin}
                  </span>
                )}
              </motion.div>

              {/* ============ Wishlist Button ============ */}
              <motion.button
                type="button"
                whileTap={{ scale: 0.82 }}
                onMouseEnter={handleImageZoomLeave}
                onClick={() => dispatch(toggleWishlist(product))}
                aria-label={
                  isFavorite
                    ? isBangla
                      ? "পছন্দের তালিকা থেকে সরান"
                      : "Remove from favorites"
                    : isBangla
                      ? "পছন্দের তালিকায় যোগ করুন"
                      : "Add to favorites"
                }
                className={`absolute right-3 top-3 z-10 flex h-10 w-10 cursor-pointer items-center justify-center rounded-full shadow-md transition-all duration-200 hover:scale-110 ${isFavorite
                  ? "border border-red-200 bg-red-50 text-red-600"
                  : "bg-white/90 text-dark/60 backdrop-blur-xs hover:bg-white hover:text-red-500"
                  }`}
              >
                <motion.span
                  key={isFavorite ? "fav" : "unfav"}
                  initial={{ scale: 0.7 }}
                  animate={{ scale: 1 }}
                  transition={{ type: "spring", stiffness: 450, damping: 18 }}
                >
                  <Heart
                    size={19}
                    fill={isFavorite ? "currentColor" : "none"}
                    strokeWidth={2}
                  />
                </motion.span>
              </motion.button>
            </div>

            {/* ============ Extra Product Thumbnails Below Main Image ============ */}
            {product.images?.length > 1 && (
              <div className="flex items-center gap-2.5 overflow-x-auto pb-1 no-scrollbar">
                {product.images.map((image, index) => (
                  <motion.button
                    key={`${image}-${index}`}
                    type="button"
                    initial={{ opacity: 0, y: 18 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{
                      duration: 0.95,
                      delay: 0.45 + index * 0.12,
                      ease: SMOOTH_GLIDE,
                    }}
                    whileHover={{ y: -2 }}
                    whileTap={{ scale: 0.95 }}
                    onClick={() => setSelectedImage(index)}
                    aria-label={`View image ${index + 1}`}
                    className={`relative h-18 w-18 shrink-0 cursor-pointer overflow-hidden rounded-xl border bg-[#f9f7f2] transition-all sm:h-20 sm:w-20 ${selectedImage === index
                      ? "border-[#2d4e35] ring-2 ring-[#2d4e35]/25 shadow-xs"
                      : "border-[#e5ded1] opacity-80 hover:border-[#2d4e35]/50 hover:opacity-100"
                      }`}
                  >
                    <Image
                      src={image}
                      alt={`${name} thumbnail ${index + 1}`}
                      fill
                      sizes="80px"
                      className="object-cover"
                    />
                  </motion.button>
                ))}
              </div>
            )}
          </motion.div>

          {/* ============ RIGHT BUY BOX & OVERVIEW (Slow Silky Stagger) ============ */}
          <div className="flex flex-col justify-center">
            {/* ============ Category Pill & Origin ============ */}
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 1.05, delay: 0.22, ease: SMOOTH_GLIDE }}
              className="flex flex-wrap items-center gap-2"
            >
              {categoryName && (
                <span className="rounded-full border border-[#55713e]/20 bg-[#55713e]/10 px-3 py-1 text-[11px] font-bold text-[#355227]">
                  {categoryName}
                </span>
              )}
              {unit && (
                <span className="rounded-full bg-[#f2efe8] px-2.5 py-0.5 text-[11px] font-semibold text-[#5a6759]">
                  {unit}
                </span>
              )}
            </motion.div>

            {/* ============ Product Title ============ */}
            <motion.h1
              initial={{ opacity: 0, y: 26 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 1.2, delay: 0.34, ease: SMOOTH_GLIDE }}
              className="mt-2.5 font-playfair text-2xl font-bold tracking-tight text-[#162a1a] sm:text-3xl lg:text-4xl"
            >
              {name}
            </motion.h1>

            {/* ============ Authentic Origin & Quality Line ============ */}
            <motion.div
              initial={{ opacity: 0, y: 18 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 1.1, delay: 0.46, ease: SMOOTH_GLIDE }}
              className="mt-2.5 flex flex-wrap items-center gap-2.5 text-xs sm:text-sm"
            >
              <span className="inline-flex items-center gap-1.5 font-semibold text-[#1e4326]">
                <ShieldCheck size={15} className="text-[#2b6236]" />
                {isBangla ? "১০০% খাঁটি ও আসল পণ্য" : "100% Authentic Product"}
              </span>
              {origin && (
                <>
                  <span className="text-[#c5beb0]">•</span>
                  <span className="text-[#566858]">
                    {isBangla ? `উৎপত্তিস্থল: ${origin}` : `Origin: ${origin}`}
                  </span>
                </>
              )}
            </motion.div>

            {/* ============ Price Box ============ */}
            <motion.div
              initial={{ opacity: 0, y: 24, scale: 0.96 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              transition={{ duration: 1.15, delay: 0.56, ease: SMOOTH_GLIDE }}
              className="mt-4 flex flex-wrap items-baseline gap-3 rounded-2xl bg-[#f7f5ed] p-3.5 sm:p-4"
            >
              <span className="font-mono text-3xl font-extrabold text-[#234d2c] sm:text-4xl">
                {formatPrice(totalPrice)}
              </span>

              {totalOriginalPrice && (
                <>
                  <span className="text-sm text-slate-400 line-through sm:text-base">
                    {formatPrice(totalOriginalPrice)}
                  </span>
                  <span className="rounded-full bg-[#96372d] px-2.5 py-0.5 text-xs font-bold text-white shadow-2xs">
                    {discount}% {isBangla ? "ছাড়" : "OFF"}
                  </span>
                </>
              )}

              {quantity > 1 && (
                <span className="text-xs font-medium text-slate-500">
                  ({formatPrice(product.price)} / {unit || (isBangla ? "প্রতি পিস" : "piece")})
                </span>
              )}
            </motion.div>

            {/* ============ Live Stock Status ============ */}
            <motion.div
              initial={{ opacity: 0, y: 16 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 1.0, delay: 0.66, ease: SMOOTH_GLIDE }}
              className="mt-3.5 flex items-center gap-2 text-xs font-semibold sm:text-sm"
            >
              <span
                className={`h-2.5 w-2.5 rounded-full ${stockCount > 0
                  ? "bg-[#2d4e35] animate-pulse"
                  : "bg-red-500"
                  }`}
              />
              <span
                className={
                  stockCount > 0 ? "text-[#2d4e35]" : "text-red-600"
                }
              >
                {stockCount > 0
                  ? isBangla
                    ? `স্টকে রয়েছে (${remainingStock.toLocaleString("bn-BD")} টি অবশিষ্ট)`
                    : `In Stock (${remainingStock.toLocaleString("en-BD")} available)`
                  : isBangla
                    ? "স্টকে শেষ"
                    : "Currently Out of Stock"}
              </span>
            </motion.div>

            {/* ============ Short Description ============ */}
            {description && (
              <motion.p
                initial={{ opacity: 0, y: 18 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 1.1, delay: 0.74, ease: SMOOTH_GLIDE }}
                className="mt-3 text-xs leading-relaxed text-[#455447] sm:text-sm"
              >
                {description}
              </motion.p>
            )}

            {/* ============ Quantity Selector & Add to Cart Action ============ */}
            <motion.div
              initial={{ opacity: 0, y: 22 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 1.15, delay: 0.84, ease: SMOOTH_GLIDE }}
              className="mt-5 flex items-center gap-2.5"
            >
              {/* ============ Quantity Counter ============ */}
              <div className="flex h-12 w-28 shrink-0 items-center justify-between rounded-xl border border-[#d8cfbe] bg-white px-2 shadow-2xs sm:w-32">
                <button
                  type="button"
                  onClick={handleDecreaseQuantity}
                  disabled={displayQty <= 1}
                  aria-label="Decrease quantity"
                  className="flex h-8 w-8 cursor-pointer items-center justify-center rounded-lg text-[#324534] transition hover:bg-[#f4efe5] disabled:cursor-not-allowed disabled:opacity-40"
                >
                  <Minus size={15} />
                </button>
                <span className="min-w-7 text-center font-mono text-sm font-bold text-[#1f3322]">
                  {displayQty}
                </span>
                <button
                  type="button"
                  onClick={handleIncreaseQuantity}
                  disabled={stockCount <= 0 || displayQty >= stockCount}
                  aria-label="Increase quantity"
                  className="flex h-8 w-8 cursor-pointer items-center justify-center rounded-lg text-[#324534] transition hover:bg-[#f4efe5] disabled:cursor-not-allowed disabled:opacity-40"
                >
                  <Plus size={15} />
                </button>
              </div>

              {/* ============ Add to Cart Button ============ */}
              <button
                type="button"
                onClick={() => addProductToCart()}
                disabled={stockCount <= 0}
                className={`phg-btn-shine flex h-12 flex-1 cursor-pointer items-center justify-center gap-2 rounded-xl px-4 text-xs font-bold uppercase tracking-wider text-white shadow-sm transition-all duration-200 active:scale-[0.98] disabled:cursor-not-allowed disabled:border-gray-200 disabled:bg-gray-200 disabled:text-gray-400 sm:text-sm ${isMainInCart
                  ? "bg-[#1f542c] ring-2 ring-emerald-400/40 hover:bg-[#184623]"
                  : "bg-[#234d2c] hover:bg-[#183920] hover:shadow-md"
                  }`}
              >
                {isMainInCart ? (
                  <>
                    <Check size={17} className="shrink-0 text-emerald-300" />
                    <span className="truncate">
                      {isBangla
                        ? `কার্টে যোগ হয়েছে (${mainCartEntry.cartQuantity})`
                        : `Added to Cart (${mainCartEntry.cartQuantity})`}
                    </span>
                  </>
                ) : (
                  <>
                    <ShoppingBag size={17} className="shrink-0" />
                    <span className="truncate">
                      {stockCount <= 0
                        ? isBangla
                          ? "স্টকে নেই"
                          : "Out of Stock"
                        : isBangla
                          ? "কার্টে যোগ করুন"
                          : "Add to Cart"}
                    </span>
                  </>
                )}
              </button>
            </motion.div>

            {/* ============ Direct WhatsApp Order CTA ============ */}
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 1.15, delay: 0.94, ease: SMOOTH_GLIDE }}
            >
              <Link
                href={whatsappUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="mt-2.5 inline-flex h-12 w-full items-center justify-center gap-2 rounded-xl border border-[#2d4e35]/30 bg-[#f3f9f3] px-4 text-xs font-bold text-[#234d2c] transition-all hover:bg-[#2d4e35] hover:text-white active:scale-[0.98] sm:text-sm"
              >
                <Zap size={16} className="fill-current text-[#22c55e]" />
                <span>
                  {isBangla
                    ? "সরাসরি হোয়াটসঅ্যাপে অর্ডার করুন"
                    : "Order Now via WhatsApp"}
                </span>
              </Link>
            </motion.div>

            {/* ============ Trust Assurance Strip (Clean 2x2 Grid Staggered) ============ */}
            <motion.div
              initial={{ opacity: 0, y: 22 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 1.2, delay: 1.04, ease: SMOOTH_GLIDE }}
              className="mt-5 grid grid-cols-2 gap-2.5 border-t border-[#ede7dc] pt-4"
            >
              <div className="group flex items-center gap-2.5 rounded-xl border border-[#efe9dc] bg-[#faf7f0] px-3 py-2.5 transition-all duration-300 hover:-translate-y-0.5 hover:border-[#c8d6be] hover:shadow-xs">
                <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-[#eaf2e4] text-[#1e4326] transition-transform duration-300 group-hover:scale-110">
                  <Truck size={15} />
                </span>
                <div className="min-w-0">
                  <p className="truncate text-xs font-bold text-[#18311d]">
                    {isBangla ? "দ্রুত ডেলিভারি" : "Fast Delivery"}
                  </p>
                  <p className="truncate text-[11px] text-[#667062]">
                    {isBangla ? "২-৫ কর্মদিবস (৬৪ জেলা)" : "2–5 Days Nationwide"}
                  </p>
                </div>
              </div>

              <div className="group flex items-center gap-2.5 rounded-xl border border-[#efe9dc] bg-[#faf7f0] px-3 py-2.5 transition-all duration-300 hover:-translate-y-0.5 hover:border-[#c8d6be] hover:shadow-xs">
                <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-[#eaf2e4] text-[#1e4326] transition-transform duration-300 group-hover:scale-110">
                  <PackageCheck size={15} />
                </span>
                <div className="min-w-0">
                  <p className="truncate text-xs font-bold text-[#18311d]">
                    {isBangla ? "ক্যাশ অন ডেলিভারি" : "Cash on Delivery"}
                  </p>
                  <p className="truncate text-[11px] text-[#667062]">
                    {isBangla ? "পণ্য হাতে পেয়ে পেমেন্ট" : "Pay when you receive"}
                  </p>
                </div>
              </div>

              <div className="group flex items-center gap-2.5 rounded-xl border border-[#efe9dc] bg-[#faf7f0] px-3 py-2.5 transition-all duration-300 hover:-translate-y-0.5 hover:border-[#c8d6be] hover:shadow-xs">
                <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-[#eaf2e4] text-[#1e4326] transition-transform duration-300 group-hover:scale-110">
                  <ShieldCheck size={15} />
                </span>
                <div className="min-w-0">
                  <p className="truncate text-xs font-bold text-[#18311d]">
                    {isBangla ? "১০০% আসল পণ্য" : "100% Authentic"}
                  </p>
                  <p className="truncate text-[11px] text-[#667062]">
                    {isBangla ? "সরাসরি বান্দরবান থেকে" : "Direct from Bandarban"}
                  </p>
                </div>
              </div>

              <div className="group flex items-center gap-2.5 rounded-xl border border-[#efe9dc] bg-[#faf7f0] px-3 py-2.5 transition-all duration-300 hover:-translate-y-0.5 hover:border-[#c8d6be] hover:shadow-xs">
                <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-[#eaf2e4] text-[#1e4326] transition-transform duration-300 group-hover:scale-110">
                  <Headphones size={15} />
                </span>
                <div className="min-w-0">
                  <p className="truncate text-xs font-bold text-[#18311d]">
                    {isBangla ? "সরাসরি সাপোর্ট" : "Direct Support"}
                  </p>
                  <p className="truncate text-[11px] text-[#667062]">01762-144200</p>
                </div>
              </div>
            </motion.div>
          </div>
        </section>

        {/* =========================================================
            EDITORIAL SKINCARE DOSSIER — CLEAN 2-COLUMN LAYOUT
        ========================================================= */}
        <section className="mt-12">
          <ScrollReveal
            direction="up"
            distance={24}
            duration={0.85}
            className="mb-7 flex flex-col items-start justify-between gap-2 sm:flex-row sm:items-end"
          >
            <div>
              <span className="inline-flex items-center gap-1.5 rounded-full border border-[#24452c]/15 bg-white px-3 py-1 text-[10px] font-bold uppercase tracking-[0.14em] text-[#24452c] shadow-2xs">
                <Leaf size={12} className="text-[#3e6b36]" />
                {isBangla ? "সম্পূর্ণ বিস্তারিত তথ্য" : "Skincare Dossier"}
              </span>
              <h2 className="mt-2 font-playfair text-2xl font-bold tracking-tight text-[#162d1b] sm:text-3xl">
                {isBangla
                  ? "পণ্যের উপকারিতা, উপাদান ও ব্যবহারবিধি"
                  : "Everything You Need to Know"}
              </h2>
            </div>
            <div className="hidden items-center gap-2 sm:flex">
              <span className="h-[2px] w-10 rounded-full bg-[#c49a4c]" />
              <span className="h-1.5 w-1.5 rounded-full bg-[#24452c]/40" />
            </div>
          </ScrollReveal>

          <div className="grid items-start gap-6 lg:grid-cols-12">
            {/* ============ LEFT MAIN COLUMN (7 Cols): Unified Dossier ============ */}
            <ScrollReveal
              direction="up"
              distance={30}
              duration={0.95}
              className="divide-y divide-[#efe8da] overflow-hidden rounded-3xl border border-[#e9e0cf] bg-white shadow-[0_12px_36px_rgba(24,52,30,0.04)] lg:col-span-7"
            >
              {/* Block 1: Key Benefits */}
              {benefitsList.length > 0 && (
                <div className="p-5 sm:p-7">
                  <div className="mb-4 flex items-center gap-3">
                    <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-2xl bg-[#eaf3e4] text-[#1e4326]">
                      <Leaf size={18} />
                    </span>
                    <div>
                      <h3 className="font-playfair text-lg font-bold text-[#162d1b]">
                        {isBangla ? "প্রধান উপকারিতা" : "Key Skincare Benefits"}
                      </h3>
                      <p className="text-xs text-[#667062]">
                        {isBangla
                          ? "নিয়মিত ব্যবহারে ত্বকের যত্নে কার্যকর ভূমিকা"
                          : "How this botanical formula supports your skin"}
                      </p>
                    </div>
                  </div>

                  <ul className="space-y-3">
                    {benefitsList.map((benefit, index) => {
                      const colonIdx = benefit.indexOf(":");
                      const hasTitle = colonIdx > 0 && colonIdx < 48;
                      const benefitTitle = hasTitle
                        ? benefit.slice(0, colonIdx).trim()
                        : "";
                      const benefitBody = hasTitle
                        ? benefit.slice(colonIdx + 1).trim()
                        : benefit;

                      return (
                        <motion.li
                          key={`${benefit}-${index}`}
                          initial={{ opacity: 0, y: 16 }}
                          whileInView={{ opacity: 1, y: 0 }}
                          viewport={VIEWPORT_ONCE}
                          transition={{
                            duration: 0.7,
                            delay: Math.min(index, 5) * 0.09,
                            ease: LUXURY_EASE,
                          }}
                          className="flex items-start gap-3 rounded-2xl bg-[#faf8f3] px-4 py-3 text-xs leading-relaxed text-[#3e4b3e] sm:text-sm"
                        >
                          <span className="mt-0.5 flex h-5 w-5 shrink-0 items-center justify-center rounded-full bg-[#1e3f25] text-white">
                            <Check size={11} strokeWidth={2.5} />
                          </span>
                          <span>
                            {hasTitle && (
                              <strong className="font-semibold text-[#162d1b]">
                                {benefitTitle}:{" "}
                              </strong>
                            )}
                            {benefitBody}
                          </span>
                        </motion.li>
                      );
                    })}
                  </ul>
                </div>
              )}

              {/* ============Block 2: Natural Ingredients =============*/}
              <div className="p-5 sm:p-7">
                <div className="mb-4 flex items-center gap-3">
                  <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-2xl bg-[#eaf3e4] text-[#1e4326]">
                    <Droplets size={18} />
                  </span>
                  <div>
                    <h3 className="font-playfair text-lg font-bold text-[#162d1b]">
                      {isBangla ? "প্রাকৃতিক উপাদানসমূহ" : "Key Ingredients"}
                    </h3>
                    <p className="text-xs text-[#667062]">
                      {isBangla
                        ? "খাঁটি ভেষজ ও কার্যকর উপাদানের সমন্বয়"
                        : "Authentic botanical & active skincare elements"}
                    </p>
                  </div>
                </div>

                {ingredientsList.length > 0 ? (
                  <div className="flex flex-wrap gap-2">
                    {ingredientsList.map((item, idx) => (
                      <motion.span
                        key={`${item}-${idx}`}
                        initial={{ opacity: 0, scale: 0.88, y: 10 }}
                        whileInView={{ opacity: 1, scale: 1, y: 0 }}
                        viewport={VIEWPORT_ONCE}
                        transition={{
                          duration: 0.55,
                          delay: Math.min(idx, 8) * 0.06,
                          ease: LUXURY_EASE,
                        }}
                        className="inline-flex items-center gap-1.5 rounded-full border border-[#dce6d5] bg-[#f4f8f1] px-3.5 py-1.5 text-xs font-semibold text-[#1e4326]"
                      >
                        <Leaf size={12} className="text-[#4a7841]" />
                        <span>{item}</span>
                      </motion.span>
                    ))}
                  </div>
                ) : (
                  <p className="text-xs text-[#667062] sm:text-sm">
                    {isBangla
                      ? "প্রাকৃতিক ভেষজ উপাদানসমূহ যুক্ত।"
                      : "Handpicked hill herbs and authentic natural ingredients."}
                  </p>
                )}
              </div>

              {/*============= Block 3: How to Use (Daily Ritual) =============*/}
              <div className="p-5 sm:p-7">
                <div className="mb-4 flex items-center gap-3">
                  <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-2xl bg-[#eaf3e4] text-[#1e4326]">
                    <Clock size={18} />
                  </span>
                  <div>
                    <h3 className="font-playfair text-lg font-bold text-[#162d1b]">
                      {isBangla ? "ব্যবহারের সঠিক নিয়ম" : "How to Use"}
                    </h3>
                    <p className="text-xs text-[#667062]">
                      {isBangla
                        ? "সেরা ফলাফলের জন্য ধাপে ধাপে নির্দেশনা"
                        : "Step-by-step daily skincare ritual"}
                    </p>
                  </div>
                </div>

                {usageList.length > 0 ? (
                  <ol className="space-y-3.5">
                    {usageList.map((step, idx) => (
                      <motion.li
                        key={`${step}-${idx}`}
                        initial={{ opacity: 0, x: -14 }}
                        whileInView={{ opacity: 1, x: 0 }}
                        viewport={VIEWPORT_ONCE}
                        transition={{
                          duration: 0.7,
                          delay: Math.min(idx, 6) * 0.1,
                          ease: LUXURY_EASE,
                        }}
                        className="flex items-start gap-3.5 text-xs leading-relaxed text-[#3e4b3e] sm:text-sm"
                      >
                        <span className="flex h-7 w-7 shrink-0 items-center justify-center rounded-full border border-[#c49a4c]/40 bg-[#faf5e8] font-mono text-xs font-bold text-[#8a6121]">
                          {String(idx + 1).padStart(2, "0")}
                        </span>
                        <span className="pt-0.5">{step}</span>
                      </motion.li>
                    ))}
                  </ol>
                ) : (
                  <p className="text-xs text-[#667062] sm:text-sm">
                    {isBangla
                      ? "প্রতিদিন পরিমিত পরিমাণে পরিষ্কার ত্বকে হালকাভাবে ব্যবহার করুন।"
                      : "Apply gently on clean skin as part of your daily routine."}
                  </p>
                )}
              </div>
            </ScrollReveal>

            {/* ============ RIGHT SUMMARY COLUMN (5 Cols): Specs + Delivery ============ */}
            <div className="space-y-5 lg:sticky lg:top-36 lg:col-span-5">
              {/*================= Card A: Clean Key-Value Specifications Table ===============*/}
              <ScrollReveal
                direction="up"
                distance={28}
                delay={0.12}
                duration={0.9}
                className="overflow-hidden rounded-3xl border border-[#e9e0cf] bg-white p-5 shadow-[0_12px_36px_rgba(24,52,30,0.04)] sm:p-6"
              >
                <div className="mb-4 flex items-center gap-3">
                  <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-2xl bg-[#f5efe0] text-[#9b6c24]">
                    <PackageCheck size={18} />
                  </span>
                  <div>
                    <h3 className="font-playfair text-lg font-bold text-[#162d1b]">
                      {isBangla ? "পণ্যের বৈশিষ্ট্য" : "Product Details"}
                    </h3>
                    <p className="text-xs text-[#667062]">
                      {isBangla
                        ? "ক্যাটাগরি, পরিমাণ ও উৎপত্তিস্থল"
                        : "Specifications & origin details"}
                    </p>
                  </div>
                </div>

                <dl className="divide-y divide-[#f0e9db] text-xs sm:text-sm">
                  {categoryName && (
                    <div className="flex items-center justify-between gap-4 py-3">
                      <dt className="font-medium text-[#6b7568]">
                        {isBangla ? "ক্যাটাগরি" : "Category"}
                      </dt>
                      <dd className="text-right font-semibold text-[#18311d]">
                        {categoryName}
                      </dd>
                    </div>
                  )}
                  {subcategoryName && (
                    <div className="flex items-center justify-between gap-4 py-3">
                      <dt className="font-medium text-[#6b7568]">
                        {isBangla ? "সাব-ক্যাটাগরি" : "Subcategory"}
                      </dt>
                      <dd className="text-right font-semibold text-[#18311d]">
                        {subcategoryName}
                      </dd>
                    </div>
                  )}
                  {origin && (
                    <div className="flex items-center justify-between gap-4 py-3">
                      <dt className="font-medium text-[#6b7568]">
                        {isBangla ? "উৎপত্তিস্থল" : "Origin"}
                      </dt>
                      <dd className="text-right font-semibold text-[#18311d]">
                        {origin}
                      </dd>
                    </div>
                  )}
                  {unit && (
                    <div className="flex items-center justify-between gap-4 py-3">
                      <dt className="font-medium text-[#6b7568]">
                        {isBangla ? "নেট পরিমাণ" : "Net Weight / Size"}
                      </dt>
                      <dd className="text-right font-semibold text-[#18311d]">
                        {unit}
                      </dd>
                    </div>
                  )}
                  <div className="flex items-center justify-between gap-4 py-3">
                    <dt className="font-medium text-[#6b7568]">
                      {isBangla ? "ত্বকের ধরন" : "Skin Type"}
                    </dt>
                    <dd className="text-right font-semibold text-[#1e4326]">
                      {isBangla ? "সব ধরনের ত্বকের জন্য" : "All Skin Types"}
                    </dd>
                  </div>
                  <div className="flex items-center justify-between gap-4 py-3">
                    <dt className="font-medium text-[#6b7568]">
                      {isBangla ? "স্টক অবস্থা" : "Availability"}
                    </dt>
                    <dd
                      className={`text-right font-semibold ${stockCount > 0 ? "text-[#1e4326]" : "text-red-600"
                        }`}
                    >
                      {stockCount > 0
                        ? isBangla
                          ? "রেডি স্টক"
                          : "Ready in Stock"
                        : isBangla
                          ? "স্টক শেষ"
                          : "Out of Stock"}
                    </dd>
                  </div>
                </dl>

                {tags.length > 0 && (
                  <div className="mt-4 flex flex-wrap items-center gap-1.5 border-t border-[#f0e9db] pt-4">
                    {tags.slice(0, 6).map((t) => (
                      <span
                        key={t}
                        className="rounded-full bg-[#f5f3ec] px-2.5 py-1 text-[10px] font-medium text-[#5a6657]"
                      >
                        #{t}
                      </span>
                    ))}
                  </div>
                )}
              </ScrollReveal>

              {/*===============Card B: Delivery & Return Assurance ================*/}
              <ScrollReveal
                direction="up"
                distance={28}
                delay={0.22}
                duration={0.9}
                className="rounded-3xl border border-[#dce6d5] bg-[#f4f8f1] p-5 sm:p-6"
              >
                <div className="mb-4 flex items-center gap-3">
                  <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-2xl bg-[#1e3f25] text-white">
                    <RotateCcw size={17} />
                  </span>
                  <div>
                    <h3 className="font-playfair text-lg font-bold text-[#162d1b]">
                      {isBangla ? "ডেলিভারি ও রিটার্ন" : "Shipping & Returns"}
                    </h3>
                    <p className="text-xs text-[#556353]">
                      {isBangla
                        ? "নিরাপদ প্যাকেজিং ও নিশ্চিন্ত কেনাকাটা"
                        : "Safe packaging & hassle-free support"}
                    </p>
                  </div>
                </div>

                <ul className="space-y-2.5 text-xs leading-relaxed text-[#354635] sm:text-[13px]">
                  <li className="flex items-start gap-2.5">
                    <Truck size={15} className="mt-0.5 shrink-0 text-[#1e4326]" />
                    <span>
                      {isBangla
                        ? "সারাদেশের ৬৪ জেলায় দ্রুত হোম ডেলিভারি (২–৫ কর্মদিবস)।"
                        : "Fast nationwide delivery across all 64 districts (2–5 business days)."}
                    </span>
                  </li>
                  <li className="flex items-start gap-2.5">
                    <PackageCheck
                      size={15}
                      className="mt-0.5 shrink-0 text-[#1e4326]"
                    />
                    <span>
                      {isBangla
                        ? "পণ্য হাতে পেয়ে যাচাই করে মূল্য পরিশোধের (Cash on Delivery) সুবিধা।"
                        : "Cash on delivery available nationwide — pay when you receive."}
                    </span>
                  </li>
                  <li className="flex items-start gap-2.5">
                    <ShieldCheck
                      size={15}
                      className="mt-0.5 shrink-0 text-[#1e4326]"
                    />
                    <span>
                      {isBangla
                        ? "ক্ষতিগ্রস্ত বা ভুল পণ্যের ক্ষেত্রে ৭ দিনের মধ্যে সহজ রিটার্ন ও এক্সচেঞ্জ।"
                        : "7-day easy return & replacement for any damaged or wrong item."}
                    </span>
                  </li>
                </ul>
              </ScrollReveal>
            </div>
          </div>
        </section>

        {/* ============ CUSTOMER REVIEWS & RATINGS ============ */}
        <ScrollReveal direction="up" distance={32} duration={0.95}>
          <ProductReviews product={product} />
        </ScrollReveal>

        {/* ============ RELATED PRODUCTS ============ */}
        {relatedProducts.length > 0 && (
          <section className="mt-14">
            <ScrollReveal
              direction="up"
              distance={24}
              duration={0.85}
              className="mb-7 flex flex-col items-start justify-between gap-2 sm:flex-row sm:items-end"
            >
              <div>
                <span className="inline-flex items-center gap-1.5 rounded-full border border-[#24452c]/15 bg-white px-3 py-1 text-[10px] font-bold uppercase tracking-[0.14em] text-[#24452c] shadow-2xs">
                  <Leaf size={11} className="text-[#3d6833]" />
                  {isBangla ? "আপনার পছন্দের হতে পারে" : "You May Also Like"}
                </span>
                <h2 className="mt-2 font-playfair text-2xl font-bold tracking-tight text-[#162d1b] sm:text-3xl">
                  {isBangla ? "সম্পর্কিত অন্যান্য পণ্য" : "Related Hill Skincare"}
                </h2>
              </div>
              <Link
                href="/products"
                className="inline-flex items-center gap-1 text-xs font-semibold text-[#1e3f25] hover:underline"
              >
                <span className="phg-underline-slide">
                  {isBangla ? "সব পণ্য দেখুন" : "View All Products"}
                </span>
                <ChevronRight size={14} />
              </Link>
            </ScrollReveal>

            <StaggerContainer
              stagger={0.11}
              className="grid grid-cols-2 gap-3 sm:grid-cols-2 sm:gap-4 md:grid-cols-3 lg:grid-cols-4"
            >
              {relatedProducts.map((item) => {
                const itemName = localized(item.name, language);
                const itemUnit = localized(item.unit, language);
                const itemDiscount = Number(item.discount) || 0;
                const itemOriginalPrice =
                  itemDiscount > 0 && itemDiscount < 100
                    ? Math.round(Number(item.price) / (1 - itemDiscount / 100))
                    : null;
                const itemIsFavorite = wishlistItems.some(
                  (w) => w._id === item._id
                );
                const itemCartEntry = cartItems.find((c) => c._id === item._id);
                const isItemInCart = Boolean(itemCartEntry);

                return (
                  <StaggerItem key={item._id} duration={0.85} y={26} className="h-full">
                    <article className="group relative flex h-full flex-col overflow-hidden rounded-2xl border border-[#ebe3d3] bg-white transition-all duration-300 hover:border-[#cad6c1] hover:shadow-[0_18px_38px_rgba(24,52,30,0.09)]">
                      <Link
                        href={`/products/${item._id}`}
                        className="absolute inset-0 z-[1] rounded-2xl focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary"
                        aria-label={`View details for ${itemName}`}
                      />

                      {/* ============ Image Stage ============ */}
                      <div className="relative aspect-square w-full overflow-hidden bg-[#f7f3ea] [clip-path:inset(0)]">
                        {item.images?.[0] ? (
                          <>
                            <Image
                              src={item.images[0]}
                              alt={itemName || "Product"}
                              fill
                              sizes="(max-width: 640px) 48vw, 25vw"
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
                                sizes="(max-width: 640px) 48vw, 25vw"
                                className="object-cover object-center scale-[1.02] opacity-0 transition-all duration-1000 ease-[cubic-bezier(0.22,0.61,0.36,1)] group-hover:scale-105 group-hover:opacity-100"
                              />
                            )}
                          </>
                        ) : (
                          <div className="flex h-full items-center justify-center text-xs text-dark/50">
                            {isBangla ? "ছবি নেই" : "No image"}
                          </div>
                        )}

                        {/* ============ Top Badge ============ */}
                        <div className="absolute left-2.5 top-2.5 z-[2]">
                          {itemDiscount > 0 ? (
                            <span className="rounded-full bg-[#a84232] px-2.5 py-1 text-[10px] font-bold text-white shadow-xs">
                              -{itemDiscount}%
                            </span>
                          ) : (
                            <span className="inline-flex items-center gap-1 rounded-full border border-[#e3dac7] bg-[#fffdf8]/95 px-2.5 py-1 text-[10px] font-bold text-[#1e3f25] shadow-xs">
                              <Leaf size={10} className="text-[#3f6b36]" />
                              {isBangla ? "আসল পণ্য" : "Authentic"}
                            </span>
                          )}
                        </div>

                        {/* ============ Wishlist Heart Button ============ */}
                        <motion.button
                          type="button"
                          whileTap={{ scale: 0.8 }}
                          onClick={(e) => {
                            e.preventDefault();
                            dispatch(toggleWishlist(item));
                          }}
                          aria-label="Wishlist"
                          className={`absolute right-2.5 top-2.5 z-10 flex h-8 w-8 cursor-pointer items-center justify-center rounded-full bg-white/90 shadow-xs backdrop-blur-sm transition-all duration-200 hover:scale-110 ${itemIsFavorite
                            ? "text-[#c0483e]"
                            : "text-[#6d7669] hover:text-[#c0483e]"
                            }`}
                        >
                          <motion.span
                            key={itemIsFavorite ? "fav" : "unfav"}
                            initial={{ scale: 0.7 }}
                            animate={{ scale: 1 }}
                            transition={{ type: "spring", stiffness: 450, damping: 18 }}
                          >
                            <Heart
                              size={15}
                              fill={itemIsFavorite ? "currentColor" : "none"}
                              strokeWidth={2}
                            />
                          </motion.span>
                        </motion.button>

                        {/* ============ Hover Quick View Pill ============ */}
                        {item.stock > 0 && (
                          <div className="pointer-events-none absolute inset-x-2 bottom-2 z-[2] flex justify-center translate-y-2 opacity-0 transition-all duration-300 group-hover:translate-y-0 group-hover:opacity-100">
                            <span className="inline-flex items-center gap-1 rounded-full bg-[#1a3420]/90 px-3 py-1 text-[10px] font-semibold text-white shadow-md backdrop-blur-xs">
                              <Eye size={11} />
                              {isBangla ? "দ্রুত দেখুন" : "Quick View"}
                            </span>
                          </div>
                        )}
                      </div>

                      {/* ============ Content ============ */}
                      <div className="flex flex-1 flex-col p-3 sm:p-3.5">
                        {itemUnit && (
                          <p className="truncate text-[10px] font-semibold uppercase tracking-[0.08em] text-[#7a8675]">
                            {itemUnit}
                          </p>
                        )}

                        <h3 className="mt-1 line-clamp-2 min-h-[2.4rem] text-[13px] font-semibold leading-snug text-[#18311d] transition-colors group-hover:text-[#2a5432] sm:text-sm">
                          {itemName}
                        </h3>

                        <div className="mt-2 flex items-baseline gap-2">
                          <span className="text-[15px] font-bold text-[#1e4326] sm:text-base">
                            {formatPrice(item.price)}
                          </span>
                          {itemOriginalPrice && (
                            <span className="text-xs text-[#8f958a] line-through">
                              {formatPrice(itemOriginalPrice)}
                            </span>
                          )}
                        </div>

                        <div className="mt-auto pt-3">
                          <button
                            type="button"
                            onClick={(e) => {
                              e.preventDefault();
                              addProductToCart(item, 1);
                            }}
                            disabled={item.stock <= 0}
                            className={`relative z-[2] flex w-full cursor-pointer items-center justify-center gap-1.5 rounded-full py-2.5 text-xs font-semibold transition-all duration-200 active:scale-[0.98] disabled:cursor-not-allowed disabled:bg-[#f5f5f5] disabled:text-[#9a9a9a] ${isItemInCart
                              ? "bg-[#1e3f25] text-white shadow-xs hover:bg-[#142d1a]"
                              : "border border-[#d5e1ce] bg-[#f3f7ef] text-[#1e4025] hover:border-[#1e3f25] hover:bg-[#1e3f25] hover:text-white"
                              }`}
                          >
                            {isItemInCart ? (
                              <>
                                <Check size={13} className="text-emerald-300" />
                                <span>
                                  {isBangla
                                    ? `কার্টে আছে (${itemCartEntry.cartQuantity})`
                                    : `In Cart (${itemCartEntry.cartQuantity})`}
                                </span>
                              </>
                            ) : (
                              <>
                                <ShoppingBag size={13} />
                                <span>
                                  {item.stock <= 0
                                    ? isBangla
                                      ? "স্টকে নেই"
                                      : "Out of Stock"
                                    : isBangla
                                      ? "কার্টে যোগ করুন"
                                      : "Add to Cart"}
                                </span>
                              </>
                            )}
                          </button>
                        </div>
                      </div>
                    </article>
                  </StaggerItem>
                );
              })}
            </StaggerContainer>
          </section>
        )}
      </div>
    </main>
  );
};

export async function getServerSideProps({ params }) {
  try {
    const mongoose = (await import("mongoose")).default;
    const { dbConnect } = await import("@/lib/db");
    const Product = (await import("@/models/Product")).default;
    await import("@/models/Category");
    await import("@/models/SubCategory");

    const id = params?.id;
    if (!id || !mongoose.Types.ObjectId.isValid(id)) {
      return { props: { initialProduct: null } };
    }

    await dbConnect();
    const doc = await Product.findById(id)
      .populate("category_id")
      .populate("subcategory_id")
      .lean();

    if (!doc) {
      return { props: { initialProduct: null } };
    }

    return {
      props: {
        initialProduct: JSON.parse(JSON.stringify(doc)),
      },
    };
  } catch (err) {
    console.error("SSR Product fetch error:", err.message);
    return { props: { initialProduct: null } };
  }
}

export default ProductDetailsPage;