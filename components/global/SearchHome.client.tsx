"use client";

import { useState, useRef, useEffect, useCallback } from "react";
import { useRouter } from "next/navigation";

// --- TYPES ---
type Option = { value: string; label: string };

interface Props {
  cities: Option[];
  categories: Option[];
}

// --- HELPER: Normalize diacritics for filtering ---
const normalize = (str: string) =>
  str
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .toLowerCase();

// ═══════════════════════════════════════════════════════
// 1. AUTOCOMPLETE SELECT (Region — typeable + keyboard nav)
// ═══════════════════════════════════════════════════════
function AutocompleteSelect({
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
  const [isOpen, setIsOpen] = useState(false);
  const [query, setQuery] = useState("");
  const [highlightIndex, setHighlightIndex] = useState(-1);
  const containerRef = useRef<HTMLDivElement>(null);
  const listRef = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLInputElement>(null);

  // Sync query with selected value
  useEffect(() => {
    const selected = options.find((o) => o.value === value);
    if (selected) {
      setQuery(selected.label);
    } else if (!value) {
      setQuery("");
    }
  }, [value, options]);

  const filteredOptions =
    query === ""
      ? options
      : options.filter((opt) =>
          normalize(opt.label).includes(normalize(query))
        );

  // Reset highlight when filtered list changes
  useEffect(() => {
    setHighlightIndex(-1);
  }, [filteredOptions.length]);

  // Close on outside click
  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (
        containerRef.current &&
        !containerRef.current.contains(event.target as Node)
      ) {
        setIsOpen(false);
        const selected = options.find((o) => o.value === value);
        setQuery(selected ? selected.label : "");
      }
    };
    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, [value, options]);

  // Scroll highlighted item into view
  useEffect(() => {
    if (highlightIndex >= 0 && listRef.current) {
      const items = listRef.current.children;
      if (items[highlightIndex]) {
        (items[highlightIndex] as HTMLElement).scrollIntoView({
          block: "nearest",
        });
      }
    }
  }, [highlightIndex]);

  const handleSelect = useCallback(
    (opt: Option) => {
      onChange(opt.value);
      setQuery(opt.label);
      setIsOpen(false);
      setHighlightIndex(-1);
    },
    [onChange]
  );

  const handleClear = useCallback(() => {
    onChange("");
    setQuery("");
    setIsOpen(false);
    setHighlightIndex(-1);
    inputRef.current?.focus();
  }, [onChange]);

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
          setHighlightIndex((prev) =>
            prev < filteredOptions.length - 1 ? prev + 1 : 0
          );
          break;
        case "ArrowUp":
          e.preventDefault();
          setHighlightIndex((prev) =>
            prev > 0 ? prev - 1 : filteredOptions.length - 1
          );
          break;
        case "Enter":
          e.preventDefault();
          if (highlightIndex >= 0 && filteredOptions[highlightIndex]) {
            handleSelect(filteredOptions[highlightIndex]);
          }
          break;
        case "Escape":
          setIsOpen(false);
          setHighlightIndex(-1);
          inputRef.current?.blur();
          break;
      }
    },
    [isOpen, highlightIndex, filteredOptions, handleSelect]
  );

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
            setQuery(e.target.value);
            setIsOpen(true);
            if (value) onChange("");
          }}
          onFocus={() => setIsOpen(true)}
          onKeyDown={handleKeyDown}
          placeholder={placeholder}
          role="combobox"
          aria-expanded={isOpen}
          aria-autocomplete="list"
          aria-controls="autocomplete-listbox"
          aria-activedescendant={
            highlightIndex >= 0
              ? `autocomplete-option-${highlightIndex}`
              : undefined
          }
          className="w-full h-12 px-4 pr-10 bg-bg border border-border rounded-sm text-base text-fg placeholder:text-fg-2 appearance-none cursor-pointer focus:outline-none focus:ring-2 focus:ring-slate-300 focus:border-transparent transition-all"
        />

        {/* X clear button when value is selected, search icon otherwise */}
        {value ? (
          <button
            type="button"
            onClick={handleClear}
            aria-label="Auswahl löschen"
            className="absolute right-3 top-1/2 -translate-y-1/2 flex items-center justify-center text-fg-2 hover:text-fg transition-colors"
          >
            <svg
              xmlns="http://www.w3.org/2000/svg"
              width="16"
              viewBox="0 0 24 24"
              aria-hidden="true"
              fill="#1a1a1a"
            >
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
          id="autocomplete-listbox"
          role="listbox"
          className="absolute left-0 right-0 top-full mt-1 bg-white border border-border rounded-sm shadow-lg max-h-60 overflow-y-auto z-50 animate-in fade-in zoom-in-95 duration-100"
        >
          {filteredOptions.length > 0 ? (
            filteredOptions.map((opt, i) => (
              <div
                key={opt.value}
                id={`autocomplete-option-${i}`}
                role="option"
                aria-selected={opt.value === value}
                onMouseDown={() => handleSelect(opt)}
                onMouseEnter={() => setHighlightIndex(i)}
                className={`px-4 py-2.5 cursor-pointer text-base transition-colors ${
                  i === highlightIndex
                    ? "bg-gray-50 text-black"
                    : opt.value === value
                      ? "font-medium bg-gray-50 text-black"
                      : "text-fg hover:bg-gray-50"
                }`}
              >
                {opt.label}
              </div>
            ))
          ) : (
            <div className="px-4 py-3 text-gray-400 italic text-sm text-center">
              Keine Ergebnisse gefunden
            </div>
          )}
        </div>
      )}
    </div>
  );
}

