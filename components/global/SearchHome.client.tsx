"use client";

import { useState, useRef, useEffect, useCallback, useMemo } from "react";
import { useRouter } from "next/navigation";
import { buildFilterPath } from "@/lib/url/parse-filters";
import ServiceVerticalNav from "@/components/home/ServiceVerticalNav";

// --- TYPES ---
type Option = { value: string; label: string };

export type CategoryOption = Option;
export type CityOption = {
  kind: "city";
  slug: string;
  name: string;
  regionName: string;
};
export type RegionOption = {
  kind: "region";
  slug: string;
  name: string;
};

interface Props {
  cityOptions: CityOption[];
  regionOptions: RegionOption[];
  categories: CategoryOption[];
}

/** Internal flat location item used by the combobox. */
type LocationItem = {
  token: string; // "city:<slug>" | "region:<slug>"
  kind: "city" | "region";
  slug: string;
  name: string;
  secondary: string; // city → Bundesland name; region → "Bundesland"
};

// --- HELPER: Normalize diacritics for filtering ---
const normalize = (str: string) =>
  str
    .normalize("NFD")
    .replace(/[̀-ͯ]/g, "")
    .toLowerCase()
    .trim();

/** Build the path for a selected location token (+ optional category). */
function pathForToken(token: string, categorySlug: string): string {
  if (token.startsWith("region:")) {
    return buildFilterPath({
      regionSlug: token.slice("region:".length),
      categorySlug: categorySlug || undefined,
    });
  }
  if (token.startsWith("city:")) {
    return buildFilterPath({
      citySlug: token.slice("city:".length),
      categorySlug: categorySlug || undefined,
    });
  }
  // No location selected → category-only (or all lawyers).
  return buildFilterPath({ categorySlug: categorySlug || undefined });
}

