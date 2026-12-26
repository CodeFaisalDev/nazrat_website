"use client";

import React, {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useRef,
  useState,
} from "react";
import { usePathname, useRouter } from "next/navigation";
import { DRESSES, type DressProduct } from "@/data/dresses";

export type DressSize = "XS" | "S" | "M" | "L" | "XL";
export type CurrencyRegion = "BDT";
export type CollectionCategory = "All" | DressProduct["category"];
export type IntroPhase = "curtain" | "revealing" | "done";

export interface MemberProfile {
  name: string;
  email: string;
  city: string;
  tier: string;
}

export interface CustomFitSpecs {
  bust?: string;
  waist?: string;
  hip?: string;
  length?: string;
  notes?: string;
}

export interface ReturnOrigin {
  path: string;
  scrollY: number;
}

export interface CartItem {
  dressId: number;
  size: DressSize;
  quantity: number;
  customFit?: CustomFitSpecs;
}

export interface OrderRecord {
  orderRef: string;
  createdAt: string;
  customerName: string;
  customerEmail: string;
  customerPhone: string;
  shippingAddress: string;
  city: string;
  postalCode: string;
  paymentMethod: "bKash / Nagad" | "Card / Couture Net" | "Cash on Atelier Delivery";
  giftWrap: boolean;
  giftNote: string;
  promoCode: string;
  items: CartItem[];
  subtotal: number;
  discountAmount: number;
  total: number;
  status: "Confirmed" | "Quality Inspection" | "Dispatched";
}

export interface BagFlightRequest {
  id: number;
  dress: DressProduct;
  sourceRect: { left: number; top: number; width: number; height: number } | null;
  mode: "detail" | "collection";
}

const STORAGE_KEY = "nazarat_store_state_v1";

const SAMPLE_DEMO_ORDER: OrderRecord = {
  orderRef: "NZR-481920",
  createdAt: "2026-12-20T14:30:00.000Z",
  customerName: "Ananya Kapoor",
  customerEmail: "ananya@atelierclient.in",
  customerPhone: "+91 98201 44120",
  shippingAddress: "14B Carmichael Road, Pedder Enclave",
  city: "Mumbai",
  postalCode: "400026",
  paymentMethod: "Card / Couture Net",
  giftWrap: true,
  giftNote: "Warmest wishes for the Mehendi evening.",
  promoCode: "FIRST50",
  items: [{ dressId: 5, size: "M", quantity: 1 }],
  subtotal: 5499,
  discountAmount: 2750,
  total: 2749,
  status: "Quality Inspection",
};

interface StoreContextValue {
  cart: CartItem[];
  wishlist: number[];
  orders: OrderRecord[];
  isBagOpen: boolean;
  setIsBagOpen: (open: boolean) => void;
  isWishlistOpen: boolean;
  setIsWishlistOpen: (open: boolean) => void;
  isAccountOpen: boolean;
  setIsAccountOpen: (open: boolean) => void;
  memberProfile: MemberProfile;
  updateMemberProfile: (partial: Partial<MemberProfile>) => void;
  currency: CurrencyRegion;
  setCurrency: (c: CurrencyRegion) => void;
  formatPrice: (bdtAmount: number) => string;
  activeCategory: CollectionCategory;
  setActiveCategory: (cat: CollectionCategory) => void;
  selectCategoryAndScroll: (cat: CollectionCategory) => void;
  collectionVariants: Record<number, number>;
  setCollectionVariant: (slotId: number, variantId: number) => void;
  lookbookChapter: "mehendi" | "sangeet" | "nikah";
  setLookbookChapter: (ch: "mehendi" | "sangeet" | "nikah") => void;
  lookbookHotspot: number;
  setLookbookHotspot: (idx: number) => void;
  craftSpecId: "silk" | "voile" | "bandhani";
  setCraftSpecId: (id: "silk" | "voile" | "bandhani") => void;
  craftPlateIdx: number;
  setCraftPlateIdx: (idx: number) => void;
  communityFilter: "All" | "XS–S" | "M" | "L–XL";
  setCommunityFilter: (f: "All" | "XS–S" | "M" | "L–XL") => void;
  communityClientId: number;
  setCommunityClientId: (id: number) => void;
  communityPressIdx: number;
  setCommunityPressIdx: (idx: number) => void;
  returnOrigin: ReturnOrigin;
  returnToOrigin: () => void;
  firstPurchaseActive: boolean;
  setFirstPurchaseActive: (active: boolean) => void;
  promoCode: string;
  setPromoCode: (code: string) => void;
  addToCart: (
    dressId: number,
    size: DressSize,
    quantity: number,
    customFit?: CustomFitSpecs
  ) => void;
  updateQuantity: (dressId: number, size: DressSize, quantity: number) => void;
  removeFromCart: (dressId: number, size: DressSize) => void;
  clearCart: () => void;
  recordOrder: (order: Omit<OrderRecord, "orderRef" | "createdAt" | "status">) => OrderRecord;
  getOrderByCode: (code: string) => OrderRecord | undefined;
  toggleWishlist: (dressId: number) => void;
  totalItems: number;
  subtotal: number;
  discountAmount: number;
  discountedTotal: number;
  bagPulseTick: number;
  notifyCartArrival: () => void;
  inspectedRequest: { dressIndex: number; tick: number } | null;
  requestInspectDress: (dressId: number) => void;
  clearInspectRequest: () => void;
  jumpRequest: { dressIndex: number; tick: number } | null;
  requestJumpToDress: (dressIndex: number) => void;
  clearJumpRequest: () => void;
  activeHeroIndex: number;
  setActiveHeroIndex: (idx: number) => void;
  isHeroDetailOpen: boolean;
  setIsHeroDetailOpen: (open: boolean) => void;
  bagFlightRequest: BagFlightRequest | null;
  introPhase: IntroPhase;
  setIntroPhase: (phase: IntroPhase) => void;
  triggerBagFlight: (
    dress: DressProduct,
    sourceEl: HTMLElement | null,
    mode: "detail" | "collection"
  ) => void;
  registerCartTarget: (key: "detail" | "navbar", el: HTMLElement | null) => void;
  getCartTarget: (key: "detail" | "navbar") => HTMLElement | null;
  getDressById: (id: number) => DressProduct | undefined;
}

