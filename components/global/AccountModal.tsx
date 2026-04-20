"use client";

import { useEffect, useCallback, memo } from "react";
import { AnimatePresence, motion, useReducedMotion } from "framer-motion";
import Link from "next/link";
import { useAuth } from "@/context/AuthContext";

type AccountModalProps = {
  open: boolean;
  onClose: () => void;
};

function AccountModal({ open, onClose }: AccountModalProps) {
  const { user, logout } = useAuth();
  const reduce = useReducedMotion();

  // Block scroll when modal is open
  useEffect(() => {
    if (!open) return;
    const prev = document.documentElement.style.overflow;
    document.documentElement.style.overflow = "hidden";
    
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose();
    };
    document.addEventListener("keydown", onKey);
    
    return () => {
      document.documentElement.style.overflow = prev;
      document.removeEventListener("keydown", onKey);
    };
  }, [open, onClose]);

  // Close modal when screen becomes desktop size (lg breakpoint = 1024px)
  useEffect(() => {
    if (!open) return;
    
    const handleResize = () => {
      if (window.innerWidth >= 1024) {
        onClose();
      }
    };
    
    window.addEventListener("resize", handleResize);
    
    return () => {
      window.removeEventListener("resize", handleResize);
    };
  }, [open, onClose]);

  const handleLogout = useCallback(async () => {
    await logout();
    onClose();
  }, [logout, onClose]);

  const duration = reduce ? 0 : 0.25;

  // Don't render anything if not open - improves performance
  if (!open) return null;

  return (
    <AnimatePresence mode="wait">
      <motion.div
        role="dialog"
        aria-modal="true"
        aria-label="Konto-Menü"
        className="fixed inset-0 z-9999 bg-white"
        initial={{ opacity: 0, scale: 0.95 }}
        animate={{ opacity: 1, scale: 1, transition: { duration, ease: "easeOut" } }}
        exit={{ opacity: 0, scale: 0.95, transition: { duration, ease: "easeIn" } }}
      >
        {/* Full screen panel */}
        <div className="flex flex-col h-full w-full">
          {/* Header with close button */}
          <div className="flex items-center justify-end px-4 my-2">
            <button
              onClick={onClose}
              className="p-2.5 cursor-pointer rounded-sm hover:bg-gray-100"
              aria-label="Schließen"
              type="button"
            >
              <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" width="16px"><path d="m13.31 12 6.89-6.89a.93.93 0 1 0-1.31-1.31L12 10.69 5.11 3.8A.93.93 0 0 0 3.8 5.11L10.69 12 3.8 18.89a.93.93 0 0 0 1.31 1.31L12 13.31l6.89 6.89a.93.93 0 1 0 1.31-1.31z"></path>
              </svg>
            </button>
          </div>

          {/* User Info Section */}
          <UserInfo user={user} />

          {/* Menu Items */}
          <nav className="flex-1 overflow-y-auto">
            <MenuItem
              href="/myaccount/"
              icon={<AccountIcon />}
              label="Mein Konto"
              onClick={onClose}
            />

            <MenuItem
              href="/myaccount/appointments/"
              icon={<BookingsIcon />}
              label="Termine"
              onClick={onClose}
            />

            <MenuItem
              href="/rewards"
              icon={<RewardsIcon />}
              label="Prämien und Guthaben"
              onClick={onClose}
            />

            <MenuItem
              href="/reviews"
              icon={<ReviewsIcon />}
              label="Bewertungen"
              onClick={onClose}
            />

            <MenuItem
              href="/favorite/"
              icon={<FavoritesIcon />}
              label="Favoriten"
              onClick={onClose}
            />

            {/* Logout Button */}
            <button
              onClick={handleLogout}
              className="w-full flex items-center gap-4 px-6 py-4 hover:bg-gray-50 transition-colors"
              type="button"
            >
              <div className="text-gray-700">
                <LogoutIcon />
              </div>
              <span className="text-sm text-[#1a1a1a] cursor-pointer font-normal">Abmelden</span>
            </button>
          </nav>
        </div>
      </motion.div>
    </AnimatePresence>
  );
}

// Memoized UserInfo component - prevents re-renders
const UserInfo = memo(function UserInfo({ user }: { user: any }) {
  const initial = user?.first_name?.[0]?.toUpperCase() || user?.email?.[0]?.toUpperCase() || "U";
  const fullName = user?.first_name && user?.last_name 
    ? `${user.first_name} ${user.last_name}`
    : user?.email || "User";

  return (
    <div className="p-6">
      <div className="flex items-center gap-4">
        <div className="flex items-center justify-center w-12 h-12 rounded-full bg-[#FEBB02] text-white font-bold text-xl">
          {initial}
        </div>
        
        <div>
          <h2 className="text-lg font-semibold text-gray-900">
            {fullName}
          </h2>
          <p className="text-xs text-genius">Genius Stufe 1</p>
        </div>
      </div>
    </div>
  );
});