// ═══════════════════════════════════════════════════════
// 1. LOCATION AUTOCOMPLETE (city + region, grouped) — desktop
// ═══════════════════════════════════════════════════════
function LocationAutocomplete({
  id,
  name,
  items,
  token,
  query,
  onSelect,
  onQueryChange,
  placeholder,
  invalid,
}: {
  id: string;
  name: string;
  items: LocationItem[];
  token: string;
  query: string;
  onSelect: (token: string, label: string) => void;
  onQueryChange: (text: string) => void;
  placeholder: string;
  invalid: boolean;
}) {
  const [isOpen, setIsOpen] = useState(false);
  const [highlightIndex, setHighlightIndex] = useState(-1);
  const containerRef = useRef<HTMLDivElement>(null);
  const listRef = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLInputElement>(null);

  // Filter then keep city group first, region group second.
  const filtered = useMemo(() => {
    const q = normalize(query);
    const matches = q === "" ? items : items.filter((it) => normalize(it.name).includes(q));
    const cities = matches.filter((m) => m.kind === "city");
    const regions = matches.filter((m) => m.kind === "region");
    return { cities, regions, flat: [...cities, ...regions] };
  }, [items, query]);

  useEffect(() => {
    setHighlightIndex(-1);
  }, [filtered.flat.length]);

  // Close on outside click; restore label of current token (if any).
  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (containerRef.current && !containerRef.current.contains(event.target as Node)) {
        setIsOpen(false);
      }
    };
    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, []);

  useEffect(() => {
    if (highlightIndex >= 0 && listRef.current) {
      const el = listRef.current.querySelector(`[data-flat-index="${highlightIndex}"]`);
      if (el) (el as HTMLElement).scrollIntoView({ block: "nearest" });
    }
  }, [highlightIndex]);

  const select = useCallback(
    (item: LocationItem) => {
      onSelect(item.token, item.name);
      setIsOpen(false);
      setHighlightIndex(-1);
    },
    [onSelect]
  );

  const handleClear = useCallback(() => {
    onQueryChange("");
    setIsOpen(false);
    setHighlightIndex(-1);
    inputRef.current?.focus();
  }, [onQueryChange]);

  const handleKeyDown = useCallback(
    (e: React.KeyboardEvent) => {
      if (!isOpen && (e.key === "ArrowDown" || e.key === "ArrowUp")) {
        setIsOpen(true);
        return;
      }
      if (!isOpen) return;

      switch (e.key) {
        case "ArrowDown":
          e.preventDefault();
          setHighlightIndex((prev) => (prev < filtered.flat.length - 1 ? prev + 1 : 0));
          break;
        case "ArrowUp":
          e.preventDefault();
          setHighlightIndex((prev) => (prev > 0 ? prev - 1 : filtered.flat.length - 1));
          break;
        case "Enter":
          e.preventDefault();
          if (highlightIndex >= 0 && filtered.flat[highlightIndex]) {
            select(filtered.flat[highlightIndex]);
          } else {
            // No highlight: resolve exact name match if there is exactly one.
            const q = normalize(query);
            const exact = filtered.flat.filter((it) => normalize(it.name) === q);
            if (exact.length === 1) select(exact[0]);
          }
          break;
        case "Escape":
          setIsOpen(false);
          setHighlightIndex(-1);
          inputRef.current?.blur();
          break;
      }
    },
    [isOpen, highlightIndex, filtered.flat, query, select]
  );

  const renderOption = (item: LocationItem) => {
    const flatIndex = filtered.flat.indexOf(item);
    const active = flatIndex === highlightIndex;
    const selected = item.token === token;
    return (
      <div
        key={item.token}
        data-flat-index={flatIndex}
        role="option"
        aria-selected={selected}
        onMouseDown={() => select(item)}
        onMouseEnter={() => setHighlightIndex(flatIndex)}
        className={`flex items-center justify-between gap-3 px-4 py-2.5 cursor-pointer text-base transition-colors ${
          active
            ? "bg-gray-50 text-black"
            : selected
              ? "font-medium bg-gray-50 text-black"
              : "text-fg hover:bg-gray-50"
        }`}
      >
        <span className="truncate">{item.name}</span>
        <span className="shrink-0 text-xs text-fg-2">{item.secondary}</span>
      </div>
    );
  };

  return (
    <div className="relative" ref={containerRef}>
      <div className="relative">
        <input
          ref={inputRef}
          id={id}
          name={name}
          type="text"
          enterKeyHint="search"
          autoComplete="off"
          value={query}
          onChange={(e) => {
            onQueryChange(e.target.value);
            setIsOpen(true);
          }}
          onFocus={() => setIsOpen(true)}
          onKeyDown={handleKeyDown}
          placeholder={placeholder}
          role="combobox"
          aria-expanded={isOpen}
          aria-autocomplete="list"
          aria-controls="location-listbox"
          aria-invalid={invalid}
          className={`w-full h-12 px-4 pr-10 bg-bg border rounded-sm text-base text-fg placeholder:text-fg-2 appearance-none cursor-text focus:outline-none focus:ring-2 transition-all ${
            invalid
              ? "border-red-400 focus:ring-red-200"
              : "border-border focus:ring-slate-300 focus:border-transparent"
          }`}
        />

        {query ? (
          <button
            type="button"
            onClick={handleClear}
            aria-label="Auswahl löschen"
            className="absolute right-3 top-1/2 -translate-y-1/2 flex items-center justify-center text-fg-2 hover:text-fg transition-colors"
          >
            <svg xmlns="http://www.w3.org/2000/svg" width="16" viewBox="0 0 24 24" aria-hidden="true" fill="#1a1a1a">
              <path d="m13.31 12 6.89-6.89a.93.93 0 1 0-1.31-1.31L12 10.69 5.11 3.8A.93.93 0 0 0 3.8 5.11L10.69 12 3.8 18.89a.93.93 0 0 0 1.31 1.31L12 13.31l6.89 6.89a.93.93 0 1 0 1.31-1.31z" />
            </svg>
          </button>
        ) : (
          <svg
            xmlns="http://www.w3.org/2000/svg"
            viewBox="0 0 24 24"
            width="20px"
            aria-hidden="true"
            fill="#595959"
            className="absolute right-3.5 top-1/2 -translate-y-1/2 text-fg-2 pointer-events-none"
          >
            <path d="M17.464 6.56a8.313 8.313 0 1 1-15.302 6.504A8.313 8.313 0 0 1 17.464 6.56m1.38-.586C16.724.986 10.963-1.339 5.974.781.988 2.9-1.337 8.662.783 13.65s7.881 7.312 12.87 5.192c4.987-2.12 7.312-7.881 5.192-12.87zM15.691 16.75l7.029 7.03a.75.75 0 0 0 1.06-1.06l-7.029-7.03a.75.75 0 0 0-1.06 1.06" />
          </svg>
        )}
      </div>

      {isOpen && (
        <div
          ref={listRef}
          id="location-listbox"
          role="listbox"
          className="absolute left-0 right-0 top-full mt-1 bg-white border border-border rounded-sm shadow-lg max-h-72 overflow-y-auto z-50 animate-in fade-in zoom-in-95 duration-100"
        >
          {filtered.flat.length === 0 ? (
            <div className="px-4 py-2.5 text-fg-2 text-sm">Keine Ergebnisse</div>
          ) : (
            <>
              {filtered.cities.length > 0 && (
                <>
                  <div className="px-4 pt-2 pb-1 text-[11px] font-semibold uppercase tracking-wide text-fg-2">
                    Städte
                  </div>
                  {filtered.cities.map(renderOption)}
                </>
              )}
              {filtered.regions.length > 0 && (
                <>
                  <div className="px-4 pt-2 pb-1 text-[11px] font-semibold uppercase tracking-wide text-fg-2">
                    Bundesländer
                  </div>
                  {filtered.regions.map(renderOption)}
                </>
              )}
            </>
          )}
        </div>
      )}
    </div>
  );
}

