"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useState, type ReactNode } from "react";
import { Menu, Package, Search, ShoppingBag, UserRound, X } from "lucide-react";
import Logo from "@/components/shared/Logo";
import LoginModal from "@/components/auth/LoginModal";
import AccountModal from "@/app/account/AccountModal";
import OrdersModal from "@/app/account/orders/OrdersModal";
import SearchModal from "@/components/search/SearchModal";
import CartModal from "@/components/cart/CartModal";
import MobileDock from "@/components/layout/MobileDock";
import DesktopIsland from "@/components/layout/DesktopIsland";
import { navLinks } from "@/config/site";
import { useLanguage, useT } from "@/components/providers/LanguageProvider";
import { useCart } from "@/lib/DataCart/cart";
import { createClient } from "@/lib/supabase/client";

function IslandButton({ label, icon, onClick, gold }: { label: string; icon: ReactNode; onClick: () => void; gold?: boolean }) {
  return (
    <button
      data-island-item
      onClick={onClick}
      aria-label={label}
      className={`group relative flex h-10 min-w-10 items-center justify-center rounded-full px-2.5 transition-colors hover:text-gold-light ${gold ? "text-gold" : ""}`}
    >
      {icon}
      <span aria-hidden className="grid grid-cols-[0fr] transition-[grid-template-columns] duration-300 group-hover:grid-cols-[1fr] group-focus-visible:grid-cols-[1fr]">
        <span className="overflow-hidden whitespace-nowrap text-xs font-bold">
          <span className="ps-2">{label}</span>
        </span>
      </span>
    </button>
  );
}