const StoreContext = createContext<StoreContextValue | null>(null);

export function StoreProvider({ children }: { children: React.ReactNode }) {
  const router = useRouter();
  const pathname = usePathname();
  const [cart, setCart] = useState<CartItem[]>([]);
  const [wishlist, setWishlist] = useState<number[]>([]);
  const [orders, setOrders] = useState<OrderRecord[]>([SAMPLE_DEMO_ORDER]);
  const [isBagOpen, setIsBagOpen] = useState(false);
  const [isWishlistOpen, setIsWishlistOpen] = useState(false);
  const [isAccountOpen, setIsAccountOpen] = useState(false);
  const [currency, setCurrency] = useState<CurrencyRegion>("BDT");
  const [activeCategory, setActiveCategory] = useState<CollectionCategory>("All");
  const [collectionVariants, setCollectionVariants] = useState<Record<number, number>>({});
  const [lookbookChapter, setLookbookChapter] = useState<"mehendi" | "sangeet" | "nikah">("mehendi");
  const [lookbookHotspot, setLookbookHotspot] = useState(0);
  const [craftSpecId, setCraftSpecId] = useState<"silk" | "voile" | "bandhani">("silk");
  const [craftPlateIdx, setCraftPlateIdx] = useState(0);
  const [communityFilter, setCommunityFilter] = useState<"All" | "XS–S" | "M" | "L–XL">("All");
  const [communityClientId, setCommunityClientId] = useState<number>(4);
  const [communityPressIdx, setCommunityPressIdx] = useState(0);
  const [returnOrigin, setReturnOrigin] = useState<ReturnOrigin>({ path: "/collection", scrollY: 0 });
  const returnOriginRef = useRef<ReturnOrigin>({ path: "/collection", scrollY: 0 });
  const lastNonProductRef = useRef<ReturnOrigin>({ path: "/", scrollY: 0 });
  const pendingRestoreRef = useRef<ReturnOrigin | null>(null);
  const [memberProfile, setMemberProfile] = useState<MemberProfile>({
    name: "Ananya Kapoor",
    email: "ananya@atelierclient.in",
    city: "Mumbai",
    tier: "Nazarat Privé · First-Order Privilege",
  });
  const [firstPurchaseActive, setFirstPurchaseActive] = useState(true);
  const [promoCode, setPromoCode] = useState("FIRST50");
  const [hydrated, setHydrated] = useState(false);
  const [bagPulseTick, setBagPulseTick] = useState(0);
  const [inspectedRequest, setInspectedRequest] = useState<{
    dressIndex: number;
    tick: number;
  } | null>(null);
  const [jumpRequest, setJumpRequest] = useState<{
    dressIndex: number;
    tick: number;
  } | null>(null);
  const [activeHeroIndex, setActiveHeroIndex] = useState(0);
  const [isHeroDetailOpen, setIsHeroDetailOpen] = useState(false);
  const [bagFlightRequest, setBagFlightRequest] = useState<BagFlightRequest | null>(null);
  const [introPhase, setIntroPhase] = useState<IntroPhase>("curtain");

  useEffect(() => {
    try {
      const raw = window.localStorage.getItem(STORAGE_KEY);
      if (raw) {
        const parsed = JSON.parse(raw) as {
          cart?: CartItem[];
          wishlist?: number[];
          orders?: OrderRecord[];
          currency?: CurrencyRegion;
          memberProfile?: MemberProfile;
        };
        if (Array.isArray(parsed.cart)) setCart(parsed.cart);
        if (Array.isArray(parsed.wishlist)) setWishlist(parsed.wishlist);
        if (Array.isArray(parsed.orders) && parsed.orders.length > 0) {
          setOrders(parsed.orders);
        }
        if (parsed.currency === "BDT") {
          setCurrency(parsed.currency);
        }
        if (parsed.memberProfile && parsed.memberProfile.name) {
          setMemberProfile(parsed.memberProfile);
        }
      }
    } catch {
      // Ignore storage read failures gracefully
    } finally {
      setHydrated(true);
    }
  }, []);

  useEffect(() => {
    if (!hydrated) return;
    try {
      window.localStorage.setItem(
        STORAGE_KEY,
        JSON.stringify({ cart, wishlist, orders, currency, memberProfile })
      );
    } catch {
      // Ignore storage quota issues
    }
  }, [cart, wishlist, orders, currency, memberProfile, hydrated]);

  const updateMemberProfile = useCallback((partial: Partial<MemberProfile>) => {
    setMemberProfile((prev) => ({ ...prev, ...partial }));
  }, []);

  const formatPrice = useCallback(
    (bdtAmount: number) => {
      return `৳${Math.round(bdtAmount).toLocaleString("en-US")}`;
    },
    []
  );

  const selectCategoryAndScroll = useCallback(
    (cat: CollectionCategory) => {
      setActiveCategory(cat);
      if (pathname !== "/") {
        router.push("/collection");
        return;
      }
      const el = document.getElementById("collection");
      if (el) {
        el.scrollIntoView({ behavior: "smooth" });
      }
    },
    [pathname, router]
  );

  // Reset Hero-locked state & handle exact scroll restoration when returning from /dresses/[slug]
  useEffect(() => {
    if (typeof window === "undefined") return;

    if (!pathname?.startsWith("/dresses/")) {
      setIsHeroDetailOpen(false);
      document.body.style.overflow = "";
      lastNonProductRef.current = {
        path: `${pathname || "/"}${window.location.search}`,
        scrollY: window.scrollY,
      };
    }

    const pending = pendingRestoreRef.current;
    const currentFull = `${pathname || "/"}${window.location.search}`;
    if (pending && (currentFull === pending.path || pathname === pending.path.split("?")[0])) {
      const targetY = pending.scrollY;
      pendingRestoreRef.current = null;
      const restore = () => window.scrollTo({ top: targetY, behavior: "instant" as ScrollBehavior });
      restore();
      requestAnimationFrame(() => {
        restore();
        requestAnimationFrame(restore);
      });
      window.setTimeout(restore, 80);
    }
  }, [pathname]);

  // Continuously record exact page + scrollY on non-product routes and intercept /dresses/ links
  useEffect(() => {
    if (typeof window === "undefined") return;
    try {
      const stored = window.sessionStorage.getItem("nazarat_return_origin_v1");
      if (stored) {
        const parsed = JSON.parse(stored) as ReturnOrigin;
        if (parsed && typeof parsed.path === "string" && typeof parsed.scrollY === "number") {
          returnOriginRef.current = parsed;
          setReturnOrigin(parsed);
        }
      }
    } catch {
      // ignore storage read error
    }
  }, []);

  useEffect(() => {
    if (typeof window === "undefined") return;
    const saveOrigin = (origin: ReturnOrigin) => {
      returnOriginRef.current = origin;
      setReturnOrigin(origin);
      try {
        window.sessionStorage.setItem("nazarat_return_origin_v1", JSON.stringify(origin));
      } catch {
        // ignore quota errors
      }
    };

    const onScroll = () => {
      if (!pathname?.startsWith("/dresses/")) {
        lastNonProductRef.current = {
          path: `${pathname || "/"}${window.location.search}`,
          scrollY: window.scrollY,
        };
      }
    };

    const onClickCapture = (e: MouseEvent) => {
      if (pathname?.startsWith("/dresses/")) return;
      const anchor = (e.target as HTMLElement | null)?.closest("a");
      if (!anchor) return;
      const href = anchor.getAttribute("href");
      if (href && href.startsWith("/dresses/")) {
        saveOrigin({
          path: `${pathname || "/"}${window.location.search}`,
          scrollY: window.scrollY,
        });
      }
    };

    window.addEventListener("scroll", onScroll, { passive: true });
    document.addEventListener("click", onClickCapture, true);
    return () => {
      window.removeEventListener("scroll", onScroll);
      document.removeEventListener("click", onClickCapture, true);
    };
  }, [pathname]);

  const setCollectionVariant = useCallback((slotId: number, variantId: number) => {
    setCollectionVariants((prev) => ({ ...prev, [slotId]: variantId }));
  }, []);

  const cartTargetsRef = useRef<Record<"detail" | "navbar", HTMLElement | null>>({
    detail: null,
    navbar: null,
  });

  const getDressById = useCallback(
    (id: number) => DRESSES.find((d) => d.id === id),
    []
  );

  const registerCartTarget = useCallback(
    (key: "detail" | "navbar", el: HTMLElement | null) => {
      cartTargetsRef.current[key] = el;
    },
    []
  );

  const getCartTarget = useCallback(
    (key: "detail" | "navbar") => cartTargetsRef.current[key],
    []
  );

  const notifyCartArrival = useCallback(() => {
    setBagPulseTick((t) => t + 1);
  }, []);

  const addToCart = useCallback(
    (dressId: number, size: DressSize, quantity: number, customFit?: CustomFitSpecs) => {
      setCart((prev) => {
        const existing = prev.find(
          (item) =>
            item.dressId === dressId &&
            item.size === size &&
            !item.customFit &&
            !customFit
        );
        if (existing) {
          return prev.map((item) =>
            item.dressId === dressId && item.size === size && !item.customFit
              ? { ...item, quantity: Math.min(10, item.quantity + quantity) }
              : item
          );
        }
        return [...prev, { dressId, size, quantity, customFit }];
      });
    },
    []
  );

  const triggerBagFlight = useCallback(
    (dress: DressProduct, sourceEl: HTMLElement | null, mode: "detail" | "collection") => {
      const r = sourceEl ? sourceEl.getBoundingClientRect() : null;
      setBagFlightRequest({
        id: Date.now() + Math.random(),
        dress,
        sourceRect: r
          ? { left: r.left, top: r.top, width: r.width, height: r.height }
          : null,
        mode,
      });
    },
    []
  );

  const updateQuantity = useCallback((dressId: number, size: DressSize, quantity: number) => {
    if (quantity <= 0) {
      setCart((prev) => prev.filter((item) => !(item.dressId === dressId && item.size === size)));
      return;
    }
    setCart((prev) =>
      prev.map((item) =>
        item.dressId === dressId && item.size === size ? { ...item, quantity } : item
      )
    );
  }, []);

  const removeFromCart = useCallback((dressId: number, size: DressSize) => {
    setCart((prev) => prev.filter((item) => !(item.dressId === dressId && item.size === size)));
  }, []);

  const clearCart = useCallback(() => setCart([]), []);

  const recordOrder = useCallback(
    (orderData: Omit<OrderRecord, "orderRef" | "createdAt" | "status">) => {
      const newOrder: OrderRecord = {
        ...orderData,
        orderRef: `NZR-${Math.floor(100000 + Math.random() * 900000)}`,
        createdAt: new Date().toISOString(),
        status: "Confirmed",
      };
      setOrders((prev) => [newOrder, ...prev.slice(0, 9)]);
      return newOrder;
    },
    []
  );

  const getOrderByCode = useCallback(
    (code: string) => {
      const clean = code.trim().toUpperCase();
      return orders.find((o) => o.orderRef.toUpperCase() === clean);
    },
    [orders]
  );

  const toggleWishlist = useCallback((dressId: number) => {
    setWishlist((prev) =>
      prev.includes(dressId) ? prev.filter((id) => id !== dressId) : [...prev, dressId]
    );
  }, []);

  const requestInspectDress = useCallback(
    (dressId: number) => {
      const dress = DRESSES.find((d) => d.id === dressId);
      if (!dress) return;
      if (typeof window !== "undefined" && !pathname?.startsWith("/dresses/")) {
        const snapshot: ReturnOrigin = {
          path: `${pathname || "/"}${window.location.search}`,
          scrollY: window.scrollY,
        };
        returnOriginRef.current = snapshot;
        setReturnOrigin(snapshot);
        try {
          window.sessionStorage.setItem("nazarat_return_origin_v1", JSON.stringify(snapshot));
        } catch {
          // ignore storage write error
        }
      }
      setIsWishlistOpen(false);
      setIsAccountOpen(false);
      setIsBagOpen(false);
      router.push(`/dresses/${dress.slug}`);
    },
    [pathname, router]
  );

  const returnToOrigin = useCallback(() => {
    const target = returnOriginRef.current?.path
      ? returnOriginRef.current
      : { path: "/collection", scrollY: 0 };
    pendingRestoreRef.current = target;
    router.push(target.path, { scroll: false });
  }, [router]);

  const clearInspectRequest = useCallback(() => setInspectedRequest(null), []);

  const requestJumpToDress = useCallback(
    (dressIndex: number) => {
      setJumpRequest({ dressIndex, tick: Date.now() });
      if (pathname !== "/") {
        router.push("/");
      }
    },
    [pathname, router]
  );

  const clearJumpRequest = useCallback(() => setJumpRequest(null), []);

  const totalItems = useMemo(
    () => cart.reduce((sum, item) => sum + item.quantity, 0),
    [cart]
  );

  const subtotal = useMemo(
    () =>
      cart.reduce((sum, item) => {
        const dress = DRESSES.find((d) => d.id === item.dressId);
        return sum + (dress ? dress.price * item.quantity : 0);
      }, 0),
    [cart]
  );

  const discountAmount = useMemo(() => {
    const cleanCode = promoCode.trim().toUpperCase();
    if (firstPurchaseActive || cleanCode === "FIRST50") {
      return Math.round(subtotal * 0.5);
    }
    if (cleanCode === "ATELIER15") {
      return Math.round(subtotal * 0.15);
    }
    return 0;
  }, [subtotal, firstPurchaseActive, promoCode]);

  const discountedTotal = useMemo(
    () => Math.max(0, subtotal - discountAmount),
    [subtotal, discountAmount]
  );

  const value: StoreContextValue = {
    cart,
    wishlist,
    orders,
    isBagOpen,
    setIsBagOpen,
    isWishlistOpen,
    setIsWishlistOpen,
    isAccountOpen,
    setIsAccountOpen,
    memberProfile,
    updateMemberProfile,
    currency,
    setCurrency,
    formatPrice,
    activeCategory,
    setActiveCategory,
    selectCategoryAndScroll,
    collectionVariants,
    setCollectionVariant,
    lookbookChapter,
    setLookbookChapter,
    lookbookHotspot,
    setLookbookHotspot,
    craftSpecId,
    setCraftSpecId,
    craftPlateIdx,
    setCraftPlateIdx,
    communityFilter,
    setCommunityFilter,
    communityClientId,
    setCommunityClientId,
    communityPressIdx,
    setCommunityPressIdx,
    returnOrigin,
    returnToOrigin,
    firstPurchaseActive,
    setFirstPurchaseActive,
    promoCode,
    setPromoCode,
    addToCart,
    updateQuantity,
    removeFromCart,
    clearCart,
    recordOrder,
    getOrderByCode,
    toggleWishlist,
    totalItems,
    subtotal,
    discountAmount,
    discountedTotal,
    bagPulseTick,
    notifyCartArrival,
    inspectedRequest,
    requestInspectDress,
    clearInspectRequest,
    jumpRequest,
    requestJumpToDress,
    clearJumpRequest,
    activeHeroIndex,
    setActiveHeroIndex,
    isHeroDetailOpen,
    setIsHeroDetailOpen,
    bagFlightRequest,
    triggerBagFlight,
    introPhase,
    setIntroPhase,
    registerCartTarget,
    getCartTarget,
    getDressById,
  };

  return <StoreContext.Provider value={value}>{children}</StoreContext.Provider>;
}

export function useStore() {
  const ctx = useContext(StoreContext);
  if (!ctx) throw new Error("useStore must be used inside StoreProvider");
  return ctx;
}