// ═══════════════════════════════════════════════════════
// 2. CUSTOM SELECT (Category — desktop dropdown with keyboard nav)
// ═══════════════════════════════════════════════════════
function CustomSelect({
  id,
  name,
  options,
  value,
  onChange,
  placeholder,
}: {
  id?: string;
  name?: string;
  options: Option[];
  value: string;
  onChange: (val: string) => void;
  placeholder: string;
}) {
  const [isOpen, setIsOpen] = useState(false);
  const [highlightIndex, setHighlightIndex] = useState(-1);
  const containerRef = useRef<HTMLDivElement>(null);
  const listRef = useRef<HTMLDivElement>(null);
  const buttonRef = useRef<HTMLButtonElement>(null);

  const allItems = value
    ? [
        { value: "", label: "Auswahl löschen", isReset: true },
        ...options.map((o) => ({ ...o, isReset: false })),
      ]
    : options.map((o) => ({ ...o, isReset: false }));

  const selectedLabel = options.find((o) => o.value === value)?.label || "";

  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (containerRef.current && !containerRef.current.contains(event.target as Node)) {
        setIsOpen(false);
        setHighlightIndex(-1);
      }
    };
    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, []);

  useEffect(() => {
    if (highlightIndex >= 0 && listRef.current) {
      const items = listRef.current.children;
      if (items[highlightIndex]) {
        (items[highlightIndex] as HTMLElement).scrollIntoView({ block: "nearest" });
      }
    }
  }, [highlightIndex]);

  const handleSelect = useCallback(
    (val: string) => {
      onChange(val);
      setIsOpen(false);
      setHighlightIndex(-1);
      buttonRef.current?.focus();
    },
    [onChange]
  );

  const handleKeyDown = useCallback(
    (e: React.KeyboardEvent) => {
      if (!isOpen && (e.key === "ArrowDown" || e.key === "Enter" || e.key === " ")) {
        e.preventDefault();
        setIsOpen(true);
        return;
      }
      if (!isOpen) return;

      switch (e.key) {
        case "ArrowDown":
          e.preventDefault();
          setHighlightIndex((prev) => (prev < allItems.length - 1 ? prev + 1 : 0));
          break;
        case "ArrowUp":
          e.preventDefault();
          setHighlightIndex((prev) => (prev > 0 ? prev - 1 : allItems.length - 1));
          break;
        case "Enter":
        case " ":
          e.preventDefault();
          if (highlightIndex >= 0 && allItems[highlightIndex]) {
            handleSelect(allItems[highlightIndex].value);
          }
          break;
        case "Escape":
          setIsOpen(false);
          setHighlightIndex(-1);
          buttonRef.current?.focus();
          break;
      }
    },
    [isOpen, highlightIndex, allItems, handleSelect]
  );

  return (
    <div className="relative" ref={containerRef}>
      {(id || name) && <input type="hidden" id={id} name={name} value={value} />}
      <button
        ref={buttonRef}
        type="button"
        onClick={() => setIsOpen(!isOpen)}
        onKeyDown={handleKeyDown}
        role="combobox"
        aria-expanded={isOpen}
        aria-haspopup="listbox"
        aria-controls="category-listbox"
        className="w-full h-12 px-4 pr-10 bg-bg border border-border rounded-sm text-base text-left appearance-none cursor-pointer focus:outline-none focus:ring-2 focus:ring-slate-300 focus:border-transparent transition-all flex items-center"
      >
        <span className={`block truncate ${!selectedLabel ? "text-fg-2" : "text-fg"}`}>
          {selectedLabel || placeholder}
        </span>
        <svg
          xmlns="http://www.w3.org/2000/svg"
          className={`absolute right-4 top-1/2 -translate-y-1/2 w-5 h-5 text-fg-2 pointer-events-none transition-transform duration-200 ${
            isOpen ? "rotate-180" : ""
          }`}
          viewBox="0 0 24 24"
          width="16px"
        >
          <path d="M19.268 8.913a.9.9 0 0 1-.266.642l-6.057 6.057A1.3 1.3 0 0 1 12 16c-.35.008-.69-.123-.945-.364L4.998 9.58a.91.91 0 0 1 0-1.284.897.897 0 0 1 1.284 0L12 13.99l5.718-5.718a.897.897 0 0 1 1.284 0 .88.88 0 0 1 .266.642" />
        </svg>
      </button>

      {isOpen && (
        <div
          ref={listRef}
          id="category-listbox"
          role="listbox"
          className="absolute left-0 right-0 top-full mt-1 bg-white border border-border rounded-sm shadow-lg max-h-60 overflow-y-auto z-50 animate-in fade-in zoom-in-95 duration-100"
        >
          {allItems.map((item, i) => (
            <button
              key={item.value || "__reset__"}
              type="button"
              role="option"
              aria-selected={item.value === value}
              onClick={() => handleSelect(item.value)}
              onMouseEnter={() => setHighlightIndex(i)}
              className={`w-full text-left px-4 py-2.5 text-base transition-colors ${
                item.isReset ? "text-sm text-gray-500 hover:bg-gray-50 border-b border-gray-100" : ""
              } ${
                i === highlightIndex
                  ? "bg-gray-50 text-black"
                  : !item.isReset && item.value === value
                    ? "font-medium bg-gray-50 text-black"
                    : !item.isReset
                      ? "text-fg hover:bg-gray-50"
                      : ""
              }`}
            >
              {item.label}
            </button>
          ))}
        </div>
      )}
    </div>
  );
}

