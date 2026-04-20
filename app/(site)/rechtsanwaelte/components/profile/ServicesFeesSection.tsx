// app/(site)/avocati/components/profile/ServicesFeesSection.tsx
"use client";

import { useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { ChevronDown } from "lucide-react";
import type { PublicVendorServiceCategory } from "@/lib/services/lawyers/types";

type ServicesFeesSectionProps = {
  serviceCategories?: PublicVendorServiceCategory[];
};

export default function ServicesFeesSection({ serviceCategories = [] }: ServicesFeesSectionProps) {
  const [openId, setOpenId] = useState<string | null>(null);

  // Filter only active categories with active services
  const activeCategories = serviceCategories.filter(
    (category) => category.is_active && category.services.some((s) => s.is_active)
  );

  // If no services, show placeholder
  if (activeCategories.length === 0) {
    return (
      <section>
        <p className="text-sm text-text-primary">-</p>
      </section>
    );
  }

  const toggleAccordion = (id: string) => {
    setOpenId(openId === id ? null : id);
  };

  // Parse tags string into array
  const parseTags = (tags: string | null): string[] => {
    if (!tags || tags.trim() === "") return [];
    return tags.split(",").map((tag) => tag.trim()).filter(Boolean);
  };

  return (
    <section className="space-y-0">
      {activeCategories.map((category) => {
        const activeServices = category.services.filter((s) => s.is_active);
        const isOpen = openId === category.id;

        return (
          <div key={category.id} className="border-b border-neutral-200">
            {/* Trigger */}
            <button
              type="button"
              onClick={() => toggleAccordion(category.id)}
              className="w-full flex items-center justify-between pb-4 text-left hover:underline transition-all"
            >
              <span className="text-base font-medium text-text-primary">
                {category.name}
              </span>
              <motion.span
                initial={false}
                animate={{ rotate: isOpen ? 180 : 0 }}
                transition={{ duration: 0.3, ease: [0.4, 0, 0.2, 1] }}
                className="inline-flex"
              >
                <ChevronDown className="size-4 text-muted-foreground" />
              </motion.span>
            </button>

            {/* Content */}
            <AnimatePresence initial={false}>
              {isOpen && (
                <motion.div
                  initial={{ height: 0, opacity: 0 }}
                  animate={{ height: "auto", opacity: 1 }}
                  exit={{ height: 0, opacity: 0 }}
                  transition={{
                    height: { duration: 0.35, ease: [0.4, 0, 0.2, 1] },
                    opacity: { duration: 0.25, ease: "easeOut" },
                  }}
                  className="overflow-hidden"
                >
                  <div className="pb-4 space-y-4">
                    {activeServices.map((service) => {
                      const tags = parseTags(service.tags);

                      return (
                        <div
                          key={service.id}
                          className="flex items-start justify-between gap-4"
                        >
                          <div className="flex-1 space-y-1.5">
                            {/* Service Name */}
                            <span className="text-sm font-medium text-text-primary">
                              {service.name}
                            </span>

                            {/* Description */}
                            {service.description && (
                              <p className="text-xs text-placeholder">
                                {service.description}
                              </p>
                            )}

                            {/* Tags */}
                            {tags.length > 0 && (
                              <div className="flex flex-wrap gap-1.5 pt-1">
                                {tags.map((tag, index) => (
                                  <span
                                    key={`${service.id}-tag-${index}`}
                                    className="inline-flex items-center px-2 py-0.5 rounded-full text-[10px] font-medium bg-neutral-100 text-placeholder border border-neutral-200"
                                  >
                                    {tag}
                                  </span>
                                ))}
                              </div>
                            )}
                          </div>

                          {/* Price */}
                          <span className="text-sm font-semibold text-neutral-900 whitespace-nowrap">
                            {formatPrice(service.price)}
                          </span>
                        </div>
                      );
                    })}
                  </div>
                </motion.div>
              )}
            </AnimatePresence>
          </div>
        );
      })}
    </section>
  );
}

function formatPrice(price: string): string {
  const numericPrice = parseFloat(price);

  if (isNaN(numericPrice)) {
    return price;
  }

  const formattedPrice =
    numericPrice % 1 === 0 ? numericPrice.toFixed(0) : numericPrice.toFixed(2);

  return `${formattedPrice} lei`;
}