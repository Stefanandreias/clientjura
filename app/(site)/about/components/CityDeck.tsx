"use client";

import Link from "next/link";
import { useState, type MouseEvent } from "react";
import { motion, useReducedMotion } from "framer-motion";

/* Card-stack interactiv. Animația folosește `layout` + `layoutDependency`
   pe ordinea cardurilor; tranziție 0.8s easeInOut. Click pe card =>
   cardul vine în față. Click pe textul orașului => navighează (stopPropagation
   ca să nu se declanșeze și activarea cardului). */

type City = { label: string; href: string; bg: string };

const CITIES: City[] = [
  { label: "Wien",      href: "/rechtsanwaelte/wien",      bg: "#f4f9f6" },
  { label: "Graz",      href: "/rechtsanwaelte/graz",      bg: "#f7f5fb" },
  { label: "Linz",      href: "/rechtsanwaelte/linz",      bg: "#fbf6f5" },
  { label: "Salzburg",  href: "/rechtsanwaelte/salzburg",  bg: "#f5f9fc" },
  { label: "Innsbruck", href: "/rechtsanwaelte/innsbruck", bg: "#fbfaf5" },
];

const OFFSET = 24;

export default function CityDeck() {
  const reduce = useReducedMotion() ?? false;
  // ordinea curentă a cardurilor; primul element = cardul din față
  const [order, setOrder] = useState<number[]>(() => CITIES.map((_, i) => i));

  function bringToFront(idx: number) {
    setOrder((prev) =>
      prev[0] === idx ? prev : [idx, ...prev.filter((i) => i !== idx)]
    );
  }

  function handleLinkClick(e: MouseEvent<HTMLAnchorElement>, idx: number) {
    // navigația continuă; oprim bubbling-ul ca să nu se mai declanșeze
    // și onClick-ul cardului (care doar aduce cardul în față)
    e.stopPropagation();
    bringToFront(idx);
  }

  const n = CITIES.length;

  return (
    <div className="relative mx-auto h-[306px] w-[306px] sm:h-[346px] sm:w-[346px]">
      {order.map((cityIdx, pos) => {
        const city = CITIES[cityIdx];
        return (
          <motion.div
            key={city.label}
            layout
            layoutDependency={order}
            transition={{ duration: reduce ? 0 : 0.8, ease: "easeInOut" }}
            onClick={() => bringToFront(cityIdx)}
            style={{
              top: pos * OFFSET,
              left: pos * OFFSET,
              zIndex: n - pos,
              background: `linear-gradient(${city.bg}, ${city.bg}) padding-box, var(--deck-border) border-box`,
            }}
            className="absolute flex size-[210px] cursor-pointer flex-col justify-between rounded-3xl border-2 border-transparent p-6 transition-colors duration-200 [--deck-border:linear-gradient(90deg,#cc66ef,#f75eba,#64a6f7)] hover:[--deck-border:linear-gradient(#10e656,#10e656)] sm:size-[250px]"
          >
            <span className="text-[10px] font-semibold uppercase tracking-[0.2em] text-placeholder">
              Stadt
            </span>
            <Link
              href={city.href}
              onClick={(e) => handleLinkClick(e, cityIdx)}
              aria-label={`Rechtsanwälte in ${city.label} finden`}
              className="text-[40px] font-bold leading-none text-primar hover:underline sm:text-[48px]"
            >
              {city.label}
            </Link>
            <span className="text-xs text-text-secondary">Anwälte ansehen</span>
          </motion.div>
        );
      })}
    </div>
  );
}