// ═══════════════════════════════════════════════════════
// 3. NATIVE SELECT — Mobile (category)
// ═══════════════════════════════════════════════════════
function NativeSelect({
  id,
  name,
  options,
  value,
  onChange,
  placeholder,
}: {
  id: string;
  name: string;
  options: Option[];
  value: string;
  onChange: (val: string) => void;
  placeholder: string;
}) {
  return (
    <div className="relative">
      <select
        id={id}
        name={name}
        value={value}
        onChange={(e) => onChange(e.target.value)}
        aria-label={placeholder}
        className={`w-full h-12 px-4 pr-10 bg-bg border border-border rounded-sm text-base appearance-none focus:outline-none focus:ring-2 focus:ring-slate-300 focus:border-transparent transition-all ${
          value ? "text-fg" : "text-fg-2"
        }`}
      >
        <option value="">{placeholder}</option>
        {options.map((opt) => (
          <option key={opt.value} value={opt.value}>
            {opt.label}
          </option>
        ))}
      </select>
      <svg
        xmlns="http://www.w3.org/2000/svg"
        className="absolute right-4 top-1/2 -translate-y-1/2 w-5 h-5 text-fg-2 pointer-events-none"
        viewBox="0 0 24 24"
        width="16px"
      >
        <path d="M19.268 8.913a.9.9 0 0 1-.266.642l-6.057 6.057A1.3 1.3 0 0 1 12 16c-.35.008-.69-.123-.945-.364L4.998 9.58a.91.91 0 0 1 0-1.284.897.897 0 0 1 1.284 0L12 13.99l5.718-5.718a.897.897 0 0 1 1.284 0 .88.88 0 0 1 .266.642" />
      </svg>
    </div>
  );
}

