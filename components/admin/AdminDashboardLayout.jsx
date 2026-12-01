"use client";

import { login, logout } from "@/redux/features/auth/authSlice";
import { setLanguage } from "@/redux/features/language/languageSlice";
import axios from "axios";
import {
  ArrowUpRight,
  BarChart3,
  Bell,
  Box,
  Calendar,
  CheckCircle2,
  Clock,
  ExternalLink,
  FolderTree,
  Image as ImageIcon,
  Leaf,
  LogOut,
  Mail,
  Menu,
  Package,
  RefreshCw,
  Settings,
  ShieldCheck,
  Star,
  Truck,
  UserRound,
  Users,
  X,
  XCircle,
} from "lucide-react";
import Image from "next/image";
import Link from "next/link";
import { useRouter } from "next/router";
import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useRef,
  useState,
} from "react";
import toast from "react-hot-toast";
import { useDispatch, useSelector } from "react-redux";

/* ============ Shared Helpers & Constants ============ */
export const localized = (value, language) => {
  if (typeof value === "string") return value;
  return language === "bn" ? value?.bn || value?.en : value?.en || value?.bn;
};

export const ORDER_STATUS_OPTIONS = [
  {
    value: "pending",
    en: "Pending",
    bn: "পেন্ডিং",
    icon: Clock,
    activeClass: "bg-amber-500 text-slate-950 border-amber-400 shadow-lg shadow-amber-500/20",
    badgeClass: "bg-amber-500/15 text-amber-400 border-amber-500/30",
  },
  {
    value: "processing",
    en: "Processing",
    bn: "প্রসেসিং",
    icon: Truck,
    activeClass: "bg-sky-500 text-slate-950 border-sky-400 shadow-lg shadow-sky-500/20",
    badgeClass: "bg-sky-500/15 text-sky-400 border-sky-500/30",
  },
  {
    value: "delivered",
    en: "Delivered",
    bn: "ডেলিভারড",
    icon: CheckCircle2,
    activeClass: "bg-emerald-500 text-slate-950 border-emerald-400 shadow-lg shadow-emerald-500/20",
    badgeClass: "bg-emerald-500/15 text-emerald-400 border-emerald-500/30",
  },
  {
    value: "cancelled",
    en: "Cancelled",
    bn: "বাতিল",
    icon: XCircle,
    activeClass: "bg-rose-500 text-white border-rose-400 shadow-lg shadow-rose-500/20",
    badgeClass: "bg-rose-500/15 text-rose-400 border-rose-500/30",
  },
];

export const PAYMENT_STATUS_OPTIONS = [
  { value: "pending", en: "Pending", bn: "পেন্ডিং" },
  { value: "paid", en: "Paid", bn: "পেইড" },
  { value: "unpaid", en: "Unpaid", bn: "আনপেইড" },
  { value: "failed", en: "Failed", bn: "ব্যর্থ" },
];

export const DARK_INPUT_CLASS =
  "w-full rounded-xl border border-white/10 bg-[#0b1015] px-3.5 py-2.5 text-xs text-slate-100 placeholder:text-slate-500 outline-none transition focus:border-emerald-500/60 focus:ring-2 focus:ring-emerald-500/15";

let cachedWatermarkLogoPromise = null;
const loadWatermarkLogo = () => {
  if (typeof window === "undefined") return Promise.resolve(null);
  if (!cachedWatermarkLogoPromise) {
    cachedWatermarkLogoPromise = new Promise((resolve) => {
      const logo = new window.Image();
      logo.crossOrigin = "anonymous";
      logo.onload = () => resolve(logo);
      logo.onerror = () => {
        cachedWatermarkLogoPromise = null;
        resolve(null);
      };
      logo.src = "/assets/phg-watermark-source.png";
    });
  }
  return cachedWatermarkLogoPromise;
};

export const compressImageFile = (
  file,
  maxSize = 600,
  quality = 0.85,
  options = {}
) =>
  new Promise((resolve, reject) => {
    if (!file || !file.type.startsWith("image/")) {
      reject(new Error("Invalid image file"));
      return;
    }
    const reader = new FileReader();
    reader.onload = (e) => {
      const img = new window.Image();
      img.onload = async () => {
        const canvas = document.createElement("canvas");
        let { width, height } = img;
        if (width > height && width > maxSize) {
          height = Math.round((height * maxSize) / width);
          width = maxSize;
        } else if (height >= width && height > maxSize) {
          width = Math.round((width * maxSize) / height);
          height = maxSize;
        }
        canvas.width = width;
        canvas.height = height;
        const ctx = canvas.getContext("2d");
        ctx.imageSmoothingEnabled = true;
        ctx.imageSmoothingQuality = "high";
        ctx.drawImage(img, 0, 0, width, height);

        if (options?.watermark) {
          const logo = await loadWatermarkLogo();
          if (logo) {
            const minDim = Math.min(width, height);
            const badgeSize = Math.round(minDim * 0.135);
            const margin = Math.round(minDim * 0.032);
            const x = width - badgeSize - margin;
            const y = height - badgeSize - margin;
            const cx = x + badgeSize / 2;
            const cy = y + badgeSize / 2;
            const r = badgeSize / 2;

            // Soft drop shadow
            ctx.save();
            ctx.beginPath();
            ctx.arc(cx + 2, cy + 3, r, 0, Math.PI * 2);
            ctx.fillStyle = "rgba(0, 0, 0, 0.18)";
            ctx.fill();
            ctx.restore();

            // Warm cream circular background
            ctx.save();
            ctx.beginPath();
            ctx.arc(cx, cy, r, 0, Math.PI * 2);
            ctx.fillStyle = "rgba(250, 246, 238, 0.96)";
            ctx.fill();

            // Circular clip & draw center-82% cropped Pure Hill Glow logo
            ctx.clip();
            const lw = logo.naturalWidth || logo.width;
            const lh = logo.naturalHeight || logo.height;
            const cropW = lw * 0.82;
            const cropH = lh * 0.82;
            const cropX = (lw - cropW) / 2;
            const cropY = (lh - cropH) / 2;
            ctx.drawImage(logo, cropX, cropY, cropW, cropH, x, y, badgeSize, badgeSize);
            ctx.restore();

            // Gold circular border
            ctx.save();
            ctx.beginPath();
            ctx.arc(cx, cy, r, 0, Math.PI * 2);
            ctx.lineWidth = Math.max(1.5, badgeSize * 0.022);
            ctx.strokeStyle = "rgba(184, 145, 72, 0.78)";
            ctx.stroke();
            ctx.restore();
          }
        }

        resolve(canvas.toDataURL("image/jpeg", quality));
      };
      img.onerror = reject;
      img.src = e.target.result;
    };
    reader.onerror = reject;
    reader.readAsDataURL(file);
  });

