"use client";

import React from "react";
import Link from "next/link";
import Image from "next/image";

export default function HelpCenterPage() {
  const categories = [
    { title: "Buchungen", slug: "buchungen", icon: <path d="M8 7V3m8 4V3m-9 8h10M5 21h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v12a2 2 0 002 2z" /> },
    { title: "Zahlungen", slug: "zahlungen", icon: <path d="M3 10h18M7 15h1m4 0h1m-7 4h12a3 3 0 003-3V8a3 3 0 00-3-3H6a3 3 0 00-3 3v8a3 3 0 003 3z" /> },
    { title: "Rückerstattungen", slug: "rueckerstattungen", icon: <path d="M11 15l-3-3m0 0l3-3m-3 3h8M3 12a9 9 0 1118 0 9 9 0 01-18 0z" /> },
    { title: "Videoberatung", slug: "videoberatung", icon: <path d="M15 10l4.55-2.27A1 1 0 0121 8.62v6.76a1 1 0 01-1.45.89L15 14M5 5h10a2 2 0 012 2v10a2 2 0 01-2 2H5a2 2 0 01-2-2V7a2 2 0 012-2z" /> },
    { title: "Sicherheit", slug: "sicherheit", icon: <path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z" /> },
    { title: "Konto", slug: "konto", icon: <path d="M20 21v-2a4 4 0 00-4-4H8a4 4 0 00-4 4v2M12 7a4 4 0 100-8 4 4 0 000 8z" /> },
  ];

  const topTopics = [
    "Wie funktioniert die Online-Videoberatung?",
    "Zahlungsmöglichkeiten und Rechnungen",
    "Stornierungsbedingungen und Fristen",
    "Wie finde ich den richtigen Anwalt?",
    "Verifizierte Profile und Sicherheit",
    "Hilfe bei technischen Problemen"
  ];

  return (
    <div className="min-h-screen bg-background font-sans text-text-primary selection:bg-focus/10">
      {/* HEADER - Structură fixă conform cerinței tale */}
      <div className="border-b border-border bg-surface">
        <div className="mx-auto flex h-16 max-w-7xl items-center px-6 lg:px-12">
          <Link href="/help" className="flex items-center">
            <Image
              src="https://res.cloudinary.com/dupds8kwc/image/upload/q_auto/f_auto/v1776069522/logo_xyfz6q.png"
              alt="Juravia"
              width={140}
              height={38}
              priority
              className="h-8 w-auto lg:h-9"
            />
            <span className="ml-3 text-[17px] font-semibold tracking-tight text-text-primary">
              Hilfe-Center
            </span>
          </Link>
        </div>
      </div>

      <main className="mx-auto max-w-7xl px-6 lg:px-12">
        {/* HERO - Typography Airbnb Style (Fără Breadcrumbs) */}
        <section className="pt-20 pb-16 md:pt-28 md:pb-24">
          <h1 className="text-[42px] leading-[1.1] md:text-[64px] font-extrabold tracking-tighter text-text-primary mb-12">
            Hallo, wie können wir helfen?
          </h1>
          
          <div className="relative max-w-180">
            <div className="absolute inset-y-0 left-0 pl-6 flex items-center pointer-events-none">
              <svg className="h-5 w-5 text-text-primary" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth="3">
                <path d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" strokeLinecap="round" strokeLinejoin="round" />
              </svg>
            </div>
            <input
              type="search"
              placeholder="Suche nach Hilfe (z.B. Videoberatung)"
              className="w-full bg-surface border border-border rounded-full py-5 pl-14 pr-8 shadow-sticky hover:shadow-md focus:border-focus outline-none transition-all text-lg font-medium placeholder:text-placeholder"
            />
          </div>
        </section>

        {/* CATEGORY GRID - Spațiere mare, design curat */}
        <section className="mb-24">
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-x-8 gap-y-10">
            {categories.map((cat) => (
              <Link 
                key={cat.slug} 
                href={`/help/${cat.slug}`}
                className="group block"
              >
                <div className="mb-5 text-text-primary">
                  <svg className="h-10 w-10" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth="1.2" strokeLinecap="round" strokeLinejoin="round">
                    {cat.icon}
                  </svg>
                </div>
                <h2 className="text-[20px] font-bold tracking-tight group-hover:underline decoration-2 underline-offset-4">
                  {cat.title}
                </h2>
              </Link>
            ))}
          </div>
        </section>

        <hr className="border-border mb-20" />

        {/* TOP TOPICS - Listă simplă, accent pe text */}
        <section className="pb-32">
          <h2 className="text-[26px] font-extrabold tracking-tight mb-12">Top-Themen</h2>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-x-16 gap-y-8">
            {topTopics.map((topic, index) => (
              <Link 
                key={index}
                href="#"
                className="flex items-center justify-between py-1 group border-b border-transparent hover:border-border transition-all"
              >
                <span className="text-[18px] font-medium text-text-primary group-hover:underline decoration-1 underline-offset-4">
                  {topic}
                </span>
                <svg className="h-5 w-5 text-placeholder opacity-0 group-hover:opacity-100 transition-opacity" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth="3">
                  <path d="M9 5l7 7-7 7" strokeLinecap="round" strokeLinejoin="round" />
                </svg>
              </Link>
            ))}
          </div>
        </section>
      </main>
    </div>
  );
}