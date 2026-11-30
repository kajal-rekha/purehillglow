"use client";

import AdminDashboardLayout, {
  DARK_INPUT_CLASS,
  useAdminDashboard,
} from "@/components/admin/AdminDashboardLayout";
import axios from "axios";
import {
  BadgeCheck,
  Clock,
  Eye,
  EyeOff,
  Leaf,
  MapPin,
  MessageSquareQuote,
  RefreshCw,
  Search,
  Star,
  Trash2,
} from "lucide-react";
import { useMemo, useState } from "react";
import toast from "react-hot-toast";

function ReviewsContent() {
  const { token, language, isBangla, reviews, setReviews, fetchAdminData, loading } =
    useAdminDashboard();

  const reviewField = (review, field) => {
    const lang = language === "bn" ? "bn" : "en";
    return review?.translations?.[lang]?.[field] || review?.[field] || "";
  };

  const [statusFilter, setStatusFilter] = useState("all");
  const [searchQuery, setSearchQuery] = useState("");
  const [updatingId, setUpdatingId] = useState("");

  const stats = useMemo(() => {
    const total = reviews.length;
    const approved = reviews.filter((r) => r.status !== "hidden").length;
    const hidden = reviews.filter((r) => r.status === "hidden").length;
    const avg =
      total > 0
        ? (
            reviews.reduce((sum, r) => sum + (Number(r.rating) || 5), 0) / total
          ).toFixed(1)
        : "0.0";
    return { total, approved, hidden, avg };
  }, [reviews]);

  const filteredReviews = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return reviews.filter((r) => {
      if (statusFilter === "approved" && r.status === "hidden") return false;
      if (statusFilter === "hidden" && r.status !== "hidden") return false;
      if (statusFilter === "5star" && Number(r.rating) !== 5) return false;
      if (!q) return true;
      return (
        r.name?.toLowerCase().includes(q) ||
        r.location?.toLowerCase().includes(q) ||
        r.productName?.toLowerCase().includes(q) ||
        r.title?.toLowerCase().includes(q) ||
        r.comment?.toLowerCase().includes(q)
      );
    });
  }, [reviews, statusFilter, searchQuery]);

  const handleToggleVisibility = async (review) => {
    const nextStatus = review.status === "hidden" ? "approved" : "hidden";
    setUpdatingId(review._id);
    try {
      const { data } = await axios.patch(
        `/api/reviews/${review._id}`,
        { status: nextStatus },
        { headers: { Authorization: `Bearer ${token}` } }
      );
      setReviews((prev) => prev.map((r) => (r._id === review._id ? data : r)));
      toast.success(
        nextStatus === "approved"
          ? isBangla
            ? "রিভিউটি মেইন সাইটে দেখানো হচ্ছে"
            : "Review is now visible on storefront"
          : isBangla
          ? "রিভিউটি মেইন সাইট থেকে লুকানো হয়েছে"
          : "Review hidden from storefront"
      );
    } catch (err) {
      toast.error(err?.response?.data?.error || "Failed to update review");
    } finally {
      setUpdatingId("");
    }
  };

  const handleDelete = async (id) => {
    if (
      !window.confirm(
        isBangla
          ? "আপনি কি নিশ্চিতভাবে এই রিভিউটি মুছে ফেলতে চান?"
          : "Are you sure you want to delete this customer review?"
      )
    ) {
      return;
    }
    setUpdatingId(id);
    try {
      await axios.delete(`/api/reviews/${id}`, {
        headers: { Authorization: `Bearer ${token}` },
      });
      setReviews((prev) => prev.filter((r) => r._id !== id));
      toast.success(isBangla ? "রিভিউ মুছে ফেলা হয়েছে" : "Review deleted");
    } catch (err) {
      toast.error(err?.response?.data?.error || "Failed to delete review");
    } finally {
      setUpdatingId("");
    }
  };

  const formatDate = (dateStr) => {
    if (!dateStr) return "";
    try {
      return new Date(dateStr).toLocaleString(isBangla ? "bn-BD" : "en-BD", {
        dateStyle: "medium",
        timeStyle: "short",
      });
    } catch {
      return "";
    }
  };

  return (
    <div className="space-y-5">
      {/* Header + Stats */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h2 className="text-lg font-bold text-white">
            {isBangla ? "কাস্টমার রিভিউ ম্যানেজমেন্ট" : "Customer Reviews"}
          </h2>
          <p className="mt-0.5 text-xs text-slate-400">
            {isBangla
              ? "মেইন সাইটে জমা দেওয়া সব গ্রাহকের রিভিউ এখান থেকে দেখুন ও নিয়ন্ত্রণ করুন"
              : "View and moderate customer reviews displayed on your storefront"}
          </p>
        </div>

        <button
          type="button"
          onClick={fetchAdminData}
          disabled={loading}
          className="inline-flex cursor-pointer items-center gap-2 rounded-xl border border-white/10 bg-white/5 px-3.5 py-2 text-xs font-semibold text-slate-200 transition hover:border-emerald-500/40 hover:bg-white/10"
        >
          <RefreshCw size={13} className={loading ? "animate-spin" : ""} />
          <span>{isBangla ? "রিফ্রেশ" : "Refresh"}</span>
        </button>
      </div>

      {/* KPI Summary Cards */}
      <div className="grid grid-cols-1 gap-3 min-[340px]:grid-cols-2 sm:grid-cols-4">
        <div className="rounded-2xl border border-white/8 bg-[#10161d] p-4">
          <p className="text-[11px] font-medium text-slate-400">
            {isBangla ? "মোট রিভিউ" : "Total Reviews"}
          </p>
          <p className="mt-1.5 text-2xl font-bold text-white">{stats.total}</p>
        </div>
        <div className="rounded-2xl border border-amber-500/20 bg-[#10161d] p-4">
          <p className="text-[11px] font-medium text-slate-400">
            {isBangla ? "গড় রেটিং" : "Average Rating"}
          </p>
          <p className="mt-1.5 flex items-center gap-1.5 text-2xl font-bold text-amber-400">
            <Star size={18} fill="currentColor" />
            <span>{stats.avg}</span>
          </p>
        </div>
        <div className="rounded-2xl border border-emerald-500/20 bg-[#10161d] p-4">
          <p className="text-[11px] font-medium text-slate-400">
            {isBangla ? "সাইটে দৃশ্যমান" : "Visible on Site"}
          </p>
          <p className="mt-1.5 text-2xl font-bold text-emerald-400">{stats.approved}</p>
        </div>
        <div className="rounded-2xl border border-white/8 bg-[#10161d] p-4">
          <p className="text-[11px] font-medium text-slate-400">
            {isBangla ? "লুকানো" : "Hidden"}
          </p>
          <p className="mt-1.5 text-2xl font-bold text-slate-300">{stats.hidden}</p>
        </div>
      </div>

      {/* Filter Pills & Search */}
      <div className="flex flex-col gap-3 rounded-2xl border border-white/8 bg-[#10161d] p-4 sm:flex-row sm:items-center sm:justify-between">
        <div className="flex flex-wrap items-center gap-2">
          {[
            { key: "all", en: `All (${stats.total})`, bn: `সব (${stats.total})` },
            {
              key: "approved",
              en: `Visible (${stats.approved})`,
              bn: `দৃশ্যমান (${stats.approved})`,
            },
            {
              key: "hidden",
              en: `Hidden (${stats.hidden})`,
              bn: `লুকানো (${stats.hidden})`,
            },
            { key: "5star", en: "5 Star", bn: "৫ স্টার" },
          ].map((tab) => (
            <button
              key={tab.key}
              type="button"
              onClick={() => setStatusFilter(tab.key)}
              className={`cursor-pointer rounded-xl px-3 py-1.5 text-xs font-semibold transition ${
                statusFilter === tab.key
                  ? "bg-emerald-500 text-slate-950"
                  : "border border-white/8 bg-white/[0.03] text-slate-300 hover:bg-white/[0.08]"
              }`}
            >
              {isBangla ? tab.bn : tab.en}
            </button>
          ))}
        </div>

        <div className="relative w-full sm:w-64">
          <Search
            size={14}
            className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-slate-500"
          />
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder={
              isBangla ? "নাম, পণ্য বা রিভিউ খুঁজুন..." : "Search name, product, comment..."
            }
            className={`${DARK_INPUT_CLASS} pl-9`}
          />
        </div>
      </div>

      {/* Reviews List */}
      {filteredReviews.length === 0 ? (
        <div className="flex flex-col items-center justify-center rounded-2xl border border-white/8 bg-[#10161d] px-6 py-16 text-center">
          <span className="flex h-12 w-12 items-center justify-center rounded-2xl bg-white/5 text-slate-400">
            <MessageSquareQuote size={22} />
          </span>
          <p className="mt-3 text-sm font-semibold text-white">
            {isBangla ? "কোনো কাস্টমার রিভিউ পাওয়া যায়নি" : "No customer reviews yet"}
          </p>
          <p className="mt-1 text-xs text-slate-400">
            {isBangla
              ? "গ্রাহকরা মেইন সাইট থেকে রিভিউ দিলে তা এখানে দেখা যাবে।"
              : "Reviews submitted from the storefront will appear here automatically."}
          </p>
        </div>
      ) : (
        <div className="grid gap-4 md:grid-cols-2">
          {filteredReviews.map((review) => {
            const isHidden = review.status === "hidden";
            const ratingValue = Math.min(5, Math.max(1, Number(review.rating) || 5));
            const isBusy = updatingId === review._id;

            return (
              <div
                key={review._id}
                className={`flex flex-col justify-between rounded-2xl border p-5 transition ${
                  isHidden
                    ? "border-white/6 bg-[#0d1218]/80 opacity-75"
                    : "border-white/10 bg-[#10161d]"
                }`}
              >
                <div>
                  {/* Top Row: Customer + Status + Stars */}
                  <div className="flex items-start justify-between gap-3">
                    <div className="min-w-0">
                      <div className="flex flex-wrap items-center gap-2">
                        <h3 className="truncate text-sm font-bold text-white">
                          {review.name}
                        </h3>
                        <span
                          className={`inline-flex items-center gap-1 rounded-full border px-2 py-0.5 text-[10px] font-semibold ${
                            isHidden
                              ? "border-slate-500/30 bg-white/5 text-slate-400"
                              : "border-emerald-500/35 bg-emerald-500/15 text-emerald-300"
                          }`}
                        >
                          <BadgeCheck size={10} />
                          {isHidden
                            ? isBangla
                              ? "লুকানো"
                              : "Hidden"
                            : isBangla
                            ? "সাইটে লাইভ"
                            : "Live on Site"}
                        </span>
                      </div>

                      <div className="mt-1 flex flex-wrap items-center gap-3 text-[11px] text-slate-400">
                        <span className="inline-flex items-center gap-1">
                          <MapPin size={11} />
                          {reviewField(review, "location") || "Bangladesh"}
                        </span>
                        <span className="inline-flex items-center gap-1">
                          <Clock size={11} />
                          {formatDate(review.createdAt)}
                        </span>
                      </div>
                    </div>

                    <div className="flex shrink-0 items-center gap-0.5 text-amber-400">
                      {Array.from({ length: 5 }, (_, i) => (
                        <Star
                          key={i}
                          size={13}
                          fill={i < ratingValue ? "currentColor" : "none"}
                          className={i < ratingValue ? "text-amber-400" : "text-slate-600"}
                        />
                      ))}
                    </div>
                  </div>

                  {/* Product Tag */}
                  {reviewField(review, "productName") && (
                    <div className="mt-3">
                      <span className="inline-flex items-center gap-1.5 rounded-full border border-emerald-500/25 bg-emerald-500/10 px-2.5 py-0.5 text-[11px] font-medium text-emerald-300">
                        <Leaf size={10} />
                        {reviewField(review, "productName")}
                      </span>
                    </div>
                  )}

                  {/* Comment Body */}
                  <div className="mt-3 rounded-xl border border-white/6 bg-[#0b1015] p-3.5">
                    {reviewField(review, "title") && (
                      <p className="mb-1 text-xs font-bold text-white">
                        {reviewField(review, "title")}
                      </p>
                    )}
                    <p className="text-xs leading-relaxed text-slate-200">
                      &ldquo;{reviewField(review, "comment")}&rdquo;
                    </p>
                  </div>
                </div>

                {/* Action Bar */}
                <div className="mt-4 flex items-center justify-end gap-2 border-t border-white/6 pt-3">
                  <button
                    type="button"
                    disabled={isBusy}
                    onClick={() => handleToggleVisibility(review)}
                    className={`inline-flex cursor-pointer items-center gap-1.5 rounded-xl border px-3 py-1.5 text-[11px] font-semibold transition disabled:opacity-50 ${
                      isHidden
                        ? "border-emerald-500/35 bg-emerald-500/15 text-emerald-300 hover:bg-emerald-500/25"
                        : "border-white/10 bg-white/5 text-slate-300 hover:bg-white/10"
                    }`}
                  >
                    {isHidden ? <Eye size={13} /> : <EyeOff size={13} />}
                    <span>
                      {isHidden
                        ? isBangla
                          ? "সাইটে দেখান"
                          : "Show on Site"
                        : isBangla
                        ? "সাইট থেকে লুকান"
                        : "Hide from Site"}
                    </span>
                  </button>

                  <button
                    type="button"
                    disabled={isBusy}
                    onClick={() => handleDelete(review._id)}
                    className="inline-flex cursor-pointer items-center gap-1.5 rounded-xl border border-rose-500/30 bg-rose-500/10 px-3 py-1.5 text-[11px] font-semibold text-rose-300 transition hover:bg-rose-500/20 disabled:opacity-50"
                  >
                    <Trash2 size={13} />
                    <span>{isBangla ? "মুছুন" : "Delete"}</span>
                  </button>
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}

export default function AdminReviewsPage() {
  return (
    <AdminDashboardLayout activeSection="reviews">
      <ReviewsContent />
    </AdminDashboardLayout>
  );
}