export const parseListField = (value) => {
  if (Array.isArray(value)) return value.map((item) => String(item).trim()).filter(Boolean);
  if (typeof value !== "string") return [];
  const separator = /\r?\n/.test(value) ? /\r?\n/ : /,/;
  return value
    .split(separator)
    .map((item) => item.trim())
    .filter(Boolean);
};

export const formatListField = (arr) => (Array.isArray(arr) ? arr.filter(Boolean).join("\n") : "");

export const SECTION_ROUTES = {
  overview: "/adminDashboard",
  orders: "/adminDashboard/orders",
  products: "/adminDashboard/products",
  categories: "/adminDashboard/categories",
  heros: "/adminDashboard/heros",
  users: "/adminDashboard/customers",
  messages: "/adminDashboard/messages",
  reviews: "/adminDashboard/reviews",
  profile: "/adminDashboard/profile",
};

/* ============ In-Memory Cache for Instant Route Switching ============ */
const adminStoreCache = {
  hydrated: false,
  orders: [],
  products: [],
  categories: [],
  subcategories: [],
  heroes: [],
  users: [],
  messages: [],
  reviews: [],
};

const SEEN_ORDERS_STORAGE_KEY = "phg_admin_seen_order_ids";
const SEEN_MESSAGES_STORAGE_KEY = "phg_admin_seen_message_ids";
const SEEN_REVIEWS_STORAGE_KEY = "phg_admin_seen_review_ids";
const AdminDashboardContext = createContext(null);

export const useAdminDashboard = () => {
  const context = useContext(AdminDashboardContext);
  if (!context) {
    throw new Error("useAdminDashboard must be used within AdminDashboardLayout");
  }
  return context;
};

