// app/(site)/layout.tsx
import React from "react";
import Header from "@/components/global/Header";
import Footer from '@/components/global/Footer'

export default function SiteLayout({ children }: { children: React.ReactNode }) {
  return (
    <>
      <Header />
      {children}
      <Footer />
    </>
  );
}
