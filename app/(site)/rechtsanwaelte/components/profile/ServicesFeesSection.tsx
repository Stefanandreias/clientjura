"use client";

import { ChevronDown } from "lucide-react";
import { motion } from "framer-motion";
import { useEffect, useMemo, useState } from "react";
import { BusyIndicator } from "@/components/ui/busy-indicator";
import { Badge } from "@/components/ui/badge";
import { Collapsible, CollapsibleContent, CollapsibleTrigger } from "@/components/ui/collapsible";
import { Dialog, DialogClose, DialogContent, DialogDescription, DialogTitle } from "@/components/ui/dialog";
import { ScrollArea } from "@/components/ui/scroll-area";
import type {
  PublicVendorService,
  PublicVendorServiceGroup,
} from "@/lib/services/lawyers/types";

type ServicesFeesSectionProps = {
  serviceGroups?: PublicVendorServiceGroup[];
  /** Temporary response fallback while independently deployed clients refresh. */
  services?: PublicVendorService[];
};

type DomainPriceSummary = {
  label: string;
  value: string;
};

type ServicePricingPresentation = {
  label: string;
  value: string;
  detail?: string;
};

const INITIAL_DOMAIN_COUNT = 5;

function formatAmount(amount: string | null, currency: string): string | null {
  if (amount === null || amount === "") return null;

  const numericAmount = Number(amount);
  if (!Number.isFinite(numericAmount)) return amount;

  return new Intl.NumberFormat("de-AT", {
    style: "currency",
    currency,
    minimumFractionDigits: numericAmount % 1 === 0 ? 0 : 2,
    maximumFractionDigits: 2,
  }).format(numericAmount);
}

function toNumericAmount(value: string | null): number | null {
  if (value === null || value === "") return null;
  const numericValue = Number(value);
  return Number.isFinite(numericValue) ? numericValue : null;
}

/**
 * Temporary UI summary. A future profile endpoint can return this precomputed
 * per domain, but this deliberately avoids comparing euro, hourly and percent
 * prices against one another.
 */
function getDomainPriceSummary(services: PublicVendorService[]): DomainPriceSummary {
  const euroCandidates = services.flatMap((service) => {
    const sourceAmount = service.pricing_type === "range"
      ? service.minimum_amount
      : service.pricing_type === "fixed" || service.pricing_type === "from"
        ? service.price
        : null;
    const amount = toNumericAmount(sourceAmount);

    return amount === null ? [] : [{ amount, rawAmount: sourceAmount, currency: service.currency || "EUR" }];
  });

  if (euroCandidates.length > 0) {
    const lowest = euroCandidates.reduce((current, candidate) => (
      candidate.amount < current.amount ? candidate : current
    ));

    return {
      label: "Preis ab",
      value: formatAmount(lowest.rawAmount, lowest.currency) ?? "—",
    };
  }

  const hourlyCandidates = services.flatMap((service) => {
    if (service.pricing_type !== "hourly") return [];
    const amount = toNumericAmount(service.price);
    return amount === null ? [] : [{ amount, rawAmount: service.price, currency: service.currency || "EUR" }];
  });

  if (hourlyCandidates.length > 0) {
    const lowest = hourlyCandidates.reduce((current, candidate) => (
      candidate.amount < current.amount ? candidate : current
    ));

    return {
      label: "Stundensatz ab",
      value: `${formatAmount(lowest.rawAmount, lowest.currency) ?? "—"} / Std.`,
    };
  }

  const percentageCandidates = services.flatMap((service) => {
    if (service.pricing_type !== "percentage") return [];
    const rate = toNumericAmount(service.percentage_rate);
    return rate === null ? [] : [{ rate, basis: service.percentage_basis }];
  });

  if (percentageCandidates.length > 0) {
    const lowest = percentageCandidates.reduce((current, candidate) => (
      candidate.rate < current.rate ? candidate : current
    ));
    const rate = new Intl.NumberFormat("de-AT", { maximumFractionDigits: 2 }).format(lowest.rate);

    return {
      label: "Honorar ab",
      value: `${rate} %${lowest.basis ? ` des ${lowest.basis}` : ""}`,
    };
  }

  if (services.some((service) => service.pricing_type === "ratg_ahk")) {
    return { label: "Abrechnung", value: "nach RATG / AHK" };
  }

  return { label: "Preis", value: "auf Anfrage" };
}