// ═══════════════════════════════════════════════════════
// 2. CUSTOM SELECT — Desktop (dropdown + keyboard nav)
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

  const selectedLabel = options.find((o) => o.value === value)?.label;

  // Close on outside click
  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (
        containerRef.current &&
        !containerRef.current.contains(event.target as Node)
      ) {
        setIsOpen(false);
        setHighlightIndex(-1);
      }
    };
    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, []);

  // Scroll highlighted item into view
  useEffect(() => {
    if (highlightIndex >= 0 && listRef.current) {
      const items = listRef.current.children;
      if (items[highlightIndex]) {
        (items[highlightIndex] as HTMLElement).scrollIntoView({
          block: "nearest",
        });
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

  // All items: reset + options
  const allItems = [
    { value: "", label: placeholder, isReset: true },
    ...options.map((o) => ({ ...o, isReset: false })),
  ];

  const handleKeyDown = useCallback(
    (e: React.KeyboardEvent) => {
      if (
        !isOpen &&
        (e.key === "ArrowDown" || e.key === "Enter" || e.key === " ")
      ) {
        e.preventDefault();
        setIsOpen(true);
        return;
      }
      if (!isOpen) return;

      switch (e.key) {
        case "ArrowDown":
          e.preventDefault();
          setHighlightIndex((prev) =>
            prev < allItems.length - 1 ? prev + 1 : 0
          );
          break;
        case "ArrowUp":
          e.preventDefault();
          setHighlightIndex((prev) =>
            prev > 0 ? prev - 1 : allItems.length - 1
          );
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
      {(id || name) && (
        <input type="hidden" id={id} name={name} value={value} />
      )}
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
        <span
          className={`block truncate ${
            !selectedLabel ? "text-fg-2" : "text-fg"
          }`}
        >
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
                item.isReset
                  ? "text-sm text-gray-500 hover:bg-gray-50 border-b border-gray-100"
                  : ""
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
// 3. NATIVE SELECT — Mobile (iOS wheel picker / Android spinner)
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
// MAIN COMPONENT
// ═══════════════════════════════════════════════════════
export default function SearchHomeClient({ cities, categories }: Props) {
  const router = useRouter();
  const [region, setRegion] = useState("");
  const [category, setCategory] = useState("");

  const handleSearch = () => {
    const params = new URLSearchParams();
    if (region) params.set("city", region);
    if (category) params.set("category", category);

    const queryString = params.toString();
    const basePath = "/rechtsanwaelte";

    setRegion("");
    setCategory("");

    router.push(`${basePath}${queryString ? `?${queryString}` : ""}`);
  };

  return (
    <section className="w-full bg-[#f0f3f5] py-10 md:rounded-lg md:py-30">
      <div className="max-w-350 mx-auto px-4">
        {/* Heading */}
        <div className="mb-8 md:mb-12">
          <h1 className="text-3xl md:text-4xl tracking-tight lg:text-5xl font-bold text-fg mb-2">
            Den passenden Anwalt finden
          </h1>
          <p className="text-base md:text-2xl tracking-tight text-fg-2 max-w-2xl">
            Juravia verbindet Sie mit geprüften Rechtsanwält:innen in
            Österreich.
          </p>
        </div>

        {/* Search Card */}
        <div className="max-w-5xl">
          <div className="bg-white rounded-lg md:rounded-lg transition-shadow duration-300 shadow-sticky p-1.5 md:p-1">
            {/* Desktop */}
            <div className="hidden md:grid md:grid-cols-[1fr_1fr_auto] gap-1 items-end">
              <div>
                <AutocompleteSelect
                  id="search-region-desktop"
                  name="search-region-desktop"
                  options={cities}
                  value={region}
                  onChange={setRegion}
                  placeholder="Region auswählen"
                />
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
                <NativeSelect
                  id="search-region-mobile"
                  name="search-region-mobile"
                  options={cities}
                  value={region}
                  onChange={setRegion}
                  placeholder="Region auswählen"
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