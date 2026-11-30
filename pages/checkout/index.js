import Image from "next/image";
import Link from "next/link";
import axios from "axios";
import toast from "react-hot-toast";
import { useDispatch, useSelector } from "react-redux";
import {
  ArrowRight,
  Banknote,
  CheckCircle2,
  ChevronRight,
  Leaf,
  MapPin,
  MessageCircle,
  Package,
  Printer,
  ShieldCheck,
  ShoppingBag,
} from "lucide-react";
import { clearCart } from "@/redux/features/cart/cartSlice";
import { printOrderInvoice } from "@/lib/printInvoice";
import { useState } from "react";

const localized = (value, language) => {
  if (typeof value === "string") return value;
  return language === "bn" ? value?.bn || value?.en : value?.en || value?.bn;
};

const CheckoutPage = () => {
  const language = useSelector((state) => state.language.language);
  const cartItems = useSelector((state) => state.cart.cartItems);
  const userAndToken = useSelector((state) => state.auth.userAndToken);
  const dispatch = useDispatch();
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [placedOrder, setPlacedOrder] = useState(null);
  const isBangla = language === "bn";
  const formatPrice = (price) =>
    `৳${Number(price || 0).toLocaleString(isBangla ? "bn-BD" : "en-BD")}`;
  const subtotal = cartItems.reduce(
    (total, item) =>
      total + (Number(item.price) || 0) * (Number(item.cartQuantity) || 0),
    0
  );
  const deliveryCharge = cartItems.length > 0 ? 150 : 0;
  const total = subtotal + deliveryCharge;

  const handleSubmit = async (event) => {
    event.preventDefault();
    if (!userAndToken?.token) {
      toast.error(isBangla ? "অর্ডার করতে আগে লগইন করুন" : "Please sign in to place an order");
      return;
    }

    const formData = new FormData(event.currentTarget);
    const customer = {
      name: formData.get("name"),
      phone: formData.get("phone"),
      address: formData.get("address"),
      district: formData.get("district"),
      thana: formData.get("thana"),
      note: formData.get("note"),
    };

    setIsSubmitting(true);

    try {
      const { data } = await axios.post(
        "/api/orders",
        {
          orderItems: cartItems.map((item) => ({
            product_id: item._id,
            cartQuantity: item.cartQuantity,
          })),
          deliveryDetails: customer,
          language,
        },
        { headers: { Authorization: `Bearer ${userAndToken.token}` } }
      );

      const order = data.order;
      const orderSubtotal = order.totalAmount - order.deliveryCharge;
      const orderDate = new Date(
        order.createdAt || Date.now()
      ).toLocaleString(isBangla ? "bn-BD" : "en-US", {
        year: "numeric",
        month: "short",
        day: "numeric",
        hour: "2-digit",
        minute: "2-digit",
      });
      const orderMessage = [
        isBangla ? "নতুন অর্ডার — Pure Hill Glow" : "New order — Pure Hill Glow",
        `${isBangla ? "অর্ডার আইডি" : "Order ID"}: ${order.tran_id}`,
        `${isBangla ? "অর্ডারের তারিখ ও সময়" : "Order date"}: ${orderDate}`,
        `${isBangla ? "ওয়েবসাইট অ্যাকাউন্ট" : "Website account"}: ${
          userAndToken.user.username
        }`,
        "",
        isBangla ? "ক্যাশ অন ডেলিভারি" : "Cash on Delivery",
        "",
        `${isBangla ? "গ্রাহকের নাম" : "Customer name"}: ${customer.name}`,
        `${isBangla ? "ফোন নম্বর" : "Phone number"}: ${customer.phone}`,
        `${isBangla ? "ডেলিভারির ঠিকানা" : "Delivery address"}: ${customer.address}`,
        `${isBangla ? "জেলা" : "District"}: ${customer.district}`,
        `${isBangla ? "থানা" : "Thana"}: ${customer.thana}`,
        ...(customer.note
          ? [`${isBangla ? "বিশেষ নোট" : "Special note"}: ${customer.note}`]
          : []),
        "",
        isBangla ? "অর্ডার করা পণ্য:" : "Ordered products:",
        ...order.orderItems.map(
          (item, index) =>
            `${index + 1}. ${item.name} × ${item.cartQuantity} — ${formatPrice(
              item.price * item.cartQuantity
            )}`
        ),
        "",
        `${isBangla ? "পণ্যের সাবটোটাল" : "Subtotal"}: ${formatPrice(orderSubtotal)}`,
        `${isBangla ? "ডেলিভারি চার্জ" : "Delivery charge"}: ${formatPrice(
          order.deliveryCharge
        )}`,
        `${isBangla ? "সর্বমোট" : "Grand total"}: ${formatPrice(
          order.totalAmount
        )}`,
      ].join("\n");
      const whatsappUrl = `https://wa.me/8801762144200?text=${encodeURIComponent(
        orderMessage
      )}`;

      setPlacedOrder({ order, customer, whatsappUrl });
      dispatch(clearCart());
      toast.success(
        isBangla
          ? "আপনার অর্ডারটি সফলভাবে সম্পন্ন হয়েছে!"
          : "Order placed successfully!"
      );
      if (typeof window !== "undefined") {
        window.scrollTo({ top: 0, behavior: "smooth" });
      }
    } catch (error) {
      console.error("Order submission failed:", error);
      if (error?.response?.status === 401) {
        return;
      }
      toast.error(
        error.response?.data?.error ||
          error.message ||
          (isBangla ? "অর্ডার সংরক্ষণ করা যায়নি" : "Could not save your order")
      );
    } finally {
      setIsSubmitting(false);
    }
  };

  const handlePrintInvoice = () => {
    if (!placedOrder) return;
    printOrderInvoice({
      order: placedOrder.order,
      customer: placedOrder.customer,
      isBangla,
    });
  };

  return (
    <main className="min-h-screen bg-[#fbf8f2] pb-12 pt-[116px]">
      <section className="relative overflow-hidden bg-[linear-gradient(110deg,#14391f_0%,#1d4929_55%,#375c37_100%)] text-white">
        <div className="pointer-events-none absolute -right-10 -top-20 h-56 w-56 rounded-full border-[28px] border-white/5" />
        <Leaf
          aria-hidden="true"
          className="pointer-events-none absolute -bottom-8 right-[12%] h-32 w-32 rotate-[-35deg] text-white/10"
        />
        <div className="wrapper relative mx-auto flex min-h-40 flex-col justify-center px-4 py-7 sm:px-6">
          <nav
            aria-label={isBangla ? "ব্রেডক্রাম্ব" : "Breadcrumb"}
            className="mb-3 flex items-center gap-2 text-[11px] text-white/75"
          >
            <Link href="/" className="hover:text-white">
              {isBangla ? "হোম" : "Home"}
            </Link>
            <ChevronRight size={13} />
            <span>{isBangla ? "অর্ডার সম্পন্ন করুন" : "Checkout"}</span>
          </nav>
          <h1 className="font-playfair text-3xl font-bold sm:text-4xl">
            {isBangla ? (
              <>
                অর্ডার <span className="text-[#efc477]">সম্পন্ন করুন</span>
              </>
            ) : (
              <>
                Complete Your <span className="text-[#efc477]">Order</span>
              </>
            )}
          </h1>
          <p className="mt-1 text-xs text-white/80 sm:text-sm">
            {isBangla
              ? "ডেলিভারির তথ্য দিন এবং আপনার অর্ডার নিশ্চিত করুন"
              : "Enter your delivery details and confirm your order"}
          </p>
        </div>
      </section>

      <div className="wrapper mx-auto px-4 sm:px-6">
        {placedOrder ? (
          <section className="relative z-10 mx-auto -mt-5 my-10 max-w-2xl overflow-hidden rounded-3xl border border-[#e5dcc9] bg-white shadow-[0_16px_44px_rgba(24,52,30,0.08)]">
            <div className="bg-[linear-gradient(120deg,#eaf4e4_0%,#f7f3e6_100%)] px-6 py-8 text-center sm:px-8">
              <span className="mx-auto flex h-16 w-16 items-center justify-center rounded-full bg-[#1e4326] text-white shadow-lg shadow-[#1e4326]/25">
                <CheckCircle2 size={32} />
              </span>
              <span className="mt-4 inline-flex items-center gap-1.5 rounded-full border border-[#24452c]/15 bg-white px-3 py-1 text-[11px] font-bold uppercase tracking-wider text-[#24452c]">
                <Package size={12} />
                {isBangla ? "অর্ডার কনফার্ম হয়েছে" : "Order Placed"}
              </span>
              <h2 className="mt-2.5 font-playfair !text-2xl !font-bold text-[#162d1b] sm:!text-3xl">
                {isBangla
                  ? "ধন্যবাদ! আপনার অর্ডারটি সম্পন্ন হয়েছে"
                  : "Thank You! Your Order Is Placed"}
              </h2>
              <p className="mx-auto mt-1.5 max-w-md !text-xs text-[#556152] sm:!text-sm">
                {isBangla
                  ? "আপনার অর্ডারটি আমাদের সিস্টেমে সংরক্ষিত হয়েছে। শীঘ্রই আমাদের টিম ডেলিভারি নিশ্চিত করবে।"
                  : "Your order has been securely saved. Our team will process and prepare it for delivery shortly."}
              </p>
            </div>

            <div className="space-y-5 p-6 sm:p-8">
              {/* ============ Order Meta Strip ============ */}
              <div className="grid gap-3 rounded-2xl border border-[#efe8da] bg-[#faf7f0] p-4 sm:grid-cols-3">
                <div>
                  <p className="!text-[11px] font-semibold uppercase tracking-wide text-[#6b7565]">
                    {isBangla ? "অর্ডার আইডি" : "Order ID"}
                  </p>
                  <p className="mt-0.5 break-all font-mono !text-xs font-bold text-[#183d23]">
                    {placedOrder.order.tran_id}
                  </p>
                </div>
                <div>
                  <p className="!text-[11px] font-semibold uppercase tracking-wide text-[#6b7565]">
                    {isBangla ? "পেমেন্ট পদ্ধতি" : "Payment Method"}
                  </p>
                  <p className="mt-0.5 !text-xs font-bold text-[#183d23]">
                    {isBangla ? "ক্যাশ অন ডেলিভারি" : "Cash on Delivery"}
                  </p>
                </div>
                <div>
                  <p className="!text-[11px] font-semibold uppercase tracking-wide text-[#6b7565]">
                    {isBangla ? "সর্বমোট মূল্য" : "Grand Total"}
                  </p>
                  <p className="mt-0.5 !text-base font-extrabold text-[#183d23]">
                    {formatPrice(placedOrder.order.totalAmount)}
                  </p>
                </div>
              </div>

              {/* ============ Delivery Summary ============ */}
              <div className="flex items-start gap-3 rounded-2xl border border-[#efe8da] bg-white p-4">
                <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-[#eaf3e4] text-[#1e4326]">
                  <MapPin size={16} />
                </span>
                <div className="text-xs leading-5 text-[#495546]">
                  <p className="font-bold text-[#162d1b]">
                    {placedOrder.customer.name} • {placedOrder.customer.phone}
                  </p>
                  <p className="mt-0.5">
                    {placedOrder.customer.address}, {placedOrder.customer.thana},{" "}
                    {placedOrder.customer.district}
                  </p>
                </div>
              </div>

              {/* ============ Ordered Items ============ */}
              <div className="rounded-2xl border border-[#efe8da] p-4">
                <p className="mb-2.5 !text-xs font-bold uppercase tracking-wider text-[#203c28]">
                  {isBangla ? "অর্ডার করা পণ্যসমূহ" : "Ordered Items"}
                </p>
                <ul className="divide-y divide-[#f2ece0] text-xs">
                  {placedOrder.order.orderItems?.map((item, idx) => (
                    <li
                      key={item.product_id || idx}
                      className="flex items-center justify-between gap-3 py-2"
                    >
                      <span className="font-medium text-[#223826]">
                        {item.name}{" "}
                        <span className="text-[#6b7565]">× {item.cartQuantity}</span>
                      </span>
                      <span className="shrink-0 font-bold text-[#183d23]">
                        {formatPrice(item.price * item.cartQuantity)}
                      </span>
                    </li>
                  ))}
                </ul>
              </div>

              {/* ============ Action Buttons ============ */}
              <div className="flex flex-col gap-2.5 pt-1 sm:flex-row sm:flex-wrap sm:items-center sm:justify-center">
                <button
                  type="button"
                  onClick={handlePrintInvoice}
                  className="inline-flex cursor-pointer items-center justify-center gap-2 rounded-full bg-[#1e4326] px-6 py-3 text-sm font-bold text-white shadow-md transition hover:bg-[#14301a]"
                >
                  <Printer size={16} />
                  <span>{isBangla ? "প্রিন্ট ইনভয়েস" : "Print Invoice"}</span>
                </button>

                <Link
                  href="/my-orders"
                  className="inline-flex items-center justify-center gap-2 rounded-full border border-[#1e4326] bg-white px-5 py-3 text-sm font-bold text-[#1e4326] transition hover:bg-[#edf4e8]"
                >
                  <Package size={16} />
                  <span>{isBangla ? "অর্ডার দেখুন" : "View Order"}</span>
                  <ArrowRight size={15} />
                </Link>

                <Link
                  href="/products"
                  className="inline-flex items-center justify-center gap-2 rounded-full border border-[#24452c]/25 bg-[#faf7f0] px-5 py-3 text-sm font-semibold text-[#1e4326] transition hover:border-[#24452c] hover:bg-[#edf4e8]"
                >
                  <span>{isBangla ? "আরও শপিং করুন" : "Continue Shopping"}</span>
                </Link>

                <a
                  href={placedOrder.whatsappUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center justify-center gap-1.5 rounded-full border border-emerald-600/25 bg-emerald-50 px-4 py-3 text-xs font-semibold text-emerald-800 transition hover:bg-emerald-100"
                >
                  <MessageCircle size={14} />
                  <span>
                    {isBangla ? "WhatsApp-এ কপি পাঠান" : "Send Copy on WhatsApp"}
                  </span>
                </a>
              </div>
            </div>
          </section>
        ) : !userAndToken ? (
          <section className="mx-auto my-10 flex max-w-xl flex-col items-center rounded-2xl border border-[#eee5d6] bg-white px-6 py-10 text-center shadow-[0_8px_30px_rgba(54,58,39,0.07)]">
            <span className="flex h-16 w-16 items-center justify-center rounded-full bg-[#edf2e7] text-[#24452c]">
              <ShieldCheck size={30} />
            </span>
            <p className="mt-4 text-sm text-dark/70">
              {isBangla
                ? "অর্ডারটি আপনার অ্যাকাউন্টে সংরক্ষণ করতে আগে লগইন করুন।"
                : "Please sign in first so your order can be saved to your account."}
            </p>
            <Link
              href="/auth/login?redirect=/checkout"
              className="mt-5 inline-flex rounded-lg bg-[#20452b] px-5 py-3 text-sm font-semibold text-white transition hover:bg-[#17351f]"
            >
              {isBangla ? "লগইন করুন" : "Sign in"}
            </Link>
          </section>
        ) : cartItems.length === 0 ? (
          <section className="mx-auto my-10 flex max-w-xl flex-col items-center rounded-2xl border border-[#eee5d6] bg-white px-6 py-10 text-center shadow-[0_8px_30px_rgba(54,58,39,0.07)]">
            <span className="flex h-16 w-16 items-center justify-center rounded-full bg-[#edf2e7] text-[#24452c]">
              <ShoppingBag size={30} />
            </span>
            <p className="mt-4 text-sm text-dark/70">
              {isBangla ? "আপনার কার্ট খালি।" : "Your cart is empty."}
            </p>
            <Link
              href="/products"
              className="mt-5 inline-flex rounded-lg bg-[#20452b] px-5 py-3 text-sm font-semibold text-white transition hover:bg-[#17351f]"
            >
              {isBangla ? "পণ্য দেখুন" : "Browse Products"}
            </Link>
          </section>
        ) : (
          <form
            onSubmit={handleSubmit}
            className="relative z-10 -mt-5 grid items-start gap-4 lg:grid-cols-[minmax(0,1.35fr)_minmax(300px,0.85fr)] lg:gap-5"
          >
            <div className="space-y-4">
              <section className="overflow-hidden rounded-2xl border border-[#eee5d6] bg-white shadow-[0_8px_30px_rgba(54,58,39,0.07)]">
                <header className="flex items-center justify-between border-b border-[#eee8df] px-4 py-3.5 sm:px-5">
                  <h2 className="flex items-center gap-2.5 font-playfair text-lg font-bold text-[#203c28]">
                    <span className="flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-[#1e4326] font-sans text-xs font-bold text-white">
                      {isBangla ? "১" : "1"}
                    </span>
                    <span>{isBangla ? "ডেলিভারির তথ্য" : "Delivery Details"}</span>
                  </h2>
                  <ShieldCheck size={19} className="text-[#43804e]" />
                </header>
              <div className="space-y-5 p-4 sm:p-5">
                <div className="flex items-start gap-3 rounded-xl bg-[#f0f2e4] p-3.5 text-sm text-[#344b31]">
                  <ShieldCheck
                    className="mt-0.5 shrink-0 text-[#315d3b]"
                    size={19}
                  />
                  <div>
                    <h3 className="!text-sm !font-bold text-[#24452c] sm:!text-base">
                      {isBangla
                        ? "ক্যাশ অন ডেলিভারিতে অর্ডার করুন"
                        : "Cash on Delivery"}
                    </h3>
                    <p className="mt-1 !text-xs leading-5 text-dark/70 sm:!text-sm">
                      {isBangla
                        ? "অর্ডার নিশ্চিত করতে নিচের তথ্যগুলো পূরণ করুন। পণ্য হাতে পেয়ে মূল্য পরিশোধ করবেন।"
                        : "Fill in your details to confirm your order. Pay when your products are delivered."}
                    </p>
                  </div>
                </div>

                <section aria-labelledby="delivery-details-heading">
                  <h3
                    id="delivery-details-heading"
                    className="mb-3 text-sm font-bold text-[#203c28]"
                  >
                    {isBangla ? "আপনার ডেলিভারি ঠিকানা" : "Your delivery address"}
                  </h3>
                  <div className="grid gap-4 sm:grid-cols-2">
                    <label className="text-xs font-semibold text-[#344a31]">
                      {isBangla ? "আপনার নাম" : "Customer name"}
                      <input
                        type="text"
                        name="name"
                        autoComplete="name"
                        defaultValue={userAndToken.user?.username || ""}
                        required
                        className="mt-1.5 w-full rounded-lg border border-[#e5dfd1] bg-[#fffdf8] px-3 py-2.5 text-sm font-normal text-[#344a31] outline-none transition focus:border-[#78904f] focus:ring-2 focus:ring-[#78904f]/15"
                      />
                    </label>

                    <label className="text-xs font-semibold text-[#344a31]">
                      {isBangla ? "ফোন নম্বর" : "Phone number"}
                      <input
                        type="tel"
                        name="phone"
                        autoComplete="tel"
                        inputMode="tel"
                        defaultValue={userAndToken.user?.phone || ""}
                        required
                        className="mt-1.5 w-full rounded-lg border border-[#e5dfd1] bg-[#fffdf8] px-3 py-2.5 text-sm font-normal text-[#344a31] outline-none transition focus:border-[#78904f] focus:ring-2 focus:ring-[#78904f]/15"
                      />
                    </label>

                    <label className="text-xs font-semibold text-[#344a31] sm:col-span-2">
                      {isBangla ? "ডেলিভারির ঠিকানা" : "Delivery address"}
                      <textarea
                        name="address"
                        autoComplete="street-address"
                        rows={2}
                        defaultValue={userAndToken.user?.address || ""}
                        required
                        className="mt-1.5 w-full resize-y rounded-lg border border-[#e5dfd1] bg-[#fffdf8] px-3 py-2.5 text-sm font-normal text-[#344a31] outline-none transition focus:border-[#78904f] focus:ring-2 focus:ring-[#78904f]/15"
                      />
                    </label>

                    <label className="text-xs font-semibold text-[#344a31]">
                      {isBangla ? "জেলা" : "District"}
                      <input
                        type="text"
                        name="district"
                        autoComplete="address-level1"
                        required
                        className="mt-1.5 w-full rounded-lg border border-[#e5dfd1] bg-[#fffdf8] px-3 py-2.5 text-sm font-normal text-[#344a31] outline-none transition focus:border-[#78904f] focus:ring-2 focus:ring-[#78904f]/15"
                      />
                    </label>

                    <label className="text-xs font-semibold text-[#344a31]">
                      {isBangla ? "থানা" : "Thana"}
                      <input
                        type="text"
                        name="thana"
                        required
                        className="mt-1.5 w-full rounded-lg border border-[#e5dfd1] bg-[#fffdf8] px-3 py-2.5 text-sm font-normal text-[#344a31] outline-none transition focus:border-[#78904f] focus:ring-2 focus:ring-[#78904f]/15"
                      />
                    </label>

                    <label className="text-xs font-semibold text-[#344a31] sm:col-span-2">
                      {isBangla ? "বিশেষ নোট (ঐচ্ছিক)" : "Special note (optional)"}
                      <textarea
                        name="note"
                        rows={2}
                        className="mt-1.5 w-full resize-y rounded-lg border border-[#e5dfd1] bg-[#fffdf8] px-3 py-2.5 text-sm font-normal text-[#344a31] outline-none transition focus:border-[#78904f] focus:ring-2 focus:ring-[#78904f]/15"
                      />
                    </label>
                  </div>
                </section>
              </div>
              </section>

              {/* ============ Step 2: Payment Method (COD) ============ */}
              <section className="overflow-hidden rounded-2xl border border-[#eee5d6] bg-white p-4 shadow-[0_8px_30px_rgba(54,58,39,0.07)] sm:p-5">
                <h2 className="mb-4 flex items-center gap-2.5 font-playfair text-lg font-bold text-[#203c28]">
                  <span className="flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-[#1e4326] font-sans text-xs font-bold text-white">
                    {isBangla ? "২" : "2"}
                  </span>
                  <span>{isBangla ? "পেমেন্ট মেথড" : "Payment Method"}</span>
                </h2>

                <div className="flex flex-col gap-3 rounded-2xl border-2 border-[#1e4326] bg-[#f5f9f6] p-4 sm:flex-row sm:items-center sm:justify-between sm:gap-4">
                  <div className="flex items-start gap-3.5 sm:items-center">
                    <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-[#1e4326] text-white shadow-xs">
                      <Banknote size={21} />
                    </span>
                    <div className="min-w-0">
                      <p className="text-sm font-bold text-[#162d1b]">
                        {isBangla
                          ? "ক্যাশ অন ডেলিভারি (COD)"
                          : "Cash on Delivery (COD)"}
                      </p>
                      <p className="mt-0.5 text-xs leading-relaxed text-[#4f5d4e]">
                        {isBangla
                          ? "ক্যাশ অন ডেলিভারি (COD) — পণ্য হাতে পেয়ে যাচাই করে সরাসরি ডেলিভারি ম্যানের কাছে মূল্য পরিশোধ করুন।"
                          : "Cash on Delivery (COD) — Pay cash directly to authorized delivery personnel upon inspecting your order."}
                      </p>
                    </div>
                  </div>

                  <span className="inline-flex w-fit shrink-0 items-center justify-center rounded-lg bg-[#1e4326] px-3 py-2 text-center text-[10px] font-extrabold uppercase leading-tight tracking-wider text-white sm:px-3.5">
                    {isBangla ? "ডিফল্ট ও সক্রিয়" : "DEFAULT & ACTIVE"}
                  </span>
                </div>
              </section>
            </div>

            <aside className="overflow-hidden rounded-2xl border border-[#eee5d6] bg-white shadow-[0_8px_30px_rgba(54,58,39,0.07)] lg:sticky lg:top-32">
              <div className="flex items-center justify-between gap-2 bg-[#183d23] px-4 py-3 text-white">
                <h2 className="flex items-center gap-2 font-playfair !text-lg font-bold text-white">
                  <ShoppingBag size={18} />
                  {isBangla ? "অর্ডারের সারাংশ" : "Order Summary"}
                </h2>
                <Link
                  href="/cart"
                  className="rounded-full border border-white/25 bg-white/10 px-2.5 py-1 text-[11px] font-semibold text-white/95 transition hover:bg-white/20"
                >
                  {isBangla ? "কার্ট এডিট" : "Edit Cart"}
                </Link>
              </div>
              <div className="p-4 sm:p-5">
                <section aria-labelledby="checkout-products-heading">
                  <div className="mb-2 flex items-center justify-between">
                    <h3
                      id="checkout-products-heading"
                      className="!text-sm !font-bold text-[#203c28]"
                    >
                      {isBangla ? "আপনার অর্ডারের পণ্য" : "Your order"}
                    </h3>
                    <span className="text-[11px] font-medium text-dark/55">
                      {cartItems.length.toLocaleString(
                        isBangla ? "bn-BD" : "en-BD"
                      )}{" "}
                      {isBangla ? "টি আইটেম" : cartItems.length === 1 ? "item" : "items"}
                    </span>
                  </div>
                  <ul className="max-h-[320px] divide-y divide-[#eee8df] overflow-y-auto pr-1.5">
                    {cartItems.map((item) => {
                      const name =
                        localized(item.name, language) ||
                        (isBangla ? "পণ্য" : "Product");
                      const quantity = Number(item.cartQuantity) || 0;

                      return (
                        <li
                          key={item._id}
                          className="flex items-center gap-3 py-3"
                        >
                          <div className="relative h-12 w-12 shrink-0 overflow-hidden rounded-lg border border-[#eee8df] bg-[#f7f5ef]">
                            {item.images?.[0] && (
                              <Image
                                src={item.images[0]}
                                alt={name}
                                fill
                                sizes="48px"
                                className="object-cover"
                              />
                            )}
                          </div>
                          <div className="min-w-0 flex-1">
                            <p className="line-clamp-2 text-xs font-semibold text-[#253c2b]">
                              {name}
                            </p>
                            <p className="mt-0.5 text-[11px] text-dark/60">
                              {quantity.toLocaleString(
                                isBangla ? "bn-BD" : "en-BD"
                              )}{" "}
                              × {formatPrice(item.price)}
                            </p>
                          </div>
                          <span className="shrink-0 text-xs font-bold text-[#203c28]">
                            {formatPrice(Number(item.price) * quantity)}
                          </span>
                        </li>
                      );
                    })}
                  </ul>
                </section>

                <div className="mt-2 space-y-3 border-t border-dashed border-[#ddd7ca] pt-3 text-xs">
                  <div className="flex justify-between gap-3 text-dark/75">
                    <span>{isBangla ? "সাবটোটাল" : "Subtotal"}</span>
                    <span className="font-medium text-dark">
                      {formatPrice(subtotal)}
                    </span>
                  </div>
                  <div className="flex justify-between gap-3 text-dark/75">
                    <span>{isBangla ? "ডেলিভারি চার্জ" : "Delivery Charge"}</span>
                    <span className="font-medium text-dark">
                      {formatPrice(deliveryCharge)}
                    </span>
                  </div>
                  <div className="border-t border-dashed border-[#ddd7ca] pt-3">
                    <div className="flex items-center justify-between gap-3">
                      <span className="font-playfair text-base font-bold text-[#203c28]">
                        {isBangla ? "সর্বমোট" : "Grand Total"}
                      </span>
                      <span className="text-xl font-bold text-[#203c28]">
                        {formatPrice(total)}
                      </span>
                    </div>
                  </div>
                </div>

                <button
                  type="submit"
                  disabled={isSubmitting}
                  className="mt-4 flex min-h-11 w-full items-center justify-center gap-2 rounded-xl bg-[#edbd68] px-4 text-sm font-bold text-[#33240c] shadow-sm transition hover:bg-[#e6ad4f] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#78904f] disabled:cursor-not-allowed disabled:opacity-60"
                >
                  <ShoppingBag size={17} />
                  {isSubmitting
                    ? isBangla
                      ? "অর্ডার করা হচ্ছে..."
                      : "Placing order..."
                    : isBangla
                      ? "অর্ডার করুন"
                      : "Place Order"}
                </button>
                <div className="mt-3 flex items-center justify-center gap-2 rounded-lg bg-[#f0f2e4] px-3 py-2 text-center text-[11px] leading-4 text-[#344b31]">
                  <ShieldCheck size={16} className="shrink-0" />
                  {isBangla
                    ? "অর্ডারটি নিরাপদে আপনার অ্যাকাউন্টে সংরক্ষিত হবে • ক্যাশ অন ডেলিভারি"
                    : "Order is saved securely to your account • Cash on Delivery"}
                </div>
              </div>
            </aside>
          </form>
        )}
      </div>
    </main>
  );
};

export default CheckoutPage;