// ═══════════════════════════════════════════════════════
// 4. NATIVE LOCATION SELECT — Mobile (grouped city/region)
// ═══════════════════════════════════════════════════════
function NativeLocationSelect({
  id,
  name,
  cities,
  regions,
  token,
  onChange,
  placeholder,
}: {
  id: string;
  name: string;
  cities: CityOption[];
  regions: RegionOption[];
  token: string;
  onChange: (token: string) => void;
  placeholder: string;
}) {
  return (
    <div className="relative">
      <select
        id={id}
        name={name}
        value={token}
        onChange={(e) => onChange(e.target.value)}
        aria-label={placeholder}
        className={`w-full h-12 px-4 pr-10 bg-bg border border-border rounded-sm text-base appearance-none focus:outline-none focus:ring-2 focus:ring-slate-300 focus:border-transparent transition-all ${
          token ? "text-fg" : "text-fg-2"
        }`}
      >
        <option value="">{placeholder}</option>
        {cities.length > 0 && (
          <optgroup label="Städte">
            {cities.map((c) => (
              <option key={`city:${c.slug}`} value={`city:${c.slug}`}>
                {c.name}
              </option>
            ))}
          </optgroup>
        )}
        {regions.length > 0 && (
          <optgroup label="Bundesländer">
            {regions.map((r) => (
              <option key={`region:${r.slug}`} value={`region:${r.slug}`}>
                {r.name}
              </option>
            ))}
          </optgroup>
        )}
      </select>
      <svg
        xmlns="http://www.w3.org/2000/svg"
        className="absolute right-4 top-1/2 -translate-y-1/2 w-5 h-5 text-fg-2 pointer-events-none"
        viewBox="0 0 24 24"
        width="16px"
      >
        <path d="M19.268 8.913a.9.9 0 0 1-.266.642l-6.057 6.057A1.3 1.3 0 0 1 12 16c-.35.008-.69-.123-.945-.364L4.998 9.58a.91.91 0 0 1 0-1.284.897.897 0 0 1 1.284 0L12 13.99l5.718-5.718a.897.897 0 0 1 1.284 0 .88.88 0 0 1 .266.642" />
      </svg>
    </div>
  );
}

