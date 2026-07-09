"use client";

import React from "react";
import Link from "next/link";
import Image from "next/image";
import dynamic from "next/dynamic";
import { motion, AnimatePresence, useReducedMotion } from "framer-motion";
import MobileNav from "@/components/global/MobileNav";
import { useAuth } from "@/context/AuthContext";
import { useFavorites } from "@/lib/hooks/useFavorites";

/* ===== Lazy components ===== */
const AuthMobile = dynamic(() => import("@/components/global/AuthMobile"), {
  ssr: false,
});

const AccountModal = dynamic(() => import("@/components/global/AccountModal"), {
  ssr: false,
});

const Header: React.FC = () => {
  const { user, isAuthenticated, logout } = useAuth();
  const prefersReducedMotion = useReducedMotion();

  // Favorites count — reuse the shared localStorage-backed store (no duplicate state).
  // `isInitialized` is false on the server and first client render, so the badge
  // only appears after hydration → no mismatch.
  const { favorites, isInitialized: favoritesReady } = useFavorites();
  const favoritesCount = favorites.length;

  // ==== State UI ====
  const [mobileOpen, setMobileOpen] = React.useState(false);
  const [authOpen, setAuthOpen] = React.useState(false);
  const [accountMenuOpen, setAccountMenuOpen] = React.useState(false);
  const [accountModalOpen, setAccountModalOpen] = React.useState(false);

  // Refs
  const accountMenuRef = React.useRef<HTMLDivElement>(null);
  const accountBtnRef = React.useRef<HTMLButtonElement>(null);

  // DRY: Inițiala utilizatorului
  const userInitial =
    user?.first_name?.[0]?.toUpperCase() ||
    user?.email?.[0]?.toUpperCase() ||
    "U";

  // Close dropdown la click în afară + ESC
  React.useEffect(() => {
    if (!accountMenuOpen) return;

    const onDocMouse = (event: MouseEvent) => {
      const target = event.target as Node;
      const root = accountMenuRef.current;

      if (root && !root.contains(target)) {
        setAccountMenuOpen(false);
      }
    };

    const onKey = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        setAccountMenuOpen(false);
        accountBtnRef.current?.focus();
      }
    };

    document.addEventListener("mousedown", onDocMouse);
    document.addEventListener("keydown", onKey);

    return () => {
      document.removeEventListener("mousedown", onDocMouse);
      document.removeEventListener("keydown", onKey);
    };
  }, [accountMenuOpen]);

  const handleLogout = async () => {
    setAccountMenuOpen(false);
    await logout();
  };

  return (
    <>
      <header className="relative z-50 h-16 bg-header">
        <div className="h-full">
          <div className="mx-auto h-full box-border w-full min-w-0 max-w-full xl:max-w-350 flex items-center justify-between px-4 sm:px-6">
            {/* Logo */}
            <Link
              href="/"
              className="flex items-center"
              aria-label="Zurück zur Startseite"
            >
              <Image
                src="https://res.cloudinary.com/dupds8kwc/image/upload/q_auto/f_auto/v1776069522/logo_xyfz6q.png"
                alt="Juravia Logo"
                width={36}
                height={36}
                priority
                className="h-9 w-9 object-contain"
              />
              <span className="ml-2 text-xl font-bold text-white">
                Juravia
              </span>
            </Link>

            {/* Right cluster */}
            <div className="flex items-center gap-3 sm:gap-5">
              {/* Rechtliche Artikel (desktop text link) + separator */}
              <div className="hidden lg:flex items-center gap-4">
                <Link
                  href="/rechtstipps"
                  className="text-[15px] font-semibold tracking-tight text-white/90 transition-colors hover:text-white"
                >
                  Rechtliche Artikel
                </Link>
                <span aria-hidden="true" className="h-5 w-px bg-white/25" />
              </div>

              {/* Help Link */}
              <Link
                href="/help"
                className="group hidden sm:inline-flex items-center justify-center cursor-pointer
                           h-12 w-12 rounded-sm hover:bg-[#094f41]
                           ring-0 hover:ring-1 hover:ring-[#424242]
                           transition-[ring-color,ring-width,background-color] duration-150 ease-out
                           focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-[#424242]/60"
                aria-label="Support öffnen"
                title="Support"
              >
                <Icons.Support />
              </Link>

              {/* Favorites Link (desktop only) — same style as the Support button */}
              <Link
                href="/favorite"
                className="group relative hidden sm:inline-flex items-center justify-center cursor-pointer
                           h-12 w-12 rounded-sm hover:bg-[#094f41]
                           ring-0 hover:ring-1 hover:ring-[#424242]
                           transition-[ring-color,ring-width,background-color] duration-150 ease-out
                           focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-[#424242]/60"
                aria-label={`Favoriten öffnen${favoritesReady && favoritesCount > 0 ? ` (${favoritesCount})` : ""}`}
                title="Favoriten"
              >
                <Icons.Heart />
                {favoritesReady && favoritesCount > 0 && (
                  <span
                    className="absolute top-1.5 right-1.5 min-w-[18px] h-[18px] px-1
                               inline-flex items-center justify-center
                               rounded-full bg-red-600 text-white text-[11px] font-semibold leading-none
                               ring-2 ring-header"
                    aria-hidden="true"
                  >
                    {favoritesCount}
                  </span>
                )}
              </Link>

              {/* CTA: Kanzlei eintragen - external link */}
              <div className="hidden lg:block">
                <a
                  href="https://join.juravia.at"
                  className="group inline-block rounded-full text-white hover:text-white px-4 py-2.5 text-[15px] tracking-tight font-semibold"
                >
                  <span className="inline-block transition-transform duration-150 ease-out transform-gpu group-hover:scale-[1.01]">
                    Kanzlei eintragen
                  </span>
                </a>
              </div>

              {/* AUTH DESKTOP */}
              <div className="hidden lg:block">
                {!isAuthenticated ? (
                  <button
                    type="button"
                    onClick={() => setAuthOpen(true)}
                    aria-label="Anmelden"
                    className="
                      group inline-block cursor-pointer rounded-full
                      text-text-primary hover:text-text-primary tracking-tight
                      px-4 py-2.5 text-[15px] font-semibold bg-white
                      transition-[transform,color,border-color,background-color] duration-150 ease-out
                    "
                  >
                    <span className="inline-block transform-gpu transition-transform duration-150 ease-out group-hover:scale-[1.01]">
                      Anmelden
                    </span>
                  </button>
                ) : (
                  <div className="relative" ref={accountMenuRef}>
                    <button
                      ref={accountBtnRef}
                      type="button"
                      onClick={() => setAccountMenuOpen((value) => !value)}
                      className="
                        group inline-flex items-center justify-center cursor-pointer
                        h-12 w-12 rounded-full bg-[#094f41]
                        ring-0 hover:ring-1 hover:ring-[#424242]
                        transition-[ring-color,ring-width,background-color,transform] duration-150 ease-out
                        focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-[#424242]/60
                      "
                      aria-label="Konto-Menü"
                      aria-haspopup="menu"
                      aria-expanded={accountMenuOpen}
                      aria-controls="account-menu"
                    >
                      <div className="flex items-center justify-center w-7 h-7 rounded-full bg-circle text-white font-semibold transform-gpu will-change-transform transition-transform duration-150 ease-out group-hover:scale-[1.035]">
                        <span className="inline-block transform-gpu will-change-transform transition-transform duration-150 ease-out group-hover:scale-[1.04]">
                          {userInitial}
                        </span>
                      </div>
                    </button>

                    <AnimatePresence>
                      {accountMenuOpen && (
                        <motion.div
                          id="account-menu"
                          role="menu"
                          initial={{ opacity: 0, y: -10, scale: 0.95 }}
                          animate={{ opacity: 1, y: 0, scale: 1 }}
                          exit={{ opacity: 0, y: -10, scale: 0.95 }}
                          transition={{ duration: 0.15 }}
                          className="absolute right-0 mt-2 w-64 rounded-lg bg-surface shadow-2xl border border-border py-2"
                        >
                          <Link
                            href="/myaccount"
                            role="menuitem"
                            className="flex gap-2.5 px-4 py-3 text-sm text-fg hover:bg-gray-100 transition-colors"
                            onClick={() => setAccountMenuOpen(false)}
                          >
                            <Icons.Account /> Mein Konto
                          </Link>

                          <Link
                            href="/myaccount/appointments"
                            role="menuitem"
                            className="flex gap-2.5 px-4 py-3 text-sm text-fg hover:bg-gray-100 transition-colors"
                            onClick={() => setAccountMenuOpen(false)}
                          >
                            <Icons.Appointments /> Meine Termine
                          </Link>

                          <Link
                            href="/settings"
                            role="menuitem"
                            className="flex gap-2.5 px-4 py-3 text-sm text-fg hover:bg-gray-100 transition-colors"
                            onClick={() => setAccountMenuOpen(false)}
                          >
                            <Icons.Rewards /> Prämien und Guthaben
                          </Link>

                          <Link
                            href="/settings"
                            role="menuitem"
                            className="flex gap-2.5 px-4 py-3 text-sm text-fg hover:bg-gray-100 transition-colors"
                            onClick={() => setAccountMenuOpen(false)}
                          >
                            <Icons.Reviews /> Bewertungen
                          </Link>

                          <Link
                            href="/favorite/"
                            role="menuitem"
                            className="flex gap-2.5 px-4 py-3 text-sm text-fg hover:bg-gray-100 transition-colors"
                            onClick={() => setAccountMenuOpen(false)}
                          >
                            <Icons.Favorites /> Favoriten
                          </Link>

                          <div className="border-t border-border mt-2 pt-2">
                            <button
                              type="button"
                              onClick={handleLogout}
                              className="w-full flex gap-2.5 text-left px-4 py-3 text-sm text-fg hover:bg-gray-100 transition-colors"
                              role="menuitem"
                            >
                              <Icons.Logout /> Abmelden
                            </button>
                          </div>
                        </motion.div>
                      )}
                    </AnimatePresence>
                  </div>
                )}
              </div>

              {/* MOBILE AUTH */}
              <AnimatePresence mode="wait">
                {!isAuthenticated ? (
                  <motion.button
                    key="login-icon-mobile"
                    type="button"
                    initial={
                      prefersReducedMotion ? false : { opacity: 0, scale: 0.9 }
                    }
                    animate={
                      prefersReducedMotion ? {} : { opacity: 1, scale: 1 }
                    }
                    exit={
                      prefersReducedMotion ? {} : { opacity: 0, scale: 0.9 }
                    }
                    transition={{ duration: prefersReducedMotion ? 0 : 0.2 }}
                    whileTap={prefersReducedMotion ? {} : { scale: 0.98 }}
                    aria-label="Benutzer"
                    className="inline-flex rounded-sm p-3 lg:hidden cursor-pointer select-none transform-gpu hover:bg-[#094f41] active:bg-[#232323] transition-[transform,background-color] duration-100 ease-out"
                    onClick={() => setAuthOpen(true)}
                  >
                    <Icons.UserMobile />
                  </motion.button>
                ) : (
                  <motion.button
                    key="profile-icon-mobile"
                    type="button"
                    initial={
                      prefersReducedMotion ? false : { opacity: 0, scale: 0.9 }
                    }
                    animate={
                      prefersReducedMotion ? {} : { opacity: 1, scale: 1 }
                    }
                    exit={
                      prefersReducedMotion ? {} : { opacity: 0, scale: 0.9 }
                    }
                    transition={{ duration: prefersReducedMotion ? 0 : 0.2 }}
                    whileTap={prefersReducedMotion ? {} : { scale: 0.98 }}
                    aria-label="Konto"
                    className="inline-flex items-center justify-center rounded-sm p-2.5 lg:hidden cursor-pointer select-none transform-gpu hover:bg-[#094f41] active:bg-[#232323] transition-[transform,background-color] duration-100 ease-out"
                    onClick={() => setAccountModalOpen(true)}
                  >
                    <div className="flex items-center justify-center w-6 h-6 rounded-full cursor-pointer bg-circle text-secondary-fg font-semibold text-sm">
                      {userInitial}
                    </div>
                  </motion.button>
                )}
              </AnimatePresence>

              {/* Hamburger */}
              <button
                type="button"
                aria-label="Menü öffnen"
                className="inline-flex rounded-sm p-3 cursor-pointer hover:bg-[#094f41] lg:hidden"
                onClick={() => setMobileOpen(true)}
              >
                <Icons.Menu />
              </button>
            </div>
          </div>
        </div>
      </header>

      {/* Portals */}
      {mobileOpen && (
        <MobileNav open={mobileOpen} onClose={() => setMobileOpen(false)} />
      )}

      {authOpen && (
        <AuthMobile open={authOpen} onClose={() => setAuthOpen(false)} />
      )}

      {accountModalOpen && (
        <AccountModal
          open={accountModalOpen}
          onClose={() => setAccountModalOpen(false)}
        />
      )}
    </>
  );
};

export default Header;

/* ===== SVG Icons ===== */
const Icons = {
  Support: () => (
    <svg
      xmlns="http://www.w3.org/2000/svg"
      viewBox="0 0 24 24"
      fill="#fff"
      width="24px"
    >
      <path d="M9.75 9a2.25 2.25 0 1 1 3 2.122 2.25 2.25 0 0 0-1.5 2.122v1.006a.75.75 0 0 0 1.5 0v-1.006c0-.318.2-.602.5-.708A3.75 3.75 0 1 0 8.25 9a.75.75 0 1 0 1.5 0M12 16.5a1.125 1.125 0 1 0 0 2.25 1.125 1.125 0 0 0 0-2.25.75.75 0 0 0 0 1.5.375.375 0 1 1 0-.75.375.375 0 0 1 0 .75.75.75 0 0 0 0-1.5M22.5 12c0 5.799-4.701 10.5-10.5 10.5S1.5 17.799 1.5 12 6.201 1.5 12 1.5 22.5 6.201 22.5 12m1.5 0c0-6.627-5.373-12-12-12S0 5.373 0 12s5.373 12 12 12 12-5.373 12-12" />
    </svg>
  ),

  Heart: () => (
    <svg
      xmlns="http://www.w3.org/2000/svg"
      viewBox="0 0 24 24"
      width="24px"
      fill="#fff"
    >
      <path d="m12.45 22.33-9.48-9.98c-1.9-1.9-1.9-4.99 0-6.99 1.9-1.9 4.99-1.9 6.99 0l1.6 1.6c.3.3.8.3 1.1 0l1.6-1.6c1.9-1.9 4.99-1.9 6.99 0 1.9 1.9 1.9 4.99 0 6.99l-9.58 9.98h1.1-.3Zm-1 1.1c.3.3.8.3 1.1 0l9.58-9.98c2.49-2.49 2.49-6.59 0-9.08s-6.59-2.49-9.08 0l-1.6 1.6h1.1l-1.6-1.6c-2.49-2.49-6.59-2.49-9.08 0s-2.49 6.59 0 9.08z"></path>
    </svg>
  ),

  Account: () => (
    <svg
      xmlns="http://www.w3.org/2000/svg"
      viewBox="0 0 24 24"
      width="16px"
      height="16px"
    >
      <path d="M16.5 6a4.5 4.5 0 1 1-9 0 4.5 4.5 0 0 1 9 0M18 6A6 6 0 1 0 6 6a6 6 0 0 0 12 0M3 23.25a9 9 0 1 1 18 0 .75.75 0 0 0 1.5 0c0-5.799-4.701-10.5-10.5-10.5S1.5 17.451 1.5 23.25a.75.75 0 0 0 1.5 0" />
    </svg>
  ),

  Appointments: () => (
    <svg
      xmlns="http://www.w3.org/2000/svg"
      viewBox="0 0 24 24"
      width="16px"
    >
      <path d="M22.5 13.5v8.25a.75.75 0 0 1-.75.75H2.25a.75.75 0 0 1-.75-.75V5.25a.75.75 0 0 1 .75-.75h19.5a.75.75 0 0 1 .75.75zm1.5 0V5.25A2.25 2.25 0 0 0 21.75 3H2.25A2.25 2.25 0 0 0 0 5.25v16.5A2.25 2.25 0 0 0 2.25 24h19.5A2.25 2.25 0 0 0 24 21.75zm-23.25-3h22.5a.75.75 0 0 0 0-1.5H.75a.75.75 0 0 0 0 1.5M7.5 6V.75a.75.75 0 0 0-1.5 0V6a.75.75 0 0 0 1.5 0M18 6V.75a.75.75 0 0 0-1.5 0V6A.75.75 0 0 0 18 6M5.095 14.03a.75.75 0 1 0 1.06-1.06.75.75 0 0 0-1.06 1.06m.53-1.28a1.125 1.125 0 1 0 0 2.25 1.125 1.125 0 0 0 0-2.25.75.75 0 0 0 0 1.5m-.53 6.53a.75.75 0 1 0 1.06-1.06.75.75 0 0 0-1.06 1.06m.53-1.28a1.125 1.125 0 1 0 0 2.25 1.125 1.125 0 0 0 0-2.25.75.75 0 0 0 0 1.5m5.845-3.97a.75.75 0 1 0 1.06-1.06.75.75 0 0 0-1.06 1.06m.53-1.28A1.125 1.125 0 1 0 12 15a1.125 1.125 0 0 0 0-2.25.75.75 0 0 0 0 1.5.375.375 0 1 1 0-.75.375.375 0 0 1 0 .75.75.75 0 0 0 0-1.5" />
    </svg>
  ),

  Rewards: () => (
    <svg
      xmlns="http://www.w3.org/2000/svg"
      viewBox="0 0 128 128"
      width="16px"
    >
      <path d="M111.44 29.38a1.335 1.335 0 0 0 0-.2V16.6a16.378 16.378 0 0 0-6.63-13.23A16.71 16.71 0 0 0 90 .68h-.17L17.7 28.91a3.867 3.867 0 0 0-.67.35A20 20 0 0 0 1.86 48.64V128h104.28c11.046 0 20-8.954 20-20V48.64a20 20 0 0 0-14.7-19.26zM92.4 8.32a8.75 8.75 0 0 1 7.6 1.45 8.491 8.491 0 0 1 3.43 6.83v12H40.38zM118.14 108c0 6.627-5.373 12-12 12H9.86V48.64c0-6.627 5.373-12 12-12h84.28c6.627 0 12 5.373 12 12zm-23-44.06c-7.942 0-14.38 6.438-14.38 14.38 0 7.942 6.438 14.38 14.38 14.38 7.942 0 14.38-6.438 14.38-14.38-.011-7.933-6.437-14.363-14.37-14.38zm0 20.76a6.38 6.38 0 1 1 6.38-6.38 6.39 6.39 0 0 1-6.37 6.38z" />
    </svg>
  ),

  Reviews: () => (
    <svg
      xmlns="http://www.w3.org/2000/svg"
      viewBox="0 0 24 24"
      width="16px"
      height="16px"
    >
      <path d="M18.004 0A5.975 5.975 0 0 0 13.5 9.936l-.177-.625-.657 3.78a.75.75 0 0 0 1.133.766l3.423-2.11-.562.092A5.996 5.996 0 1 0 17.999 0zM18 1.5a4.496 4.496 0 1 1-1.004 8.877.75.75 0 0 0-.562.093l-3.423 2.11 1.133.767.657-3.78a.75.75 0 0 0-.178-.625A4.475 4.475 0 0 1 17.996 1.5zM9.375 13.125a2.625 2.625 0 1 1-5.25 0 2.625 2.625 0 0 1 5.25 0m1.5 0a4.125 4.125 0 1 0-8.25 0 4.125 4.125 0 0 0 8.25 0m2.618 10.025a6.804 6.804 0 0 0-13.486 0 .75.75 0 1 0 1.486.2 5.304 5.304 0 0 1 10.514 0 .75.75 0 1 0 1.486-.2" />
    </svg>
  ),

  Favorites: () => (
    <svg
      xmlns="http://www.w3.org/2000/svg"
      viewBox="0 0 24 24"
      width="16px"
    >
      <path d="m12.45 22.33-9.48-9.98c-1.9-1.9-1.9-4.99 0-6.99 1.9-1.9 4.99-1.9 6.99 0l1.6 1.6c.3.3.8.3 1.1 0l1.6-1.6c1.9-1.9 4.99-1.9 6.99 0 1.9 1.9 1.9 4.99 0 6.99l-9.58 9.98h1.1-.3Zm-1 1.1c.3.3.8.3 1.1 0l9.58-9.98c2.49-2.49 2.49-6.59 0-9.08s-6.59-2.49-9.08 0l-1.6 1.6h1.1l-1.6-1.6c-2.49-2.49-6.59-2.49-9.08 0s-2.49 6.59 0 9.08z" />
    </svg>
  ),

  Logout: () => (
    <svg
      xmlns="http://www.w3.org/2000/svg"
      viewBox="0 0 128 128"
      width="16px"
    >
      <path d="m1.19 66.83 20 20a4.002 4.002 0 1 0 5.66-5.66L13.67 68H88a4 4 0 0 0 0-8H13.67l13.18-13.17a4.002 4.002 0 1 0-5.66-5.66l-20 20q-.275.28-.5.6s0 .11-.08.16a3 3 0 0 0-.28.53 2 2 0 0 0-.08.24 3 3 0 0 0-.15.51 3.9 3.9 0 0 0 0 1.58q.054.261.15.51.033.122.08.24.115.274.28.52c0 .06.05.11.08.16q.225.325.5.61m31.13 35c20.876 19.722 53.787 18.787 73.509-2.089 14.874-15.743 18.432-39.058 8.931-58.521-10.77-22.12-42-37.41-69.52-24a52 52 0 0 0-12.91 8.93 4.004 4.004 0 0 1-5.49-5.83 60 60 0 0 1 14.9-10.29C67.26-2.37 106.48 6 122 37.74c14.519 29.787 2.142 65.704-27.645 80.223-22.44 10.938-49.308 6.839-67.465-10.293a4 4 0 0 1 5.48-5.82z" />
    </svg>
  ),

  UserMobile: () => (
    <svg
      xmlns="http://www.w3.org/2000/svg"
      fill="white"
      viewBox="0 0 24 24"
      width="24px"
    >
      <path d="M16.5 9.75a4.5 4.5 0 1 1-9 0 4.5 4.5 0 0 1 9 0m1.5 0a6 6 0 1 0-12 0 6 6 0 0 0 12 0m1.445 10.597c-4.086-4.111-10.732-4.132-14.844-.046l-.046.046a.75.75 0 0 0 1.064 1.058l.04-.04a8.996 8.996 0 0 1 12.722.04.75.75 0 0 0 1.064-1.058M22.5 12c0 5.799-4.701 10.5-10.5 10.5S1.5 17.799 1.5 12 6.201 1.5 12 1.5 22.5 6.201 22.5 12m1.5 0c0-6.627-5.373-12-12-12S0 5.373 0 12s5.373 12 12 12 12-5.373 12-12" />
    </svg>
  ),

  Menu: () => (
    <svg
      xmlns="http://www.w3.org/2000/svg"
      fill="white"
      viewBox="0 0 24 24"
      width="20px"
    >
      <path d="M2.25 18.753h19.5a.75.75 0 0 0 0-1.5H2.25a.75.75 0 0 0 0 1.5m0-6h19.5a.75.75 0 0 0 0-1.5H2.25a.75.75 0 0 0 0 1.5m0-6h19.5a.75.75 0 0 0 0-1.5H2.25a.75.75 0 0 0 0 1.5" />
    </svg>
  ),
};