function joinPriceRange(
  minimumAmount: string | null,
  maximumAmount: string | null,
  currency: string,
): string | null {
  const minimum = formatAmount(minimumAmount, currency);
  const maximum = formatAmount(maximumAmount, currency);

  if (minimum && maximum) return `${minimum} – ${maximum}`;
  if (minimum) return `ab ${minimum}`;
  if (maximum) return `bis ${maximum}`;

  return null;
}

function getServicePricing(service: PublicVendorService): ServicePricingPresentation {
  const currency = service.currency || "EUR";
  const amount = formatAmount(service.price, currency);
  const range = joinPriceRange(service.minimum_amount, service.maximum_amount, currency);

  switch (service.pricing_type) {
    case "fixed":
      return { label: "Festpreis", value: amount ?? "Preis auf Anfrage" };
    case "from":
      return { label: "Preis ab", value: amount ? `ab ${amount}` : "Preis auf Anfrage" };
    case "hourly":
      return { label: "Stundensatz", value: amount ? `${amount} / Std.` : "Preis auf Anfrage" };
    case "range":
      return { label: "Preisrahmen", value: range ?? "Preis auf Anfrage" };
    case "percentage": {
      const rate = toNumericAmount(service.percentage_rate);
      const formattedRate = rate === null
        ? null
        : new Intl.NumberFormat("de-AT", { maximumFractionDigits: 2 }).format(rate);
      const basis = service.percentage_basis ? ` des ${service.percentage_basis}` : "";

      return {
        label: "Honorar",
        value: formattedRate ? `${formattedRate} %${basis}` : "Preis auf Anfrage",
        detail: range ?? undefined,
      };
    }
    case "ratg_ahk":
      return { label: "Tarif", value: "nach RATG / AHK" };
    case "on_request":
    default:
      return { label: "Preis", value: "auf Anfrage" };
  }
}

type DomainListItemProps = {
  group: PublicVendorServiceGroup;
  onSelect: (key: string) => void;
};

function DomainListItem({ group, onSelect }: DomainListItemProps) {
  const priceSummary = getDomainPriceSummary(group.services);

  return (
    <button
      type="button"
      onClick={() => onSelect(group.key)}
      aria-haspopup="dialog"
      className="flex w-full items-center gap-3 py-2 text-left focus-visible:z-10 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-focus"
    >
      <div className="min-w-0 flex-1">
        <p className="truncate text-base font-semibold leading-5 text-[#0064d9]">
          {group.label}
        </p>
        <p className="mt-0.5 text-xs leading-4 text-placeholder">
          {group.services.length} angebotene {group.services.length === 1 ? "Leistung" : "Leistungen"}
        </p>
      </div>

      <div className="shrink-0 text-right">
        <p className="text-xs leading-4 text-placeholder">{priceSummary.label}</p>
        <p className="mt-0.5 text-sm font-semibold leading-5 text-text-primary">
          {priceSummary.value}
        </p>
      </div>
    </button>
  );
}

type ServiceCatalogRowProps = {
  service: PublicVendorService;
};

