"use client";

import AdminDashboardLayout, {
  DARK_INPUT_CLASS,
  useAdminDashboard,
} from "@/components/admin/AdminDashboardLayout";
import axios from "axios";
import {
  CheckCircle2,
  Clock,
  Inbox,
  Mail,
  MailOpen,
  MessageCircle,
  Phone,
  RefreshCw,
  Reply,
  Search,
  Trash2,
} from "lucide-react";
import { useMemo, useState } from "react";
import toast from "react-hot-toast";

const STATUS_META = {
  unread: {
    en: "Unread",
    bn: "অপঠিত",
    badge: "border-emerald-500/35 bg-emerald-500/15 text-emerald-300",
  },
  read: {
    en: "Read",
    bn: "পঠিত",
    badge: "border-slate-500/30 bg-white/5 text-slate-300",
  },
  replied: {
    en: "Replied",
    bn: "রিপ্লাই করা হয়েছে",
    badge: "border-sky-500/35 bg-sky-500/15 text-sky-300",
  },
};

function MessagesContent() {
  const { token, isBangla, messages, setMessages, fetchAdminData, loading } =
    useAdminDashboard();

  const [statusFilter, setStatusFilter] = useState("all");
  const [searchQuery, setSearchQuery] = useState("");
  const [updatingId, setUpdatingId] = useState("");

  const counts = useMemo(() => {
    const c = { all: messages.length, unread: 0, read: 0, replied: 0 };
    for (const m of messages) {
      if (c[m.status] !== undefined) c[m.status] += 1;
    }
    return c;
  }, [messages]);

  const filteredMessages = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return messages.filter((m) => {
      if (statusFilter !== "all" && m.status !== statusFilter) return false;
      if (!q) return true;
      return (
        m.name?.toLowerCase().includes(q) ||
        m.email?.toLowerCase().includes(q) ||
        m.phone?.toLowerCase().includes(q) ||
        m.subject?.toLowerCase().includes(q) ||
        m.message?.toLowerCase().includes(q)
      );
    });
  }, [messages, statusFilter, searchQuery]);

  const handleStatusUpdate = async (id, status) => {
    setUpdatingId(id);
    try {
      const { data } = await axios.patch(
        `/api/messages/${id}`,
        { status },
        { headers: { Authorization: `Bearer ${token}` } }
      );
      setMessages((prev) => prev.map((m) => (m._id === id ? data : m)));
      toast.success(
        isBangla ? "স্ট্যাটাস আপডেট হয়েছে" : "Message status updated"
      );
    } catch (err) {
      toast.error(err?.response?.data?.error || "Failed to update status");
    } finally {
      setUpdatingId("");
    }
  };

  const handleDelete = async (id) => {
    if (
      !window.confirm(
        isBangla
          ? "আপনি কি নিশ্চিতভাবে এই মেসেজটি মুছে ফেলতে চান?"
          : "Are you sure you want to delete this message?"
      )
    ) {
      return;
    }
    setUpdatingId(id);
    try {
      await axios.delete(`/api/messages/${id}`, {
        headers: { Authorization: `Bearer ${token}` },
      });
      setMessages((prev) => prev.filter((m) => m._id !== id));
      toast.success(isBangla ? "মেসেজ মুছে ফেলা হয়েছে" : "Message deleted");
    } catch (err) {
      toast.error(err?.response?.data?.error || "Failed to delete message");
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

  const formatWhatsAppNumber = (raw) => {
    const digits = String(raw || "").replace(/[^\d]/g, "");
    if (!digits) return "";
    if (digits.startsWith("880")) return digits;
    if (digits.startsWith("0")) return `88${digits}`;
    return digits;
  };

  return (
    <div className="space-y-6">
      {/* ============ Header & Summary Strip ============ */}
      <div className="flex flex-wrap items-center justify-between gap-4 rounded-2xl border border-white/8 bg-[#10171f] p-5">
        <div>
          <h1 className="text-lg font-bold text-white sm:text-xl">
            {isBangla ? "কাস্টমার মেসেজ ইনবক্স" : "Customer Messages Inbox"}
          </h1>
          <p className="mt-1 text-xs text-slate-400">
            {isBangla
              ? "কন্টাক্ট পেজ থেকে আসা সব গ্রাহকের প্রশ্ন ও বার্তা এখান থেকে পরিচালনা করুন।"
              : "Review, reply to, and manage inquiries submitted from your Contact Us page."}
          </p>
        </div>

        <button
          type="button"
          onClick={fetchAdminData}
          disabled={loading}
          className="inline-flex cursor-pointer items-center gap-2 rounded-xl border border-white/10 bg-white/[0.04] px-3.5 py-2 text-xs font-semibold text-slate-200 transition hover:border-emerald-500/40 hover:bg-emerald-500/10 hover:text-emerald-300"
        >
          <RefreshCw size={14} className={loading ? "animate-spin" : ""} />
          <span>{isBangla ? "রিফ্রেশ" : "Refresh"}</span>
        </button>
      </div>

      {/* ============ Filter Pills & Search ============ */}
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div className="flex flex-wrap items-center gap-2">
          {[
            { key: "all", en: "All", bn: "সব" },
            { key: "unread", en: "Unread", bn: "অপঠিত" },
            { key: "read", en: "Read", bn: "পঠিত" },
            { key: "replied", en: "Replied", bn: "রিপ্লাই হয়েছে" },
          ].map((tab) => {
            const active = statusFilter === tab.key;
            return (
              <button
                key={tab.key}
                type="button"
                onClick={() => setStatusFilter(tab.key)}
                className={`inline-flex cursor-pointer items-center gap-1.5 rounded-xl border px-3.5 py-2 text-xs font-semibold transition ${
                  active
                    ? "border-emerald-500/50 bg-emerald-500/15 text-emerald-300"
                    : "border-white/8 bg-[#10171f] text-slate-400 hover:border-white/20 hover:text-slate-200"
                }`}
              >
                <span>{isBangla ? tab.bn : tab.en}</span>
                <span className="rounded-full bg-white/10 px-1.5 py-0.5 text-[10px]">
                  {counts[tab.key]}
                </span>
              </button>
            );
          })}
        </div>

        <div className="relative w-full sm:w-72">
          <Search
            size={14}
            className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-500"
          />
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder={
              isBangla ? "নাম, ফোন বা মেসেজ খুঁজুন..." : "Search messages..."
            }
            className={`${DARK_INPUT_CLASS} pl-9`}
          />
        </div>
      </div>

      {/* ============ Messages List ============ */}
      {filteredMessages.length === 0 ? (
        <div className="flex flex-col items-center justify-center rounded-2xl border border-white/8 bg-[#10171f] py-16 text-center">
          <span className="flex h-12 w-12 items-center justify-center rounded-2xl bg-white/5 text-slate-400">
            <Inbox size={22} />
          </span>
          <p className="mt-3 text-sm font-semibold text-slate-200">
            {isBangla ? "কোনো মেসেজ পাওয়া যায়নি" : "No messages found"}
          </p>
          <p className="mt-1 text-xs text-slate-500">
            {isBangla
              ? "নতুন কোনো গ্রাহক বার্তা পাঠালে তা এখানে দেখাবে।"
              : "Customer inquiries submitted from the Contact page will appear here."}
          </p>
        </div>
      ) : (
        <div className="space-y-3.5">
          {filteredMessages.map((msg) => {
            const meta = STATUS_META[msg.status] || STATUS_META.unread;
            const waNum = formatWhatsAppNumber(msg.phone);
            const gmailReplyUrl = msg.email
              ? `https://mail.google.com/mail/?view=cm&fs=1&to=${encodeURIComponent(
                  msg.email
                )}&su=${encodeURIComponent(
                  `Re: ${msg.subject || "Your Pure Hill Glow Inquiry"}`
                )}`
              : "";

            return (
              <div
                key={msg._id}
                className={`rounded-2xl border p-5 transition ${
                  msg.status === "unread"
                    ? "border-emerald-500/30 bg-[#121c22]"
                    : "border-white/8 bg-[#10171f]"
                }`}
              >
                <div className="flex flex-wrap items-start justify-between gap-3">
                  <div>
                    <div className="flex flex-wrap items-center gap-2">
                      <h3 className="text-sm font-bold text-white">
                        {msg.name}
                      </h3>
                      <span
                        className={`rounded-full border px-2.5 py-0.5 text-[10px] font-bold uppercase tracking-wider ${meta.badge}`}
                      >
                        {isBangla ? meta.bn : meta.en}
                      </span>
                    </div>

                    <div className="mt-1.5 flex flex-wrap items-center gap-x-4 gap-y-1 text-xs text-slate-400">
                      {msg.phone && (
                        <a
                          href={`tel:${msg.phone}`}
                          className="inline-flex items-center gap-1 hover:text-emerald-300"
                        >
                          <Phone size={12} />
                          <span>{msg.phone}</span>
                        </a>
                      )}
                      {msg.email && (
                        <a
                          href={gmailReplyUrl}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="inline-flex items-center gap-1 hover:text-emerald-300"
                        >
                          <Mail size={12} />
                          <span>{msg.email}</span>
                        </a>
                      )}
                      <span className="inline-flex items-center gap-1 text-slate-500">
                        <Clock size={12} />
                        <span>{formatDate(msg.createdAt)}</span>
                      </span>
                    </div>
                  </div>

                  {/* ============ Status & Delete Actions ============ */}
                  <div className="flex flex-wrap items-center gap-1.5">
                    {msg.status !== "read" && (
                      <button
                        type="button"
                        disabled={updatingId === msg._id}
                        onClick={() => handleStatusUpdate(msg._id, "read")}
                        className="inline-flex cursor-pointer items-center gap-1 rounded-lg border border-white/10 bg-white/[0.04] px-2.5 py-1.5 text-[11px] font-semibold text-slate-300 transition hover:border-white/25 hover:text-white"
                      >
                        <MailOpen size={12} />
                        <span>{isBangla ? "পঠিত" : "Mark Read"}</span>
                      </button>
                    )}

                    {msg.status !== "replied" && (
                      <button
                        type="button"
                        disabled={updatingId === msg._id}
                        onClick={() => handleStatusUpdate(msg._id, "replied")}
                        className="inline-flex cursor-pointer items-center gap-1 rounded-lg border border-sky-500/30 bg-sky-500/10 px-2.5 py-1.5 text-[11px] font-semibold text-sky-300 transition hover:bg-sky-500/20"
                      >
                        <CheckCircle2 size={12} />
                        <span>{isBangla ? "রিপ্লাই হয়েছে" : "Mark Replied"}</span>
                      </button>
                    )}

                    <button
                      type="button"
                      disabled={updatingId === msg._id}
                      onClick={() => handleDelete(msg._id)}
                      title={isBangla ? "মুছে ফেলুন" : "Delete message"}
                      className="inline-flex cursor-pointer items-center rounded-lg border border-rose-500/25 bg-rose-500/10 p-1.5 text-rose-400 transition hover:bg-rose-500/20"
                    >
                      <Trash2 size={13} />
                    </button>
                  </div>
                </div>

                {msg.subject && (
                  <p className="mt-3 text-xs font-semibold text-emerald-300">
                    {isBangla ? "বিষয়: " : "Subject: "}
                    <span className="text-slate-200">{msg.subject}</span>
                  </p>
                )}

                <p className="mt-2 whitespace-pre-wrap rounded-xl border border-white/6 bg-[#0b1015] p-3.5 text-xs leading-relaxed text-slate-200 sm:text-sm">
                  {msg.message}
                </p>

                {/* ============ Quick Reply Links ============ */}
                {(gmailReplyUrl || waNum) && (
                  <div className="mt-3 flex flex-wrap items-center gap-2">
                    {gmailReplyUrl && (
                      <a
                        href={gmailReplyUrl}
                        target="_blank"
                        rel="noopener noreferrer"
                        onClick={() => {
                          if (msg.status === "unread") {
                            handleStatusUpdate(msg._id, "replied");
                          }
                        }}
                        className="inline-flex items-center gap-1.5 rounded-lg border border-emerald-500/30 bg-emerald-500/10 px-3 py-1.5 text-[11px] font-semibold text-emerald-300 transition hover:bg-emerald-500/20"
                      >
                        <Reply size={12} />
                        <span>{isBangla ? "Gmail-এ রিপ্লাই" : "Reply via Gmail"}</span>
                      </a>
                    )}

                    {waNum && (
                      <a
                        href={`https://wa.me/${waNum}`}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="inline-flex items-center gap-1.5 rounded-lg border border-white/10 bg-white/[0.04] px-3 py-1.5 text-[11px] font-semibold text-slate-200 transition hover:border-emerald-500/40 hover:text-emerald-300"
                      >
                        <MessageCircle size={12} />
                        <span>
                          {isBangla ? "WhatsApp-এ রিপ্লাই" : "Reply on WhatsApp"}
                        </span>
                      </a>
                    )}
                  </div>
                )}
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}

export default function AdminMessagesPage() {
  return (
    <AdminDashboardLayout activeSection="messages">
      <MessagesContent />
    </AdminDashboardLayout>
  );
}
