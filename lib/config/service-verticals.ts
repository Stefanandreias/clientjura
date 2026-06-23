// lib/config/service-verticals.ts
//
// Future-ready registry of Juravia service verticals (cross-product navigation,
// Booking-style). Today only "Rechtsanwälte" is live; the rest are present in
// config but marked `enabled: false` and must NOT be shown in the UI, linked,
// or labelled "Bald verfügbar". The switcher (ServiceVerticalNav) only renders
// when at least 2 verticals are enabled.
//
// When a new vertical launches: flip its `enabled` to true (and ship its page).

import type { ComponentType } from "react";
import {
  LawyersIcon,
  NotariesIcon,
  TaxAdvisorsIcon,
  AccountantsIcon,
} from "@/components/home/service-vertical-icons";

export type ServiceVerticalKey =
  | "lawyers"
  | "notaries"
  | "tax_advisors"
  | "accountants";

export type ServiceVertical = {
  key: ServiceVerticalKey;
  label: string;
  href: string;
  enabled: boolean;
  icon: ComponentType<{ className?: string }>;
  /** Optional accessible label for the link (falls back to `label`). */
  ariaLabel?: string;
};

export const SERVICE_VERTICALS: ServiceVertical[] = [
  {
    key: "lawyers",
    label: "Rechtsanwälte",
    href: "/",
    enabled: true,
    icon: LawyersIcon,
    ariaLabel: "Rechtsanwälte auf Juravia",
  },
  {
    key: "notaries",
    label: "Notare",
    href: "/notare",
    enabled: false,
    icon: NotariesIcon,
    ariaLabel: "Notare auf Juravia",
  },
  {
    key: "tax_advisors",
    label: "Steuerberater",
    href: "/steuerberater",
    enabled: false,
    icon: TaxAdvisorsIcon,
    ariaLabel: "Steuerberater auf Juravia",
  },
  {
    key: "accountants",
    label: "Buchhalter",
    href: "/buchhalter",
    enabled: false,
    icon: AccountantsIcon,
    ariaLabel: "Buchhalter auf Juravia",
  },
];

/**
 * Only verticals that are live/available to the public.
 * The switcher renders nothing unless this list has 2+ entries.
 */
export const ENABLED_SERVICE_VERTICALS: ServiceVertical[] =
  SERVICE_VERTICALS.filter((v) => v.enabled);