function ServiceCatalogRow({ service }: ServiceCatalogRowProps) {
  const [isDescriptionOpen, setIsDescriptionOpen] = useState(false);
  const pricing = getServicePricing(service);
  const hasDescription = Boolean(service.description?.trim());

  return (
    <li className="border-b border-[#c7e0ff] px-4 py-4 last:border-b-0 sm:grid sm:grid-cols-[minmax(0,1fr)_13rem] sm:gap-8">
      <Collapsible open={isDescriptionOpen} onOpenChange={setIsDescriptionOpen} className="min-w-0">
        <div className="flex min-w-0 items-center gap-1.5">
          <h4 className="min-w-0 text-base font-semibold leading-6 text-text-primary">
            {service.name}
          </h4>
          {hasDescription && (
            <CollapsibleTrigger asChild>
              <button
                type="button"
                aria-label={`${isDescriptionOpen ? "Beschreibung ausblenden" : "Beschreibung anzeigen"}: ${service.name}`}
                className="inline-flex size-4 shrink-0 items-center justify-center focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-focus focus-visible:ring-offset-2"
              >
                <motion.span
                  initial={false}
                  animate={{ rotate: isDescriptionOpen ? 90 : 0 }}
                  transition={{ duration: 0.2, ease: "easeOut" }}
                  className="inline-flex"
                >
                  <svg width="16" height="16" viewBox="0 0 16 16" fill="none" aria-hidden="true">
                    <path d="M5 4.74997C5 4.46844 5.15762 4.21028 5.4082 4.082C5.65897 3.95378 5.96113 3.97667 6.18945 4.14157L10.6895 7.3916C10.8846 7.53261 11 7.75924 11 8C10.9999 8.24072 10.8846 8.46746 10.6895 8.60841L6.18945 11.8584C5.96118 12.0232 5.6589 12.0461 5.4082 11.918C5.15764 11.7898 5.0001 11.5315 5 11.25L5 4.74997Z" fill="#F26E0F" />
                  </svg>
                </motion.span>
              </button>
            </CollapsibleTrigger>
          )}
        </div>

        {hasDescription && (
          <CollapsibleContent className="overflow-hidden data-[state=open]:animate-collapsible-down data-[state=closed]:animate-collapsible-up">
            <p className="pt-2 text-sm leading-5 text-placeholder">
              {service.description}
            </p>
          </CollapsibleContent>
        )}
      </Collapsible>

      <div className="mt-3 sm:mt-0 sm:text-right">
        <p className="text-base font-semibold leading-6 text-text-primary">
          {pricing.value}
        </p>
        {(pricing.detail || service.price_note) && (
          <p className="mt-1 text-xs leading-4 text-placeholder">
            {[pricing.detail, service.price_note].filter(Boolean).join(" · ")}
          </p>
        )}
        <Badge
          variant="outline"
          className="mt-2 border-[#b5d6f7] bg-[#eef7ff] text-[#0064d9] sm:ml-auto"
        >
          {pricing.label}
        </Badge>
      </div>
    </li>
  );
}

