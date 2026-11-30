"use client";

import AdminDashboardLayout, {
    DARK_INPUT_CLASS,
    useAdminDashboard,
} from "@/components/admin/AdminDashboardLayout";
import axios from "axios";
import { Check, ChevronDown, Search, Shield, Trash2, UserRound } from "lucide-react";
import Image from "next/image";
import { useEffect, useMemo, useState } from "react";
import toast from "react-hot-toast";

const ROLE_OPTIONS = [
    { value: "user", en: "User", bn: "ইউজার", icon: UserRound },
    { value: "admin", en: "Admin", bn: "অ্যাডমিন", icon: Shield },
];

function AdminCustomersContent() {
    const { user, token, isBangla, users, setUsers } = useAdminDashboard();
    const [userSearch, setUserSearch] = useState("");
    const [openRoleUserId, setOpenRoleUserId] = useState("");

    useEffect(() => {
        if (!openRoleUserId) return undefined;
        const handleOutside = (e) => {
            if (!e.target.closest("[data-role-dropdown]")) {
                setOpenRoleUserId("");
            }
        };
        const handleEsc = (e) => {
            if (e.key === "Escape") setOpenRoleUserId("");
        };
        document.addEventListener("mousedown", handleOutside);
        document.addEventListener("keydown", handleEsc);
        return () => {
            document.removeEventListener("mousedown", handleOutside);
            document.removeEventListener("keydown", handleEsc);
        };
    }, [openRoleUserId]);

    const filteredUsers = useMemo(() => {
        if (!userSearch.trim()) return users;
        const q = userSearch.trim().toLowerCase();
        return users.filter(
            (u) =>
                (u.username || "").toLowerCase().includes(q) ||
                (u.email || "").toLowerCase().includes(q) ||
                (u.phone || "").toLowerCase().includes(q)
        );
    }, [users, userSearch]);

    const handleRoleChange = async (targetUserId, newRole) => {
        setOpenRoleUserId("");
        try {
            const { data } = await axios.put(
                `/api/users/${targetUserId}`,
                { role: newRole },
                { headers: { Authorization: `Bearer ${token}` } }
            );
            setUsers((prev) =>
                prev.map((u) => (u._id === targetUserId ? data : u))
            );
            toast.success(
                isBangla
                    ? `ইউজারের রোল ${newRole} করা হয়েছে`
                    : `Role updated to ${newRole}`
            );
        } catch (err) {
            toast.error(err?.response?.data?.error || "Failed to update role");
        }
    };

    const handleDeleteUser = async (targetUserId) => {
        if (targetUserId === user?._id) {
            toast.error("You cannot delete your own admin account.");
            return;
        }
        try {
            await axios.delete(`/api/users/${targetUserId}`, {
                headers: { Authorization: `Bearer ${token}` },
            });
            setUsers((prev) => prev.filter((u) => u._id !== targetUserId));
            toast.success(isBangla ? "ইউজার ডিলিট হয়েছে" : "User deleted");
        } catch (err) {
            toast.error(err?.response?.data?.error || "Failed to delete user");
        }
    };

    return (
        <div className="space-y-5">
            {/* ============ Search & Total Users Bar ============ */}
            <div className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-white/8 bg-[#10171e] p-4">
                <div className="relative flex w-full items-center sm:w-80">
                    <Search
                        size={15}
                        className="pointer-events-none absolute left-3.5 text-slate-500"
                    />
                    <input
                        type="text"
                        value={userSearch}
                        onChange={(e) => setUserSearch(e.target.value)}
                        placeholder={
                            isBangla
                                ? "নাম, ইমেইল বা ফোন দিয়ে খুঁজুন..."
                                : "Search users by name, email, phone..."
                        }
                        className={`${DARK_INPUT_CLASS} pl-9`}
                    />
                </div>
                <span className="shrink-0 text-xs font-semibold text-slate-400">
                    {isBangla ? "মোট:" : "Total:"} {filteredUsers.length}
                </span>
            </div>

            {/* ============ Customers Grid ============ */}
            <div className="grid grid-cols-1 gap-3.5 md:grid-cols-2 xl:grid-cols-3">
                {filteredUsers.map((u) => {
                    const currentRole = u.role || "user";
                    const isDropdownOpen = openRoleUserId === u._id;

                    return (
                        <div
                            key={u._id}
                            className={`relative flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-white/8 bg-[#10171e] p-4 transition sm:flex-nowrap ${
                                isDropdownOpen ? "z-30 border-emerald-500/35" : "z-0"
                            }`}
                        >
                            <div className="flex min-w-0 flex-1 items-center gap-3 overflow-hidden">
                                {u.image ? (
                                    <Image
                                        src={u.image}
                                        alt={u.username}
                                        width={46}
                                        height={46}
                                        className="h-11 w-11 shrink-0 rounded-full border border-white/10 object-cover"
                                    />
                                ) : (
                                    <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full bg-emerald-500/15 text-emerald-400">
                                        <UserRound size={20} />
                                    </div>
                                )}
                                <div className="min-w-0 overflow-hidden">
                                    <p className="truncate text-sm font-bold text-white">
                                        {u.username}
                                    </p>
                                    <p className="truncate text-xs text-slate-400">
                                        {u.email}
                                    </p>
                                    <p className="truncate text-[11px] text-slate-500">
                                        {u.phone || "No phone"} •{" "}
                                        {u.address || "No address"}
                                    </p>
                                </div>
                            </div>

                            <div className="flex shrink-0 items-center gap-2">
                                {/* ============ Custom Responsive Role Dropdown ============ */}
                                <div className="relative" data-role-dropdown>
                                    <button
                                        type="button"
                                        onClick={() =>
                                            setOpenRoleUserId((prev) =>
                                                prev === u._id ? "" : u._id
                                            )
                                        }
                                        aria-haspopup="listbox"
                                        aria-expanded={isDropdownOpen}
                                        className={`inline-flex cursor-pointer items-center gap-1.5 rounded-xl border px-2.5 py-1.5 text-xs font-bold capitalize transition ${
                                            currentRole === "admin"
                                                ? "border-amber-500/35 bg-amber-500/10 text-amber-300"
                                                : "border-white/10 bg-[#0b1015] text-emerald-400 hover:border-emerald-500/40"
                                        }`}
                                    >
                                        <span>
                                            {isBangla
                                                ? currentRole === "admin"
                                                    ? "অ্যাডমিন"
                                                    : "ইউজার"
                                                : currentRole}
                                        </span>
                                        <ChevronDown
                                            size={13}
                                            className={`transition-transform duration-200 ${
                                                isDropdownOpen ? "rotate-180" : ""
                                            }`}
                                        />
                                    </button>

                                    {isDropdownOpen && (
                                        <div
                                            role="listbox"
                                            className="absolute right-0 top-full z-50 mt-1.5 w-36 max-w-[calc(100vw-2rem)] rounded-xl border border-white/12 bg-[#0d141b] p-1 shadow-2xl"
                                        >
                                            {ROLE_OPTIONS.map((opt) => {
                                                const Icon = opt.icon;
                                                const active = currentRole === opt.value;
                                                return (
                                                    <button
                                                        key={opt.value}
                                                        type="button"
                                                        role="option"
                                                        aria-selected={active}
                                                        onClick={() => {
                                                            if (!active) {
                                                                handleRoleChange(
                                                                    u._id,
                                                                    opt.value
                                                                );
                                                            } else {
                                                                setOpenRoleUserId("");
                                                            }
                                                        }}
                                                        className={`flex w-full cursor-pointer items-center justify-between gap-2 rounded-lg px-2.5 py-2 text-left text-xs font-semibold transition ${
                                                            active
                                                                ? "bg-emerald-500/15 text-emerald-300"
                                                                : "text-slate-300 hover:bg-white/[0.06] hover:text-white"
                                                        }`}
                                                    >
                                                        <span className="inline-flex items-center gap-2">
                                                            <Icon size={13} />
                                                            <span>
                                                                {isBangla ? opt.bn : opt.en}
                                                            </span>
                                                        </span>
                                                        {active && <Check size={13} />}
                                                    </button>
                                                );
                                            })}
                                        </div>
                                    )}
                                </div>

                                {u._id !== user?._id && (
                                    <button
                                        type="button"
                                        onClick={() => handleDeleteUser(u._id)}
                                        className="cursor-pointer rounded-xl border border-rose-500/20 bg-rose-500/10 p-2 text-rose-400 transition hover:bg-rose-500 hover:text-white"
                                        title="Delete User"
                                    >
                                        <Trash2 size={14} />
                                    </button>
                                )}
                            </div>
                        </div>
                    );
                })}
            </div>
        </div>
    );
}

export default function AdminCustomersPage() {
    return (
        <AdminDashboardLayout activeSection="users">
            <AdminCustomersContent />
        </AdminDashboardLayout>
    );
}