// Memoized MenuItem component
const MenuItem = memo(function MenuItem({
  href,
  icon,
  label,
  onClick,
}: {
  href: string;
  icon: React.ReactNode;
  label: string;
  onClick: () => void;
}) {
  return (
    <Link
      href={href}
      onClick={onClick}
      className="flex items-center gap-4 px-6 py-4 hover:bg-gray-100 transition-colors"
      prefetch={false}
    >
      <div className="text-gray-700">{icon}</div>
      <span className="text-sm text-[#1a1a1a] font-normal">{label}</span>
    </Link>
  );
});

// Extracted icon components - can be lazy loaded if needed
function AccountIcon() {
  return (
    <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" width="20px">
      <path d="M16.5 6a4.5 4.5 0 1 1-9 0 4.5 4.5 0 0 1 9 0M18 6A6 6 0 1 0 6 6a6 6 0 0 0 12 0M3 23.25a9 9 0 1 1 18 0 .75.75 0 0 0 1.5 0c0-5.799-4.701-10.5-10.5-10.5S1.5 17.451 1.5 23.25a.75.75 0 0 0 1.5 0"></path>
    </svg>
  );
}

function BookingsIcon() {
  return (
    <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" width="20px">
      <path d="M22.5 13.5v8.25a.75.75 0 0 1-.75.75H2.25a.75.75 0 0 1-.75-.75V5.25a.75.75 0 0 1 .75-.75h19.5a.75.75 0 0 1 .75.75zm1.5 0V5.25A2.25 2.25 0 0 0 21.75 3H2.25A2.25 2.25 0 0 0 0 5.25v16.5A2.25 2.25 0 0 0 2.25 24h19.5A2.25 2.25 0 0 0 24 21.75zm-23.25-3h22.5a.75.75 0 0 0 0-1.5H.75a.75.75 0 0 0 0 1.5M7.5 6V.75a.75.75 0 0 0-1.5 0V6a.75.75 0 0 0 1.5 0M18 6V.75a.75.75 0 0 0-1.5 0V6A.75.75 0 0 0 18 6M5.095 14.03a.75.75 0 1 0 1.06-1.06.75.75 0 0 0-1.06 1.06m.53-1.28a1.125 1.125 0 1 0 0 2.25 1.125 1.125 0 0 0 0-2.25.75.75 0 0 0 0 1.5.375.375 0 1 1 0-.75.375.375 0 0 1 0 .75.75.75 0 0 0 0-1.5m-.53 6.53a.75.75 0 1 0 1.06-1.06.75.75 0 0 0-1.06 1.06m.53-1.28a1.125 1.125 0 1 0 0 2.25 1.125 1.125 0 0 0 0-2.25.75.75 0 0 0 0 1.5.375.375 0 1 1 0-.75.375.375 0 0 1 0 .75.75.75 0 0 0 0-1.5m5.845-3.97a.75.75 0 1 0 1.06-1.06.75.75 0 0 0-1.06 1.06m.53-1.28A1.125 1.125 0 1 0 12 15a1.125 1.125 0 0 0 0-2.25.75.75 0 0 0 0 1.5.375.375 0 1 1 0-.75.375.375 0 0 1 0 .75.75.75 0 0 0 0-1.5m-.53 6.53a.75.75 0 1 0 1.06-1.06.75.75 0 0 0-1.06 1.06M12 18a1.125 1.125 0 1 0 0 2.25A1.125 1.125 0 0 0 12 18a.75.75 0 0 0 0 1.5.375.375 0 1 1 0-.75.375.375 0 0 1 0 .75.75.75 0 0 0 0-1.5m5.845-3.97a.75.75 0 1 0 1.06-1.06.75.75 0 0 0-1.06 1.06m.53-1.28a1.125 1.125 0 1 0 0 2.25 1.125 1.125 0 0 0 0-2.25.75.75 0 0 0 0 1.5.375.375 0 1 1 0-.75.375.375 0 0 1 0 .75.75.75 0 0 0 0-1.5m-.53 6.53a.75.75 0 1 0 1.06-1.06.75.75 0 0 0-1.06 1.06m.53-1.28a1.125 1.125 0 1 0 0 2.25 1.125 1.125 0 0 0 0-2.25.75.75 0 0 0 0 1.5.375.375 0 1 1 0-.75.375.375 0 0 1 0 .75.75.75 0 0 0 0-1.5"></path>
    </svg>
  );
}