export default function Navbar() {
  const path = usePathname();
  const t = useT();
  const { locale, direction, toggleLanguage } = useLanguage();
  const [open, setOpen] = useState(false);
  const [login, setLogin] = useState(false);
  const [account, setAccount] = useState(false);
  const [orders, setOrders] = useState(false);
  const [search, setSearch] = useState(false);
  const [cart, setCart] = useState(false);
  const [loggedIn, setLoggedIn] = useState(false);
  const count = useCart().reduce((sum, i) => sum + i.quantity, 0);

  useEffect(() => {
    const supabase = createClient();
    supabase.auth.getUser().then(({ data }) => setLoggedIn(!!data.user));
    const {
      data: { subscription },
    } = supabase.auth.onAuthStateChange((_event, session) => {
      setLoggedIn(!!session);
      if (!session) setOrders(false);
    });
    return () => subscription.unsubscribe();
  }, []);

  const active = (href: string) => (href === "/" ? path === "/" : path.startsWith(href));

  function onSearchClick() {
    setOpen(false);
    setSearch(true);
  }

  function onCartClick() {
    setOpen(false);
    setCart(true);
  }

  function onUserClick() {
    setOpen(false);
    if (!loggedIn) return setLogin(true);
    // The /account page already shows the popup.
    if (path !== "/account") setAccount(true);
  }

  function onOrdersClick() {
    setOpen(false);
    // The /account/orders page already shows the popup.
    if (path !== "/account/orders") setOrders(true);
  }

  const cartIcon = (
    <span className="relative">
      <ShoppingBag size={22} />
      {count > 0 && (
        <span className="absolute -end-2 -top-2 flex h-4 min-w-4 items-center justify-center rounded-full bg-gold px-1 text-[10px] font-bold text-black">
          {count}
        </span>
      )}
    </span>
  );

  return (
    <>
      <header
        className={`pointer-events-none sticky top-0 z-40 border-b border-white/10 bg-white/[0.03] backdrop-blur-xl backdrop-saturate-150 ${
          path === "/" ? "-mb-16 lg:-mb-20" : ""
        }`}
      >
        <div dir="ltr" className="mx-auto flex h-16 max-w-7xl items-center justify-center px-4 lg:grid lg:h-20 lg:grid-cols-[1fr_auto_1fr] lg:gap-3">
          <div className="pointer-events-auto flex h-13 items-center justify-self-start rounded-full border border-white/10 bg-black px-6 shadow-xl shadow-black/40 lg:bg-black/75 lg:px-4 lg:backdrop-blur-xl">
            <Logo />
          </div>

          <div>
            <DesktopIsland dir={direction} className="hidden lg:flex">
              {navLinks.map(({ href, ar, en }) => (
                <Link
                  key={href}
                  href={href}
                  data-island-item
                  data-active={active(href)}
                  aria-current={active(href) ? "page" : undefined}
                  className={`relative whitespace-nowrap rounded-full px-4 py-2.5 text-sm font-semibold transition-colors ${
                    active(href) ? "text-gold-light" : "hover:text-gold-light"
                  }`}
                >
                  {t(ar, en)}
                </Link>
              ))}
            </DesktopIsland>
          </div>

          <div className="justify-self-end">
            <DesktopIsland dir={direction} className="hidden lg:flex">
              <IslandButton label={t("بحث", "Search")} icon={<Search size={20} />} onClick={onSearchClick} />
              <IslandButton label={t("السلة", "Cart")} icon={cartIcon} onClick={onCartClick} />
              <IslandButton
                label={locale === "ar" ? "English" : "عربي"}
                icon={<span className="text-xs font-bold">{locale === "ar" ? "EN" : "ع"}</span>}
                onClick={toggleLanguage}
              />
              {loggedIn && <IslandButton label={t("طلباتي", "Orders")} icon={<Package size={20} />} onClick={onOrdersClick} />}
              <IslandButton
                label={loggedIn ? t("حسابي", "Account") : t("دخول", "Sign in")}
                icon={<UserRound size={20} />}
                onClick={onUserClick}
                gold={loggedIn}
              />
            </DesktopIsland>
          </div>
        </div>
      </header>

      {open && (
        <nav
          dir={direction}
          className="fixed inset-x-6 bottom-[calc(env(safe-area-inset-bottom)+6rem)] z-40 flex flex-col items-center gap-2 rounded-3xl border border-white/15 bg-black/70 p-4 shadow-2xl backdrop-blur-xl lg:hidden"
        >
          {navLinks.map(({ href, ar, en }) => (
            <Link
              key={href}
              href={href}
              onClick={() => setOpen(false)}
              className={`border-b-2 px-2 py-2 text-sm font-semibold ${active(href) ? "border-gold text-gold-light" : "border-transparent"}`}
            >
              {t(ar, en)}
            </Link>
          ))}
        </nav>
      )}

      <MobileDock
        items={[
          {
            id: "menu",
            label: t("القائمة", "Menu"),
            icon: open ? <X size={22} /> : <Menu size={22} />,
            onSelect: () => setOpen((v) => !v),
          },
          { id: "search", label: t("بحث", "Search"), icon: <Search size={22} />, onSelect: onSearchClick },
          { id: "cart", label: t("السلة", "Cart"), icon: cartIcon, onSelect: onCartClick },
          {
            id: "lang",
            label: t("تغيير اللغة", "Change language"),
            icon: <span className="text-sm font-bold">{locale === "ar" ? "EN" : "ع"}</span>,
            onSelect: toggleLanguage,
          },
          ...(loggedIn
            ? [{ id: "orders", label: t("طلباتي", "My orders"), icon: <Package size={22} />, onSelect: onOrdersClick }]
            : []),
          { id: "account", label: t("حسابي", "My account"), icon: <UserRound size={22} />, onSelect: onUserClick },
        ]}
      />

      {login && <LoginModal onClose={() => setLogin(false)} />}
      {account && <AccountModal onClose={() => setAccount(false)} />}
      <OrdersModal open={orders} onClose={() => setOrders(false)} />
      {search && <SearchModal onClose={() => setSearch(false)} />}
      {cart && (
        <CartModal
          onClose={() => setCart(false)}
          onLogin={() => {
            setCart(false);
            setLogin(true);
          }}
          onViewOrders={() => {
            setCart(false);
            onOrdersClick();
          }}
        />
      )}
    </>
  );
}