export default function ServicesFeesSection({
  serviceGroups = [],
  services = [],
}: ServicesFeesSectionProps) {
  const [showAllDomains, setShowAllDomains] = useState(false);
  const [selectedDomainKey, setSelectedDomainKey] = useState<string | null>(null);
  const [isModalContentReady, setIsModalContentReady] = useState(false);

  const groups = useMemo(() => {
    const activeGroups = serviceGroups
      .map((group) => ({
        ...group,
        services: group.services.filter((service) => service.is_active),
      }))
      .filter((group) => group.services.length > 0);

    // Prevent a short deployment/cache gap from hiding valid services. The
    // server is authoritative once `service_groups` is present.
    return activeGroups.length > 0
      ? activeGroups
      : services.filter((service) => service.is_active).length > 0
        ? [{
            key: "other",
            label: "Sonstige Leistungen",
            icon: "ellipsis",
            services: services.filter((service) => service.is_active),
          }]
        : [];
  }, [serviceGroups, services]);

  const hasHiddenDomains = groups.length > INITIAL_DOMAIN_COUNT;
  const initialGroups = groups.slice(0, INITIAL_DOMAIN_COUNT);
  const hiddenGroups = groups.slice(INITIAL_DOMAIN_COUNT);
  const selectedDomain = useMemo(
    () => groups.find((group) => group.key === selectedDomainKey) ?? null,
    [groups, selectedDomainKey],
  );

  useEffect(() => {
    if (!selectedDomainKey) return;

    const timeoutId = window.setTimeout(() => setIsModalContentReady(true), 150);
    return () => window.clearTimeout(timeoutId);
  }, [selectedDomainKey]);

  const handleDomainSelect = (key: string) => {
    setIsModalContentReady(false);
    setSelectedDomainKey(key);
  };

  if (groups.length === 0) {
    return <p className="text-sm text-text-primary">-</p>;
  }

  return (
    <div>
      <Collapsible open={showAllDomains} onOpenChange={setShowAllDomains}>
        <div className="relative">
          <div className="space-y-1 bg-white py-[2px]">
            {initialGroups.map((group) => (
              <DomainListItem key={group.key} group={group} onSelect={handleDomainSelect} />
            ))}
            {hasHiddenDomains && (
              <CollapsibleContent className="space-y-1 overflow-hidden data-[state=open]:animate-collapsible-down data-[state=closed]:animate-collapsible-up">
                {hiddenGroups.map((group) => (
                  <DomainListItem key={group.key} group={group} onSelect={handleDomainSelect} />
                ))}
              </CollapsibleContent>
            )}
          </div>

          {!showAllDomains && hasHiddenDomains && (
            <div className="pointer-events-none absolute right-0 bottom-0 left-0 h-9 bg-linear-to-t from-white to-transparent" />
          )}
        </div>

        {hasHiddenDomains && (
          <div className="pt-[2px]">
            <CollapsibleTrigger asChild>
              <button
                type="button"
                className="inline-flex items-center gap-1.5 py-[2px] text-sm font-semibold text-text-primary focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-focus focus-visible:ring-offset-2"
              >
                <span>{showAllDomains ? "Weniger anzeigen" : "Mehr anzeigen"}</span>
                <motion.span
                  initial={false}
                  animate={{ rotate: showAllDomains ? 180 : 0 }}
                  transition={{ duration: 0.4, ease: [0.22, 1, 0.36, 1] }}
                  className="inline-flex"
                >
                  <ChevronDown className="size-4" aria-hidden="true" />
                </motion.span>
              </button>
            </CollapsibleTrigger>
          </div>
        )}
      </Collapsible>

      <Dialog
        open={selectedDomain !== null}
        onOpenChange={(open) => {
          if (!open) {
            setIsModalContentReady(false);
            setSelectedDomainKey(null);
          }
        }}
      >
        <DialogContent
          showCloseButton={false}
          className="top-0 left-0 flex h-[100dvh] max-h-none w-screen max-w-none translate-x-0 translate-y-0 flex-col gap-0 overflow-hidden rounded-none border-0 p-4 shadow-[0_2px_8px_0_#1a1a1a29] sm:top-1/2 sm:left-1/2 sm:h-[618px] sm:max-h-[618px] sm:w-[calc(100%-2rem)] sm:max-w-[1038px] sm:-translate-x-1/2 sm:-translate-y-1/2 sm:rounded-2xl"
        >
          <DialogTitle className="sr-only">
            {selectedDomain?.label ?? "Rechtsgebiet"}
          </DialogTitle>
          <DialogDescription className="sr-only">
            Dienstleistungen und Preisangaben für {selectedDomain?.label ?? "dieses Rechtsgebiet"}.
          </DialogDescription>
          {selectedDomain && (
            <>
              <header className="flex shrink-0 items-start justify-between border-b border-border pb-4">
                <div className="flex min-w-0 items-center gap-3 pr-4">
                  <span className="flex size-11 shrink-0 items-center justify-center rounded-full bg-[#83b81a]" aria-hidden="true">
                    <svg width="18" height="18" viewBox="0 0 16 16" fill="none" xmlns="http://www.w3.org/2000/svg">
                      <path d="M12.2627 0.0381814C12.4913 -0.0379969 12.7429 0.000843868 12.9385 0.141697C13.134 0.282605 13.2499 0.509122 13.25 0.750098V2.59288C13.8672 4.01213 14.5324 5.47305 14.9033 6.97961C14.9538 7.18482 15 7.4183 15 7.62512C15 8.98308 13.83 10.0001 12.5 10.0001C11.17 10.0001 10 8.98308 10 7.62512C10 7.4183 10.0462 7.18482 10.0967 6.97961C10.4676 5.47305 11.1328 4.01213 11.75 2.59288V1.79112L9.96094 2.38682C9.8299 3.05509 9.36697 3.60262 8.75 3.85265V14.5001H15.25C15.6641 14.5001 15.9998 14.8361 16 15.2501C16 15.6644 15.6642 16.0001 15.25 16.0001H0.75C0.335786 16.0001 0 15.6644 0 15.2501C0.000155094 14.8361 0.335882 14.5001 0.75 14.5001H7.25V3.85265C7.03284 3.76464 6.83545 3.6397 6.66406 3.48546L4.25 4.29112C4.25 4.71539 4.24512 5.17982 4.24512 5.58214C4.46518 6.08741 5.25027 7.91655 5.68945 9.25208C5.83285 9.68817 5.9999 10.1605 6 10.6251C6 11.9831 4.83003 13.0001 3.5 13.0001C2.16997 13.0001 1 11.9831 1 10.6251C1.0001 10.1605 1.16715 9.68817 1.31055 9.25208C1.74963 7.91687 2.53364 6.08792 2.75391 5.58214C2.75391 5.00013 2.75643 4.2696 2.75977 3.63097C2.80361 3.35862 2.99485 3.12747 3.2627 3.03819L6.00586 2.12315C5.93701 0.989967 6.85977 9.53553e-05 8 9.53553e-05C8.69842 9.53553e-05 9.31222 0.358874 9.66992 0.901465L12.2627 0.0381814ZM2.64844 10.0001H4.35156C4.16096 9.37159 3.81442 8.46386 3.5 7.68762C3.18558 8.46386 2.83904 9.37159 2.64844 10.0001ZM11.6484 7.00012H13.3516C13.161 6.37158 12.8144 5.46385 12.5 4.68761C12.1856 5.46385 11.839 6.37158 11.6484 7.00012Z" fill="white" />
                    </svg>
                  </span>
                  <div className="min-w-0">
                    <p className="text-lg leading-6 font-medium text-[#556b82]">
                      {selectedDomain.services.length}
                    </p>
                    <h3 className="mt-[2px] text-lg leading-6 font-bold text-text-primary">
                      {selectedDomain.label}
                    </h3>
                  </div>
                </div>
            <DialogClose asChild>
              <button
                type="button"
                aria-label="Schließen"
                className="flex size-9 items-center justify-center rounded-sm text-text-primary transition-colors hover:bg-neutral-100 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-focus focus-visible:ring-offset-2"
              >
                <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" width="16" height="16" aria-hidden="true">
                  <path d="m13.31 12 6.89-6.89a.93.93 0 1 0-1.31-1.31L12 10.69 5.11 3.8A.93.93 0 0 0 3.8 5.11L10.69 12 3.8 18.89a.93.93 0 0 0 1.31 1.31L12 13.31l6.89 6.89a.93.93 0 1 0 1.31-1.31z" />
                </svg>
              </button>
                </DialogClose>
              </header>

              {isModalContentReady ? (
                <ScrollArea className="min-h-0 flex-1">
                  <div>
                    <div className="hidden grid-cols-[minmax(0,1fr)_13rem] gap-8 bg-[#0070f2] px-4 py-3 text-sm font-bold text-white sm:grid">
                      <span>Dienstleistung</span>
                      <span className="text-right">Preis &amp; Abrechnung</span>
                    </div>
                    <ul>
                      {selectedDomain.services.map((service) => (
                        <ServiceCatalogRow key={service.id} service={service} />
                      ))}
                    </ul>
                  </div>
                </ScrollArea>
              ) : (
                <div className="flex min-h-0 flex-1 items-center justify-center" aria-live="polite">
                  <BusyIndicator delay={0} size="M" />
                </div>
              )}

              <footer className="shrink-0 border-t border-border pt-4">
                <p className="text-xs leading-5 text-placeholder">
                  Die angegebenen Preise dienen zur Orientierung. Details klären Sie direkt mit der Kanzlei.
                </p>
              </footer>
            </>
          )}
        </DialogContent>
      </Dialog>
    </div>
  );
}