function RewardsIcon() {
  return (
    <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 128 128" width="20px">
      <path d="M111.44 29.38a1.335 1.335 0 0 0 0-.2V16.6a16.378 16.378 0 0 0-6.63-13.23A16.71 16.71 0 0 0 90 .68h-.17L17.7 28.91a3.867 3.867 0 0 0-.67.35A20 20 0 0 0 1.86 48.64V128h104.28c11.046 0 20-8.954 20-20V48.64a20 20 0 0 0-14.7-19.26zM92.4 8.32a8.75 8.75 0 0 1 7.6 1.45 8.491 8.491 0 0 1 3.43 6.83v12H40.38zM118.14 108c0 6.627-5.373 12-12 12H9.86V48.64c0-6.627 5.373-12 12-12h84.28c6.627 0 12 5.373 12 12zm-23-44.06c-7.942 0-14.38 6.438-14.38 14.38 0 7.942 6.438 14.38 14.38 14.38 7.942 0 14.38-6.438 14.38-14.38-.011-7.933-6.437-14.363-14.37-14.38zm0 20.76a6.38 6.38 0 1 1 6.38-6.38 6.39 6.39 0 0 1-6.37 6.38z"></path>
    </svg>
  );
}

function ReviewsIcon() {
  return (
    <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" width="20px">
      <path d="M18.004 0A5.975 5.975 0 0 0 13.5 9.936l-.177-.625-.657 3.78a.75.75 0 0 0 1.133.766l3.423-2.11-.562.092A5.996 5.996 0 1 0 17.999 0zM18 1.5a4.496 4.496 0 1 1-1.004 8.877.75.75 0 0 0-.562.093l-3.423 2.11 1.133.767.657-3.78a.75.75 0 0 0-.178-.625A4.475 4.475 0 0 1 17.996 1.5zM9.375 13.125a2.625 2.625 0 1 1-5.25 0 2.625 2.625 0 0 1 5.25 0m1.5 0a4.125 4.125 0 1 0-8.25 0 4.125 4.125 0 0 0 8.25 0m2.618 10.025a6.804 6.804 0 0 0-13.486 0 .75.75 0 1 0 1.486.2 5.304 5.304 0 0 1 10.514 0 .75.75 0 1 0 1.486-.2"></path>
    </svg>
  );
}

function FavoritesIcon() {
  return (
    <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" width="20px">
      <path d="m12.45 22.33-9.48-9.98c-1.9-1.9-1.9-4.99 0-6.99 1.9-1.9 4.99-1.9 6.99 0l1.6 1.6c.3.3.8.3 1.1 0l1.6-1.6c1.9-1.9 4.99-1.9 6.99 0 1.9 1.9 1.9 4.99 0 6.99l-9.58 9.98h1.1-.3Zm-1 1.1c.3.3.8.3 1.1 0l9.58-9.98c2.49-2.49 2.49-6.59 0-9.08s-6.59-2.49-9.08 0l-1.6 1.6h1.1l-1.6-1.6c-2.49-2.49-6.59-2.49-9.08 0s-2.49 6.59 0 9.08z"></path>
    </svg>
  );
}

function LogoutIcon() {
  return (
    <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 128 128" width="20px">
      <path d="m1.19 66.83 20 20a4.002 4.002 0 1 0 5.66-5.66L13.67 68H88a4 4 0 0 0 0-8H13.67l13.18-13.17a4.002 4.002 0 1 0-5.66-5.66l-20 20q-.275.28-.5.6s0 .11-.08.16a3 3 0 0 0-.28.53 2 2 0 0 0-.08.24 3 3 0 0 0-.15.51 3.9 3.9 0 0 0 0 1.58q.054.261.15.51.033.122.08.24.115.274.28.52c0 .06.05.11.08.16q.225.325.5.61m31.13 35c20.876 19.722 53.787 18.787 73.509-2.089 14.874-15.743 18.432-39.058 8.931-58.521-10.77-22.12-42-37.41-69.52-24a52 52 0 0 0-12.91 8.93 4.004 4.004 0 0 1-5.49-5.83 60 60 0 0 1 14.9-10.29C67.26-2.37 106.48 6 122 37.74c14.519 29.787 2.142 65.704-27.645 80.223-22.44 10.938-49.308 6.839-67.465-10.293a4 4 0 0 1 5.48-5.82z"></path>
    </svg>
  );
}

// Export memoized version
export default memo(AccountModal);