// ═══════════════════════════════════════════════════════
// MAIN COMPONENT
// ═══════════════════════════════════════════════════════
export default function SearchHomeClient({
  cityOptions,
  regionOptions,
  categories,
}: Props) {
  const router = useRouter();
  const [locationToken, setLocationToken] = useState("");
  const [locationQuery, setLocationQuery] = useState("");
  const [locationError, setLocationError] = useState(false);
  const [category, setCategory] = useState("");

  const locationItems: LocationItem[] = useMemo(
    () => [
      ...cityOptions.map((c) => ({
        token: `city:${c.slug}`,
        kind: "city" as const,
        slug: c.slug,
        name: c.name,
        secondary: c.regionName,
      })),
      ...regionOptions.map((r) => ({
        token: `region:${r.slug}`,
        kind: "region" as const,
        slug: r.slug,
        name: r.name,
        secondary: "Bundesland",
      })),
    ],
    [cityOptions, regionOptions]
  );

  const onLocationSelect = useCallback((tok: string, label: string) => {
    setLocationToken(tok);
    setLocationQuery(label);
    setLocationError(false);
  }, []);

  const onLocationQueryChange = useCallback((text: string) => {
    setLocationQuery(text);
    setLocationToken(""); // typing invalidates a previous selection
    setLocationError(false);
  }, []);

  const onMobileLocationChange = useCallback(
    (tok: string) => {
      setLocationToken(tok);
      setLocationError(false);
      const found = locationItems.find((it) => it.token === tok);
      setLocationQuery(found ? found.name : "");
    },
    [locationItems]
  );

  const handleSearch = () => {
    let token = locationToken;

    // Desktop typed-but-not-selected: resolve exact name match, else block.
    if (!token && locationQuery.trim()) {
      const q = normalize(locationQuery);
      const exact = locationItems.filter((it) => normalize(it.name) === q);
      if (exact.length === 1) {
        token = exact[0].token;
      } else {
        setLocationError(true);
        return;
      }
    }

    const url = pathForToken(token, category);

    setLocationToken("");
    setLocationQuery("");
    setLocationError(false);
    setCategory("");

    router.push(url);
  };

  return (
    <section className="w-full bg-[#f3f3f3] py-10 md:rounded-lg md:py-30">
      <div className="max-w-350 mx-auto px-4">
        {/* Heading */}
        <div className="mb-8 md:mb-12">
          <h1 className="text-3xl md:text-4xl tracking-tight lg:text-5xl font-bold text-fg mb-2">
            Den passenden Anwalt finden
          </h1>
          <p className="text-base md:text-2xl tracking-tight text-fg-2 max-w-2xl">
            Juravia verbindet Sie mit geprüften Rechtsanwält:innen in Österreich.
          </p>
        </div>

        {/* Search Card */}
        <div className="max-w-5xl">
          {/* Service-vertical switcher (sits just above the search input).
              Renders null while only one vertical is live → no visual change. */}
          <ServiceVerticalNav />

          <div className="bg-white rounded-lg md:rounded-lg transition-shadow duration-300 shadow-sticky p-1.5 md:p-1">
            {/* Desktop */}
            <div className="hidden md:grid md:grid-cols-[1fr_1fr_auto] gap-1 items-start">
              <div>
                <LocationAutocomplete
                  id="search-location-desktop"
                  name="search-location-desktop"
                  items={locationItems}
                  token={locationToken}
                  query={locationQuery}
                  onSelect={onLocationSelect}
                  onQueryChange={onLocationQueryChange}
                  placeholder="Ort oder Bundesland eingeben"
                  invalid={locationError}
                />
                {locationError && (
                  <p className="mt-1 px-1 text-xs text-red-600">
                    Bitte wählen Sie eine Stadt oder ein Bundesland aus der Liste.
                  </p>
                )}
              </div>
              <div>
                <CustomSelect
                  id="search-category-desktop"
                  name="search-category-desktop"
                  options={categories}
                  value={category}
                  onChange={setCategory}
                  placeholder="Fachgebiet auswählen"
                />
              </div>
              <button
                type="button"
                onClick={handleSearch}
                className="h-12 px-8 bg-btn-search hover:bg-btn-search-border border border-border-search text-txt-btn rounded-sm font-semibold text-base transition-all shadow-md hover:shadow-lg active:scale-95 whitespace-nowrap"
              >
                Suchen
              </button>
            </div>

            {/* Mobile */}
            <div className="flex flex-col gap-1 md:hidden">
              <div>
                <NativeLocationSelect
                  id="search-location-mobile"
                  name="search-location-mobile"
                  cities={cityOptions}
                  regions={regionOptions}
                  token={locationToken}
                  onChange={onMobileLocationChange}
                  placeholder="Ort oder Bundesland"
                />
              </div>
              <div>
                <NativeSelect
                  id="search-category-mobile"
                  name="search-category-mobile"
                  options={categories}
                  value={category}
                  onChange={setCategory}
                  placeholder="Fachgebiet auswählen"
                />
              </div>
              <button
                type="button"
                onClick={handleSearch}
                className="w-full h-12 bg-btn-search border border-btn-search-border hover:bg-btn-primary-hover active:scale-[0.98] text-txt-btn rounded-sm font-semibold text-base transition-all shadow-md"
              >
                Suchen
              </button>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