export default function AdminDashboardLayout({ activeSection = "overview", children }) {
  const dispatch = useDispatch();
  const router = useRouter();
  const { userAndToken } = useSelector((state) => state.auth);
  const language = useSelector((state) => state.language?.language);
  const isBangla = language === "bn";

  const user = userAndToken?.user;
  const token = userAndToken?.token;
  const isAdmin = user?.role === "admin";

  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [loading, setLoading] = useState(false);
  const [updatingOrderId, setUpdatingOrderId] = useState("");

  /* ============ Order, Message & Review Notification State ============ */
  const [seenOrderIds, setSeenOrderIds] = useState(null);
  const [seenMessageIds, setSeenMessageIds] = useState(null);
  const [seenReviewIds, setSeenReviewIds] = useState(null);
  const [showNotifDropdown, setShowNotifDropdown] = useState(false);
  const [checkedSnapshot, setCheckedSnapshot] = useState([]);
  const knownOrderIdsRef = useRef(null);
  const knownMessageIdsRef = useRef(null);
  const knownReviewIdsRef = useRef(null);

  /* ============ Shared Data Stores (Initialized from Cache) ============ */
  const [orders, setOrdersState] = useState(adminStoreCache.orders);
  const [products, setProductsState] = useState(adminStoreCache.products);
  const [categories, setCategoriesState] = useState(adminStoreCache.categories);
  const [subcategories, setSubcategoriesState] = useState(adminStoreCache.subcategories);
  const [heroes, setHeroesState] = useState(adminStoreCache.heroes);
  const [users, setUsersState] = useState(adminStoreCache.users);
  const [messages, setMessagesState] = useState(adminStoreCache.messages);
  const [reviews, setReviewsState] = useState(adminStoreCache.reviews);

  /* ============ Cache-Synced Setters ============ */
  const setOrders = useCallback((updater) => {
    setOrdersState((prev) => {
      const next = typeof updater === "function" ? updater(prev) : updater;
      adminStoreCache.orders = next;
      return next;
    });
  }, []);

  const setProducts = useCallback((updater) => {
    setProductsState((prev) => {
      const next = typeof updater === "function" ? updater(prev) : updater;
      adminStoreCache.products = next;
      return next;
    });
  }, []);

  const setCategories = useCallback((updater) => {
    setCategoriesState((prev) => {
      const next = typeof updater === "function" ? updater(prev) : updater;
      adminStoreCache.categories = next;
      return next;
    });
  }, []);

  const setSubcategories = useCallback((updater) => {
    setSubcategoriesState((prev) => {
      const next = typeof updater === "function" ? updater(prev) : updater;
      adminStoreCache.subcategories = next;
      return next;
    });
  }, []);

  const setHeroes = useCallback((updater) => {
    setHeroesState((prev) => {
      const next = typeof updater === "function" ? updater(prev) : updater;
      adminStoreCache.heroes = next;
      return next;
    });
  }, []);

  const setUsers = useCallback((updater) => {
    setUsersState((prev) => {
      const next = typeof updater === "function" ? updater(prev) : updater;
      adminStoreCache.users = next;
      return next;
    });
  }, []);

  const setMessages = useCallback((updater) => {
    setMessagesState((prev) => {
      const next = typeof updater === "function" ? updater(prev) : updater;
      adminStoreCache.messages = next;
      return next;
    });
  }, []);

  const setReviews = useCallback((updater) => {
    setReviewsState((prev) => {
      const next = typeof updater === "function" ? updater(prev) : updater;
      adminStoreCache.reviews = next;
      return next;
    });
  }, []);

  /* ============ Load Seen Order & Message IDs from LocalStorage ============ */
  useEffect(() => {
    if (typeof window === "undefined") return;
    try {
      const rawOrders = localStorage.getItem(SEEN_ORDERS_STORAGE_KEY);
      const parsedOrders = rawOrders ? JSON.parse(rawOrders) : null;
      setSeenOrderIds(Array.isArray(parsedOrders) ? parsedOrders : []);
    } catch {
      setSeenOrderIds([]);
    }
    try {
      const rawMsgs = localStorage.getItem(SEEN_MESSAGES_STORAGE_KEY);
      const parsedMsgs = rawMsgs ? JSON.parse(rawMsgs) : null;
      setSeenMessageIds(Array.isArray(parsedMsgs) ? parsedMsgs : []);
    } catch {
      setSeenMessageIds([]);
    }
    try {
      const rawRevs = localStorage.getItem(SEEN_REVIEWS_STORAGE_KEY);
      const parsedRevs = rawRevs ? JSON.parse(rawRevs) : null;
      setSeenReviewIds(Array.isArray(parsedRevs) ? parsedRevs : []);
    } catch {
      setSeenReviewIds([]);
    }
  }, []);

  /* ============ Close Notification Dropdown on Outside Click ============ */
  useEffect(() => {
    if (!showNotifDropdown) return;
    const handleOutside = (e) => {
      if (!e.target.closest("[data-notif-dropdown]")) {
        setShowNotifDropdown(false);
        setCheckedSnapshot([]);
      }
    };
    document.addEventListener("mousedown", handleOutside);
    return () => document.removeEventListener("mousedown", handleOutside);
  }, [showNotifDropdown]);

  const persistSeenOrderIds = useCallback((ids) => {
    const uniqueIds = Array.from(new Set(ids));
    setSeenOrderIds(uniqueIds);
    if (typeof window !== "undefined") {
      try {
        localStorage.setItem(SEEN_ORDERS_STORAGE_KEY, JSON.stringify(uniqueIds));
      } catch {
        /* ignore storage errors */
      }
    }
  }, []);

  const persistSeenMessageIds = useCallback((ids) => {
    const uniqueIds = Array.from(new Set(ids));
    setSeenMessageIds(uniqueIds);
    if (typeof window !== "undefined") {
      try {
        localStorage.setItem(SEEN_MESSAGES_STORAGE_KEY, JSON.stringify(uniqueIds));
      } catch {
        /* ignore storage errors */
      }
    }
  }, []);

  const persistSeenReviewIds = useCallback((ids) => {
    const uniqueIds = Array.from(new Set(ids));
    setSeenReviewIds(uniqueIds);
    if (typeof window !== "undefined") {
      try {
        localStorage.setItem(SEEN_REVIEWS_STORAGE_KEY, JSON.stringify(uniqueIds));
      } catch {
        /* ignore storage errors */
      }
    }
  }, []);

  useEffect(() => {
    if (orders.length === 0 || seenOrderIds === null) return;
    if (typeof window !== "undefined" && localStorage.getItem(SEEN_ORDERS_STORAGE_KEY) === null) {
      persistSeenOrderIds(orders.filter((o) => o.orderStatus !== "pending").map((o) => o._id));
    }
  }, [orders, seenOrderIds, persistSeenOrderIds]);

  useEffect(() => {
    if (messages.length === 0 || seenMessageIds === null) return;
    if (typeof window !== "undefined" && localStorage.getItem(SEEN_MESSAGES_STORAGE_KEY) === null) {
      persistSeenMessageIds(messages.filter((m) => m.status !== "unread").map((m) => m._id));
    }
  }, [messages, seenMessageIds, persistSeenMessageIds]);

  const unreadOrders = useMemo(() => {
    if (!seenOrderIds) return [];
    const seenSet = new Set(seenOrderIds);
    return orders.filter((o) => !seenSet.has(o._id));
  }, [orders, seenOrderIds]);

  const unreadMessages = useMemo(() => {
    if (!seenMessageIds) return [];
    const seenSet = new Set(seenMessageIds);
    return messages.filter((m) => m.status === "unread" && !seenSet.has(m._id));
  }, [messages, seenMessageIds]);

  const unreadReviews = useMemo(() => {
    if (!seenReviewIds) return [];
    const seenSet = new Set(seenReviewIds);
    return reviews.filter((r) => !seenSet.has(r._id));
  }, [reviews, seenReviewIds]);

  const unreadNotifications = useMemo(() => {
    const combined = [
      ...unreadOrders.map((o) => ({ type: "order", ...o })),
      ...unreadMessages.map((m) => ({ type: "message", ...m })),
      ...unreadReviews.map((r) => ({ type: "review", ...r })),
    ];
    return combined.sort(
      (a, b) => new Date(b.createdAt || 0) - new Date(a.createdAt || 0)
    );
  }, [unreadOrders, unreadMessages, unreadReviews]);

  const handleToggleNotifications = () => {
    if (showNotifDropdown) {
      setShowNotifDropdown(false);
      setCheckedSnapshot([]);
      return;
    }
    setCheckedSnapshot(unreadNotifications);
    setShowNotifDropdown(true);
    if (unreadOrders.length > 0) {
      persistSeenOrderIds([...(seenOrderIds || []), ...orders.map((o) => o._id)]);
    }
    if (unreadMessages.length > 0) {
      persistSeenMessageIds([...(seenMessageIds || []), ...messages.map((m) => m._id)]);
    }
    if (unreadReviews.length > 0) {
      persistSeenReviewIds([...(seenReviewIds || []), ...reviews.map((r) => r._id)]);
    }
  };

  const handleClearNotifications = () => {
    persistSeenOrderIds([...(seenOrderIds || []), ...orders.map((o) => o._id)]);
    persistSeenMessageIds([...(seenMessageIds || []), ...messages.map((m) => m._id)]);
    persistSeenReviewIds([...(seenReviewIds || []), ...reviews.map((r) => r._id)]);
    setCheckedSnapshot([]);
    setShowNotifDropdown(false);
  };

  /* ============ Sync User Role from DB ============ */
  useEffect(() => {
    if (!user?._id || !token) return;
    let isMounted = true;
    axios
      .get(`/api/users/${user._id}`)
      .then(({ data }) => {
        if (isMounted && data?._id && data.role !== user.role) {
          dispatch(login({ user: data, token }));
        }
      })
      .catch(() => { });
    return () => {
      isMounted = false;
    };
  }, [user?._id, user?.role, token, dispatch]);

  /* ============ Fetch All Admin Data ============ */
  const fetchAdminData = useCallback(async () => {
    if (!token || !isAdmin) return;
    setLoading(true);
    try {
      const headers = { Authorization: `Bearer ${token}` };
      const [ordersRes, prodsRes, catsRes, subsRes, herosRes, usersRes, msgsRes, reviewsRes] =
        await Promise.allSettled([
          axios.get("/api/orders", { headers }),
          axios.get("/api/products"),
          axios.get("/api/categories"),
          axios.get("/api/subcategories"),
          axios.get("/api/heros"),
          axios.get("/api/users", { headers }),
          axios.get("/api/messages", { headers }),
          axios.get("/api/reviews?all=true", { headers }),
        ]);

      const extract = (res) =>
        res.status === "fulfilled" && Array.isArray(res.value.data) ? res.value.data : null;

      const fetchedOrders = extract(ordersRes) || [];
      knownOrderIdsRef.current = new Set(fetchedOrders.map((o) => o._id));
      setOrders(fetchedOrders);

      const prods = extract(prodsRes);
      if (prods) setProducts(prods);

      const cats = extract(catsRes);
      if (cats) setCategories(cats);

      const subs = extract(subsRes);
      if (subs) setSubcategories(subs);

      const heros = extract(herosRes);
      if (heros) setHeroes(heros);

      const usrs = extract(usersRes);
      if (usrs) setUsers(usrs);

      const msgs = extract(msgsRes);
      if (msgs) {
        knownMessageIdsRef.current = new Set(msgs.map((m) => m._id));
        setMessages(msgs);
      }

      const revs = extract(reviewsRes);
      if (revs) {
        knownReviewIdsRef.current = new Set(revs.map((r) => r._id));
        setReviews(revs);
      }

      adminStoreCache.hydrated = true;
    } finally {
      setLoading(false);
    }
  }, [token, isAdmin, setOrders, setProducts, setCategories, setSubcategories, setHeroes, setUsers, setMessages, setReviews]);

  useEffect(() => {
    if (!adminStoreCache.hydrated) {
      fetchAdminData();
    } else {
      knownOrderIdsRef.current = new Set(adminStoreCache.orders.map((o) => o._id));
      knownMessageIdsRef.current = new Set(adminStoreCache.messages.map((m) => m._id));
      knownReviewIdsRef.current = new Set(adminStoreCache.reviews.map((r) => r._id));
    }
  }, [fetchAdminData]);

  /* ============ Background Polling for New Orders, Messages & Reviews ============ */
  useEffect(() => {
    if (!token || !isAdmin) return;
    const interval = setInterval(async () => {
      try {
        const headers = { Authorization: `Bearer ${token}` };
        const [ordersRes, msgsRes, reviewsRes] = await Promise.allSettled([
          axios.get("/api/orders", { headers }),
          axios.get("/api/messages", { headers }),
          axios.get("/api/reviews?all=true", { headers }),
        ]);

        if (ordersRes.status === "fulfilled" && Array.isArray(ordersRes.value.data)) {
          const data = ordersRes.value.data;
          if (knownOrderIdsRef.current) {
            const newlyArrived = data.filter((o) => !knownOrderIdsRef.current.has(o._id));
            if (newlyArrived.length > 0) {
              toast.success(
                isBangla
                  ? `নতুন ${newlyArrived.length}টি অর্ডার এসেছে!`
                  : `${newlyArrived.length} new order${newlyArrived.length > 1 ? "s" : ""} received!`
              );
            }
          }
          knownOrderIdsRef.current = new Set(data.map((o) => o._id));
          setOrders(data);
        }

        if (msgsRes.status === "fulfilled" && Array.isArray(msgsRes.value.data)) {
          const msgData = msgsRes.value.data;
          if (knownMessageIdsRef.current) {
            const newlyArrivedMsgs = msgData.filter((m) => !knownMessageIdsRef.current.has(m._id));
            if (newlyArrivedMsgs.length > 0) {
              toast.success(
                isBangla
                  ? `নতুন ${newlyArrivedMsgs.length}টি কাস্টমার মেসেজ এসেছে!`
                  : `${newlyArrivedMsgs.length} new customer message${newlyArrivedMsgs.length > 1 ? "s" : ""} received!`
              );
            }
          }
          knownMessageIdsRef.current = new Set(msgData.map((m) => m._id));
          setMessages(msgData);
        }

        if (reviewsRes.status === "fulfilled" && Array.isArray(reviewsRes.value.data)) {
          const revData = reviewsRes.value.data;
          if (knownReviewIdsRef.current) {
            const newlyArrivedRevs = revData.filter((r) => !knownReviewIdsRef.current.has(r._id));
            if (newlyArrivedRevs.length > 0) {
              toast.success(
                isBangla
                  ? `নতুন ${newlyArrivedRevs.length}টি কাস্টমার রিভিউ এসেছে!`
                  : `${newlyArrivedRevs.length} new customer review${newlyArrivedRevs.length > 1 ? "s" : ""} received!`
              );
            }
          }
          knownReviewIdsRef.current = new Set(revData.map((r) => r._id));
          setReviews(revData);
        }
      } catch {
        /* ignore background polling failures */
      }
    }, 15000);
    return () => clearInterval(interval);
  }, [token, isAdmin, isBangla, setOrders, setMessages, setReviews]);

  /* ============ Order Helpers & Actions ============ */
  const formatPrice = useCallback(
    (price) => `৳${Number(price || 0).toLocaleString(isBangla ? "bn-BD" : "en-BD")}`,
    [isBangla]
  );

  const handleOrderStatusChange = useCallback(
    async (orderId, updates) => {
      setUpdatingOrderId(orderId);
      try {
        const { data } = await axios.put(`/api/orders/${orderId}`, updates, {
          headers: { Authorization: `Bearer ${token}` },
        });
        setOrders((prev) =>
          prev.map((o) => (o._id === orderId ? data.updatedOrder || { ...o, ...updates } : o))
        );
        toast.success(isBangla ? "অর্ডার স্ট্যাটাস সফলভাবে আপডেট হয়েছে!" : "Order status updated!");
      } catch (err) {
        toast.error(err?.response?.data?.error || "Failed to update order status");
      } finally {
        setUpdatingOrderId("");
      }
    },
    [token, isBangla, setOrders]
  );

  const handleDeleteOrder = useCallback(
    async (orderId, onDeleted) => {
      try {
        await axios.delete(`/api/orders/${orderId}`, {
          headers: { Authorization: `Bearer ${token}` },
        });
        setOrders((prev) => prev.filter((o) => o._id !== orderId));
        if (onDeleted) onDeleted(orderId);
        toast.success(isBangla ? "অর্ডার মুছে ফেলা হয়েছে" : "Order deleted");
      } catch (err) {
        toast.error(err?.response?.data?.error || "Failed to delete order");
      }
    },
    [token, isBangla, setOrders]
  );

  const orderCounts = useMemo(() => {
    const counts = { all: orders.length, pending: 0, processing: 0, delivered: 0, cancelled: 0 };
    for (const o of orders) {
      if (counts[o.orderStatus] !== undefined) counts[o.orderStatus] += 1;
    }
    return counts;
  }, [orders]);

  const unreadMessageCount = useMemo(
    () => messages.filter((m) => m.status === "unread").length,
    [messages]
  );

  const contextValue = useMemo(
    () => ({
      user,
      token,
      isAdmin,
      language,
      isBangla,
      loading,
      fetchAdminData,
      orders,
      setOrders,
      products,
      setProducts,
      categories,
      setCategories,
      subcategories,
      setSubcategories,
      heroes,
      setHeroes,
      users,
      setUsers,
      messages,
      setMessages,
      reviews,
      setReviews,
      unreadMessageCount,
      orderCounts,
      formatPrice,
      updatingOrderId,
      handleOrderStatusChange,
      handleDeleteOrder,
      dispatch,
    }),
    [
      user,
      token,
      isAdmin,
      language,
      isBangla,
      loading,
      fetchAdminData,
      orders,
      setOrders,
      products,
      setProducts,
      categories,
      setCategories,
      subcategories,
      setSubcategories,
      heroes,
      setHeroes,
      users,
      setUsers,
      messages,
      setMessages,
      reviews,
      setReviews,
      unreadMessageCount,
      orderCounts,
      formatPrice,
      updatingOrderId,
      handleOrderStatusChange,
      handleDeleteOrder,
      dispatch,
    ]
  );

  /* ============ Auth Guard Screens ============ */
  if (!userAndToken) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-[#090d10] px-4 text-slate-100">
        <div className="w-full max-w-md rounded-3xl border border-white/10 bg-[#11181f] p-8 text-center shadow-2xl">
          <span className="mx-auto flex h-14 w-14 items-center justify-center rounded-2xl bg-emerald-500/15 text-emerald-400">
            <ShieldCheck size={28} />
          </span>
          <h2 className="mt-4 text-xl font-bold text-white">
            {isBangla ? "অ্যাডমিন পোর্টাল লগইন" : "Admin Portal Sign In"}
          </h2>
          <p className="mt-2 text-sm text-slate-400">
            {isBangla
              ? "অ্যাডমিন ড্যাশবোর্ডে প্রবেশ করতে আগে লগইন করুন।"
              : "Please sign in with an administrator account to access this portal."}
          </p>
          <Link
            href="/auth/login"
            className="mt-6 inline-flex items-center gap-2 rounded-xl bg-emerald-500 px-6 py-3 text-sm font-bold text-slate-950 transition hover:bg-emerald-400"
          >
            <span>{isBangla ? "লগইন পেজে যান" : "Sign In"}</span>
            <ArrowUpRight size={16} />
          </Link>
        </div>
      </div>
    );
  }

  if (!isAdmin) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-[#090d10] px-4 text-slate-100">
        <div className="w-full max-w-md rounded-3xl border border-rose-500/20 bg-[#11181f] p-8 text-center shadow-2xl">
          <span className="mx-auto flex h-14 w-14 items-center justify-center rounded-2xl bg-rose-500/15 text-rose-400">
            <XCircle size={28} />
          </span>
          <h2 className="mt-4 text-xl font-bold text-white">
            {isBangla ? "অ্যাক্সেস অনুমোদিত নয়" : "Admin Access Required"}
          </h2>
          <p className="mt-2 text-sm text-slate-400">
            {isBangla
              ? "এই পোর্টালটি শুধুমাত্র অ্যাডমিনদের জন্য সংরক্ষিত।"
              : "This external control center is restricted to store administrators."}
          </p>
          <Link
            href="/"
            className="mt-6 inline-flex items-center gap-2 rounded-xl bg-white/10 px-6 py-3 text-sm font-semibold text-white transition hover:bg-white/20"
          >
            <span>{isBangla ? "মেইন সাইটে ফিরুন" : "Back to Storefront"}</span>
          </Link>
        </div>
      </div>
    );
  }

  /* ============ Sidebar Navigation Config ============ */
  const navItemGroups = [
    {
      group: "MAIN",
      groupBn: "প্রধান",
      items: [
        { key: "overview", href: "/adminDashboard", icon: BarChart3, en: "Dashboard", bn: "ড্যাশবোর্ড" },
      ],
    },
    {
      group: "STORE MANAGEMENT",
      groupBn: "স্টোর ম্যানেজমেন্ট",
      items: [
        {
          key: "orders",
          href: "/adminDashboard/orders",
          icon: Package,
          en: "Orders",
          bn: "অর্ডার ম্যানেজমেন্ট",
          badge: orderCounts.pending || null,
          badgeColor: "bg-amber-500 text-slate-950",
        },
        { key: "products", href: "/adminDashboard/products", icon: Box, en: "Products", bn: "পণ্যসমূহ", badge: products.length },
        { key: "categories", href: "/adminDashboard/categories", icon: FolderTree, en: "Categories", bn: "ক্যাটাগরি ও সাব-ক্যাটাগরি", badge: categories.length },
        { key: "heros", href: "/adminDashboard/heros", icon: ImageIcon, en: "Hero Banners", bn: "হোম ব্যানার", badge: heroes.length },
      ],
    },
    {
      group: "COMMUNITY & USERS",
      groupBn: "গ্রাহক ও ব্যবহারকারী",
      items: [
        { key: "users", href: "/adminDashboard/customers", icon: Users, en: "Customers", bn: "কাস্টমার ও রোল", badge: users.length },
        {
          key: "messages",
          href: "/adminDashboard/messages",
          icon: Mail,
          en: "Messages",
          bn: "কাস্টমার মেসেজ",
          badge: unreadMessageCount || messages.length || null,
          badgeColor: unreadMessageCount ? "bg-emerald-500 text-slate-950" : undefined,
        },
        {
          key: "reviews",
          href: "/adminDashboard/reviews",
          icon: Star,
          en: "Reviews",
          bn: "কাস্টমার রিভিউ",
          badge: reviews.length || null,
          badgeColor: reviews.length ? "bg-amber-400 text-slate-950" : undefined,
        },
      ],
    },
    {
      group: "CONFIGURATION",
      groupBn: "কনফিগারেশন",
      items: [
        { key: "profile", href: "/adminDashboard/profile", icon: Settings, en: "Admin Profile", bn: "অ্যাডমিন প্রোফাইল" },
      ],
    },
  ];

  const activeNavItem = navItemGroups.flatMap((g) => g.items).find((i) => i.key === activeSection);

  return (
    <AdminDashboardContext.Provider value={contextValue}>
      <div className="flex min-h-screen overflow-x-clip bg-[#080c0f] text-slate-100">
        {/* ============ Mobile Sidebar Backdrop ============ */}
        {sidebarOpen && (
          <button
            type="button"
            aria-label="Close sidebar"
            onClick={() => setSidebarOpen(false)}
            className="fixed inset-0 z-40 bg-black/65 backdrop-blur-xs lg:hidden"
          />
        )}

        {/* ============ Fixed Left Sidebar ============ */}
        <aside
          className={`fixed inset-y-0 left-0 z-40 flex h-screen w-[min(18rem,85vw)] shrink-0 flex-col border-r border-white/8 bg-[#0a0f15] transition-transform duration-300 lg:w-72 lg:translate-x-0 ${sidebarOpen ? "translate-x-0" : "-translate-x-full"
            }`}
        >
          {/* ============ Brand Logo Header ============ */}
          <div className="flex h-18 items-center justify-between border-b border-white/8 px-4">
            <Link
              href="/adminDashboard"
              onClick={() => setSidebarOpen(false)}
              className="flex items-center gap-3"
            >
              <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-gradient-to-br from-emerald-400 to-emerald-600 text-slate-950 shadow-md shadow-emerald-500/20">
                <Leaf size={18} strokeWidth={2.2} />
              </span>
              <div>
                <p className="text-sm font-bold tracking-tight text-white">Pure Hill Glow</p>
                <span className="inline-flex items-center gap-1.5 text-[10px] font-semibold uppercase tracking-wider text-emerald-400">
                  <span className="h-1.5 w-1.5 animate-pulse rounded-full bg-emerald-400" />
                  {isBangla ? "অ্যাডমিন পোর্টাল" : "Store Console"}
                </span>
              </div>
            </Link>

            <button
              type="button"
              onClick={() => setSidebarOpen(false)}
              className="rounded-lg p-1.5 text-slate-400 hover:bg-white/5 hover:text-white lg:hidden"
            >
              <X size={18} />
            </button>
          </div>

          {/* ============ Admin Mini Profile Card ============ */}
          <div className="px-3 pt-3">
            <Link
              href="/adminDashboard/profile"
              onClick={() => setSidebarOpen(false)}
              className={`flex w-full cursor-pointer items-center justify-between rounded-xl border p-2.5 text-left transition ${activeSection === "profile"
                ? "border-emerald-500/40 bg-emerald-500/10"
                : "border-white/6 bg-white/[0.03] hover:border-emerald-500/30 hover:bg-white/[0.05]"
                }`}
            >
              <div className="flex min-w-0 items-center gap-2.5">
                <div className="relative">
                  {user?.image ? (
                    <Image
                      src={user.image}
                      alt={user.username || "Purehillglow"}
                      width={36}
                      height={36}
                      className="h-9 w-9 shrink-0 rounded-full border border-emerald-500/40 object-cover"
                    />
                  ) : (
                    <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-emerald-500/20 text-emerald-400">
                      <UserRound size={16} />
                    </div>
                  )}
                  <span className="absolute -bottom-0.5 -right-0.5 h-2.5 w-2.5 rounded-full border-2 border-[#0a0f15] bg-emerald-400" />
                </div>
                <div className="min-w-0">
                  <p className="truncate text-xs font-bold text-white">
                    {user?.username || "Purehillglow"}
                  </p>
                  <p className="truncate text-[10px] text-slate-400">
                    {isBangla ? "সুপার অ্যাডমিন" : "Store Administrator"}
                  </p>
                </div>
              </div>
              <Settings size={14} className="shrink-0 text-slate-500 hover:text-emerald-400" />
            </Link>
          </div>

          {/* ============ Categorized Navigation Links ============ */}
          <nav className="mt-3 flex-1 space-y-4 overflow-y-auto px-3 py-1">
            {navItemGroups.map((group) => (
              <div key={group.group} className="space-y-1">
                <p className="px-3 text-[10px] font-bold uppercase tracking-wider text-slate-500">
                  {isBangla ? group.groupBn : group.group}
                </p>
                {group.items.map(({ key, href, icon: Icon, en, bn, badge, badgeColor }) => {
                  const isActive = activeSection === key;
                  return (
                    <Link
                      key={key}
                      href={href}
                      onClick={() => setSidebarOpen(false)}
                      className={`flex w-full cursor-pointer items-center justify-between rounded-xl px-3 py-2 text-xs font-semibold transition ${isActive
                        ? "border-l-2 border-emerald-400 bg-emerald-500/15 text-emerald-300 shadow-xs shadow-emerald-500/10"
                        : "text-slate-400 hover:bg-white/[0.04] hover:text-slate-200"
                        }`}
                    >
                      <span className="flex items-center gap-2.5">
                        <Icon size={16} className={isActive ? "text-emerald-400" : "text-slate-400"} />
                        <span>{isBangla ? bn : en}</span>
                      </span>

                      {badge !== undefined && badge !== null && (
                        <span
                          className={`rounded-full px-2 py-0.5 text-[10px] font-bold ${badgeColor ||
                            (isActive
                              ? "bg-emerald-500/25 text-emerald-300"
                              : "bg-white/8 text-slate-400")
                            }`}
                        >
                          {badge}
                        </span>
                      )}
                    </Link>
                  );
                })}
              </div>
            ))}
          </nav>

          {/* ============ Sidebar Bottom Actions ============ */}
          <div className="space-y-2 border-t border-white/8 p-3">
            <Link
              href="/"
              target="_blank"
              rel="noopener noreferrer"
              className="flex w-full items-center justify-between rounded-xl border border-white/10 bg-white/[0.03] px-3.5 py-2 text-xs font-semibold text-slate-300 transition hover:border-emerald-500/40 hover:bg-emerald-500/10 hover:text-emerald-300"
            >
              <span>{isBangla ? "স্টোরফ্রন্ট ভিজিট করুন" : "Visit Storefront"}</span>
              <ExternalLink size={13} />
            </Link>

            <button
              type="button"
              onClick={() => {
                dispatch(logout());
                router.push("/auth/login");
              }}
              className="flex w-full cursor-pointer items-center gap-2.5 rounded-xl px-3.5 py-2 text-xs font-semibold text-rose-400 transition hover:bg-rose-500/10"
            >
              <LogOut size={15} />
              <span>{isBangla ? "লগআউট করুন" : "Logout"}</span>
            </button>
          </div>
        </aside>

        {/* ============ Main Content Area ============ */}
        <div className="flex min-w-0 flex-1 flex-col lg:pl-72">
          {/* ============ Top Sticky Header ============ */}
          <header className="sticky top-0 z-30 flex h-16 items-center justify-between gap-2 border-b border-white/8 bg-[#0a0f15]/90 px-3 backdrop-blur-md sm:h-18 sm:px-6 lg:px-7">
            <div className="flex min-w-0 flex-1 items-center gap-2 sm:gap-3">
              <button
                type="button"
                onClick={() => setSidebarOpen(true)}
                className="shrink-0 rounded-xl border border-white/10 bg-white/5 p-2 text-slate-300 hover:text-white lg:hidden"
                aria-label="Open menu"
              >
                <Menu size={18} />
              </button>

              {/* ============ Breadcrumb & Date ============ */}
              <div className="min-w-0">
                <div className="flex items-center gap-1.5 text-xs sm:gap-2">
                  <Link href="/adminDashboard" className="hidden shrink-0 font-semibold text-slate-400 hover:text-white sm:inline">
                    Pure Hill Glow
                  </Link>
                  <span className="hidden text-slate-600 sm:inline">/</span>
                  <span className="truncate font-bold capitalize text-emerald-400">
                    {isBangla ? activeNavItem?.bn : activeNavItem?.en}
                  </span>
                </div>
                <p className="mt-0.5 hidden items-center gap-2 text-[11px] text-slate-400 md:flex">
                  <Calendar size={12} className="text-slate-500" />
                  <span>
                    {new Date().toLocaleDateString(isBangla ? "bn-BD" : "en-US", {
                      weekday: "short",
                      month: "short",
                      day: "numeric",
                      year: "numeric",
                    })}
                  </span>
                  <span className="text-slate-600">•</span>
                  <span className="inline-flex items-center gap-1 font-medium text-emerald-400">
                    <span className="h-1.5 w-1.5 animate-pulse rounded-full bg-emerald-400" />
                    {isBangla ? "লাইভ স্টোর" : "Live Storefront Active"}
                  </span>
                </p>
              </div>
            </div>

            <div className="flex shrink-0 items-center gap-1.5 sm:gap-2.5">
              {/* ============ Quick Storefront Link ============ */}
              <Link
                href="/"
                target="_blank"
                rel="noopener noreferrer"
                className="hidden items-center gap-1.5 rounded-xl border border-white/10 bg-white/[0.03] px-3 py-1.5 text-xs font-semibold text-slate-300 transition hover:border-emerald-500/40 hover:text-emerald-400 md:inline-flex"
              >
                <span>{isBangla ? "স্টোর দেখুন" : "Visit Store"}</span>
                <ExternalLink size={12} />
              </Link>

              {/* ============ Order, Message & Review Notifications Bell ============ */}
              <div className="relative" data-notif-dropdown>
                <button
                  type="button"
                  onClick={handleToggleNotifications}
                  aria-label={isBangla ? "নোটিফিকেশন" : "Notifications"}
                  className={`relative flex h-8 w-8 cursor-pointer items-center justify-center rounded-xl border transition sm:h-9 sm:w-9 ${showNotifDropdown
                    ? "border-emerald-500/50 bg-emerald-500/15 text-emerald-400"
                    : unreadNotifications.length > 0
                      ? "border-amber-500/40 bg-amber-500/10 text-amber-400 hover:border-amber-400"
                      : "border-white/10 bg-[#11181f] text-slate-300 hover:border-emerald-500/40 hover:text-emerald-400"
                    }`}
                >
                  <Bell size={15} className={unreadNotifications.length > 0 ? "animate-pulse" : ""} />
                  {unreadNotifications.length > 0 && (
                    <span className="absolute -right-1.5 -top-1.5 flex h-4.5 min-w-4.5 items-center justify-center rounded-full bg-rose-500 px-1 text-[9px] font-extrabold text-white shadow-md shadow-rose-500/40 sm:h-5 sm:min-w-5 sm:text-[10px]">
                      {unreadNotifications.length > 99 ? "99+" : unreadNotifications.length}
                    </span>
                  )}
                </button>

                {showNotifDropdown && (
                  <div className="fixed inset-x-3 top-16 z-50 overflow-hidden rounded-2xl border border-white/12 bg-[#10171e] shadow-2xl sm:absolute sm:inset-x-auto sm:right-0 sm:top-full sm:mt-2 sm:w-96">
                    <div className="flex items-center justify-between border-b border-white/8 bg-[#0c1218] px-4 py-3">
                      <div className="flex items-center gap-2">
                        <Bell size={14} className="text-emerald-400" />
                        <h3 className="text-xs font-bold text-white">
                          {isBangla ? "নোটিফিকেশন (অর্ডার, মেসেজ ও রিভিউ)" : "Notifications"}
                        </h3>
                      </div>
                      {checkedSnapshot.length > 0 && (
                        <button
                          type="button"
                          onClick={handleClearNotifications}
                          className="cursor-pointer text-[11px] font-semibold text-emerald-400 hover:underline"
                        >
                          {isBangla ? "সব ক্লিয়ার করুন" : "Clear All"}
                        </button>
                      )}
                    </div>

                    {checkedSnapshot.length === 0 ? (
                      <div className="flex flex-col items-center justify-center gap-2 px-5 py-9 text-center">
                        <span className="flex h-11 w-11 items-center justify-center rounded-full bg-white/5 text-slate-500">
                          <Bell size={20} />
                        </span>
                        <p className="text-xs font-semibold text-slate-300">
                          {isBangla ? "কোনো নতুন নোটিফিকেশন নেই" : "No new notifications"}
                        </p>
                        <p className="text-[11px] text-slate-500">
                          {isBangla
                            ? "নতুন অর্ডার, মেসেজ বা রিভিউ এলে এখানে দেখা যাবে"
                            : "You are all caught up! New orders, messages, and reviews will appear here."}
                        </p>
                      </div>
                    ) : (
                      <div className="max-h-80 divide-y divide-white/6 overflow-y-auto">
                        {checkedSnapshot.map((item) =>
                          item.type === "review" ? (
                            <button
                              key={`rev-${item._id}`}
                              type="button"
                              onClick={() => {
                                setShowNotifDropdown(false);
                                setCheckedSnapshot([]);
                                router.push("/adminDashboard/reviews");
                              }}
                              className="flex w-full cursor-pointer items-start justify-between gap-3 px-4 py-3 text-left transition hover:bg-white/[0.04]"
                            >
                              <div className="flex min-w-0 items-start gap-2.5">
                                <span className="mt-0.5 flex h-7 w-7 shrink-0 items-center justify-center rounded-lg bg-amber-500/15 text-amber-400">
                                  <Star size={13} fill="currentColor" />
                                </span>
                                <div className="min-w-0">
                                  <p className="truncate text-xs font-bold text-white">
                                    {item.name || "Customer"}{" "}
                                    <span className="font-normal text-slate-400">
                                      {isBangla ? "নতুন রিভিউ দিয়েছেন" : "posted a review"}
                                    </span>
                                  </p>
                                  <p className="mt-0.5 truncate text-[11px] text-amber-300">
                                    {`${item.rating || 5}★`}{" "}
                                    {item.productName
                                      ? `• ${item.productName}`
                                      : item.title || item.comment}
                                  </p>
                                  <p className="mt-0.5 text-[10px] text-slate-400">
                                    {new Date(item.createdAt).toLocaleString(isBangla ? "bn-BD" : "en-US", {
                                      month: "short",
                                      day: "numeric",
                                      hour: "2-digit",
                                      minute: "2-digit",
                                    })}
                                  </p>
                                </div>
                              </div>
                              <span className="shrink-0 rounded-lg bg-amber-500/15 px-2 py-1 text-[10px] font-bold text-amber-300">
                                {isBangla ? "রিভিউ" : "Review"}
                              </span>
                            </button>
                          ) : item.type === "message" ? (
                            <button
                              key={`msg-${item._id}`}
                              type="button"
                              onClick={() => {
                                setShowNotifDropdown(false);
                                setCheckedSnapshot([]);
                                router.push("/adminDashboard/messages");
                              }}
                              className="flex w-full cursor-pointer items-start justify-between gap-3 px-4 py-3 text-left transition hover:bg-white/[0.04]"
                            >
                              <div className="flex min-w-0 items-start gap-2.5">
                                <span className="mt-0.5 flex h-7 w-7 shrink-0 items-center justify-center rounded-lg bg-sky-500/15 text-sky-400">
                                  <Mail size={13} />
                                </span>
                                <div className="min-w-0">
                                  <p className="truncate text-xs font-bold text-white">
                                    {item.name || "Visitor"}{" "}
                                    <span className="font-normal text-slate-400">
                                      {isBangla ? "নতুন মেসেজ পাঠিয়েছেন" : "sent a message"}
                                    </span>
                                  </p>
                                  <p className="mt-0.5 truncate text-[11px] text-sky-300">
                                    {item.subject || item.message}
                                  </p>
                                  <p className="mt-0.5 text-[10px] text-slate-400">
                                    {new Date(item.createdAt).toLocaleString(isBangla ? "bn-BD" : "en-US", {
                                      month: "short",
                                      day: "numeric",
                                      hour: "2-digit",
                                      minute: "2-digit",
                                    })}
                                  </p>
                                </div>
                              </div>
                              <span className="shrink-0 rounded-lg bg-sky-500/15 px-2 py-1 text-[10px] font-bold text-sky-300">
                                {isBangla ? "মেসেজ" : "Message"}
                              </span>
                            </button>
                          ) : (
                            <button
                              key={`ord-${item._id}`}
                              type="button"
                              onClick={() => {
                                setShowNotifDropdown(false);
                                setCheckedSnapshot([]);
                                router.push("/adminDashboard/orders");
                              }}
                              className="flex w-full cursor-pointer items-start justify-between gap-3 px-4 py-3 text-left transition hover:bg-white/[0.04]"
                            >
                              <div className="flex min-w-0 items-start gap-2.5">
                                <span className="mt-0.5 flex h-7 w-7 shrink-0 items-center justify-center rounded-lg bg-emerald-500/15 text-emerald-400">
                                  <Package size={13} />
                                </span>
                                <div className="min-w-0">
                                  <p className="truncate text-xs font-bold text-white">
                                    {item.deliveryDetails?.name || "Customer"}{" "}
                                    <span className="font-normal text-slate-400">
                                      {isBangla ? "নতুন অর্ডার করেছেন" : "placed a new order"}
                                    </span>
                                  </p>
                                  <p className="mt-0.5 font-mono text-[11px] text-emerald-400">{item.tran_id}</p>
                                  <p className="mt-0.5 text-[10px] text-slate-400">
                                    {item.orderItems?.length || 0} item(s) •{" "}
                                    {new Date(item.createdAt).toLocaleString(isBangla ? "bn-BD" : "en-US", {
                                      month: "short",
                                      day: "numeric",
                                      hour: "2-digit",
                                      minute: "2-digit",
                                    })}
                                  </p>
                                </div>
                              </div>
                              <span className="shrink-0 rounded-lg bg-emerald-500/15 px-2 py-1 text-xs font-extrabold text-emerald-400">
                                {formatPrice(item.totalAmount)}
                              </span>
                            </button>
                          )
                        )}
                      </div>
                    )}
                  </div>
                )}
              </div>

              {/* ============ Language Switcher ============ */}
              <div className="flex overflow-hidden rounded-xl border border-white/10 bg-[#11181f]">
                {["en", "bn"].map((langKey) => (
                  <button
                    key={langKey}
                    type="button"
                    onClick={() => dispatch(setLanguage(langKey))}
                    className={`cursor-pointer px-2 py-1 text-[10px] font-bold uppercase transition sm:px-2.5 sm:py-1.5 sm:text-[11px] ${language === langKey
                      ? "bg-emerald-500 text-slate-950"
                      : "text-slate-400 hover:text-white"
                      }`}
                  >
                    {langKey}
                  </button>
                ))}
              </div>

              {/* ============ Sync Data Button ============ */}
              <button
                type="button"
                onClick={fetchAdminData}
                disabled={loading}
                aria-label={isBangla ? "রিফ্রেশ" : "Sync Data"}
                className="inline-flex cursor-pointer items-center gap-2 rounded-xl border border-white/10 bg-[#11181f] p-2 text-xs font-semibold text-slate-200 transition hover:border-emerald-500/40 hover:text-emerald-400 sm:px-3.5 sm:py-2"
              >
                <RefreshCw size={14} className={loading ? "animate-spin" : ""} />
                <span className="hidden sm:inline">{isBangla ? "রিফ্রেশ" : "Sync Data"}</span>
              </button>
            </div>
          </header>

          {/* ============ Page Main Content ============ */}
          <main className="min-w-0 flex-1 overflow-x-clip p-3 sm:p-5 lg:p-7">{children}</main>
        </div>
      </div>
    </AdminDashboardContext.Provider>
  );
}
