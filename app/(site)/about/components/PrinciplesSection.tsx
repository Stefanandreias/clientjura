"use client";

import { useId, useState } from "react";
import Image from "next/image";
import { AnimatePresence, LazyMotion, domAnimation, m } from "framer-motion";

type Principle = {
  id: string;
  title: string;
  body: string;
};

const PRINCIPLES: Principle[] = [
  {
    id: "voice",
    title: "Give people a voice",
    body:
      "People deserve to be heard and to have a voice — even when that means defending the rights of people we disagree with.",
  },
  {
    id: "community",
    title: "Build connection and community",
    body:
      "We help people find the right professional and move forward with clarity, so decisions feel less uncertain and more grounded in real context.",
  },
  {
    id: "everyone",
    title: "Serve everyone",
    body:
      "We design for clarity and accessibility, so the experience works for first-time users and complex, time-sensitive needs alike.",
  },
  {
    id: "privacy",
    title: "Keep people safe and protect privacy",
    body:
      "We build privacy and safety into the product by default — with clear controls and careful data handling across the entire flow.",
  },
  {
    id: "opportunity",
    title: "Promote economic opportunity",
    body:
      "We help professionals present their work transparently and help people choose faster — better matching leads to better outcomes.",
  },
];

export default function PrinciplesSection() {
  const [openId, setOpenId] = useState<string | null>(null); // implicit închise
  const baseId = useId();

  const toggle = (id: string) => setOpenId((prev) => (prev === id ? null : id));

  return (
    <LazyMotion features={domAnimation}>
      <section className="bg-white">
        {/* IMPORTANT: max-w 1600 pe toată secțiunea */}
        <div className="mx-auto w-full max-w-[1600px] px-6 py-24 lg:px-[72px]">
          <div className="grid grid-cols-1 gap-14 lg:grid-cols-[1fr_560px] lg:items-start lg:gap-16">
            {/* LEFT */}
            <div>
              <h2 className="text-[#1c2b33] text-4xl font-semibold tracking-tight">
                Our principles
              </h2>

              <p className="mt-4 max-w-xl text-sm leading-6 text-[#1c2b33]/70">
                We build Enact with clarity, trust, and safety — connecting people with professionals across
                multiple categories, in a predictable, structured experience.
              </p>

              {/* divider like Meta */}
              <div className="mt-10 h-px w-full bg-[#1c2b33]/10" />

              <div className="mt-6">
                {PRINCIPLES.map((item) => {
                  const isOpen = openId === item.id;
                  const panelId = `${baseId}-${item.id}`;

                  return (
                    <m.div key={item.id} layout className="mb-4 last:mb-0">
                      {/* OPEN STATE: flat between separators (Meta style) */}
                      {isOpen ? (
                        <div className="border-b border-[#1c2b33]/10 pb-6">
                          <button
                            type="button"
                            onClick={() => toggle(item.id)}
                            aria-expanded
                            aria-controls={panelId}
                            className="w-full text-left"
                          >
                            <div className="flex items-start justify-between gap-6">
                              <div className="text-[#1c2b33] text-lg font-semibold">
                                {item.title}
                              </div>

                              <span className="shrink-0">
                                <span className="grid h-9 w-9 place-items-center rounded-full border border-[#1c2b33]/15 bg-white text-[#1c2b33]">
                                  <MinusIcon />
                                </span>
                              </span>
                            </div>
                          </button>

                          <AnimatePresence initial={false} mode="wait">
                            <m.div
                                key={panelId}
                                id={panelId}
                                layout
                                initial={{ height: 0, opacity: 0 }}
                                animate={{ height: "auto", opacity: 1 }}
                                exit={{ height: 0, opacity: 0 }}
                                transition={{
                                height: { duration: 0.55, ease: [0.16, 1, 0.3, 1] },
                                opacity: { duration: 0.35, ease: "easeOut" },
                                }}
                                className="overflow-hidden"
                            >
                                <m.p
                                initial={{ y: 10, opacity: 0 }}
                                animate={{ y: 0, opacity: 1 }}
                                exit={{ y: 10, opacity: 0 }}
                                transition={{
                                    duration: 0.45,
                                    ease: [0.16, 1, 0.3, 1],
                                }}
                                className="mt-3 max-w-xl text-sm leading-6 text-[#1c2b33]/70"
                                >
                                {item.body}
                                </m.p>
                            </m.div>
                            </AnimatePresence>

                        </div>
                      ) : (
                        /* CLOSED STATE: card EXACT pe CSS-ul tău */
                        <button
                          type="button"
                          onClick={() => toggle(item.id)}
                          aria-expanded={false}
                          aria-controls={panelId}
                          className={[
                            "w-full text-left",
                            "block box-border cursor-pointer",
                            "rounded-[24px]",
                            "bg-[#f8f9fb] border border-transparent",
                            "px-[30px] py-[32px]",
                            "transition-[padding,background,border-radius,border-color] duration-[333ms] ease-out",
                            "hover:bg-[#f2f4f8]",
                          ].join(" ")}
                        >
                          <div className="flex items-center justify-between gap-6">
                            <div className="text-[#1c2b33] text-lg font-semibold">
                              {item.title}
                            </div>

                            <span className="shrink-0">
                              <span className="grid h-9 w-9 place-items-center rounded-full border border-[#1c2b33]/15 bg-white text-[#1c2b33]">
                                <PlusIcon />
                              </span>
                            </span>
                          </div>
                        </button>
                      )}
                    </m.div>
                  );
                })}
              </div>
            </div>

            {/* RIGHT IMAGE */}
            <div className="lg:pt-6">
              <div className="overflow-hidden rounded-3xl bg-[#f8f9fb]">
                <Image
                  src="/about/principles.jpg"
                  alt="Enact principles"
                  width={1120}
                  height={1320}
                  className="h-auto w-full object-cover"
                />
              </div>
            </div>
          </div>
        </div>
      </section>
    </LazyMotion>
  );
}

function PlusIcon() {
  return (
    <svg width="18" height="18" viewBox="0 0 24 24" fill="none" aria-hidden="true">
      <path
        d="M12 5v14M5 12h14"
        stroke="currentColor"
        strokeWidth="2"
        strokeLinecap="round"
      />
    </svg>
  );
}

function MinusIcon() {
  return (
    <svg width="18" height="18" viewBox="0 0 24 24" fill="none" aria-hidden="true">
      <path
        d="M5 12h14"
        stroke="currentColor"
        strokeWidth="2"
        strokeLinecap="round"
      />
    </svg>
  );
}
