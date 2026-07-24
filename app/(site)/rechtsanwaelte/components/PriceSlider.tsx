"use client";

import {
  useCallback,
  useMemo,
  useRef,
  useState,
  type KeyboardEvent,
  type PointerEvent,
} from "react";
import type { OnlinePriceStats } from "@/lib/services/lawyers/types";

const PRICE_STEP = 10;
const priceFormatter = new Intl.NumberFormat("de-AT", { maximumFractionDigits: 2 });

type PriceHandle = "min" | "max";
type PriceValues = { min: number; max: number };

type PriceSliderProps = {
  price: OnlinePriceStats;
  selectedMin?: number;
  selectedMax?: number;
  onValueCommit: (min: number, max: number) => void;
  className?: string;
};

function clamp(value: number, min: number, max: number): number {
  return Math.min(max, Math.max(min, value));
}

function formatPrice(value: number): string {
  return priceFormatter.format(value);
}

function isSliderKey(key: string): boolean {
  return ["ArrowLeft", "ArrowRight", "ArrowUp", "ArrowDown", "Home", "End"].includes(key);
}

/**
 * A dual-thumb slider that keeps drag state local and updates the route only
 * once the user releases a thumb (or releases a keyboard key).
 */
export function PriceSlider({
  price,
  selectedMin,
  selectedMax,
  onValueCommit,
  className = "p-3",
}: PriceSliderProps) {
  const domainMin = price.min;
  const domainMax = price.max;
  const hasRange = domainMax > domainMin;

  const initialValues = useMemo<PriceValues>(() => {
    let min = clamp(selectedMin ?? domainMin, domainMin, domainMax);
    let max = clamp(selectedMax ?? domainMax, domainMin, domainMax);

    if (min > max) {
      min = domainMin;
      max = domainMax;
    }

    return { min, max };
  }, [domainMin, domainMax, selectedMin, selectedMax]);

  const trackRef = useRef<HTMLDivElement>(null);
  const valuesRef = useRef<PriceValues>(initialValues);
  const keyboardChangedRef = useRef(false);
  const [values, setValues] = useState<PriceValues>(initialValues);
  const [draggingHandle, setDraggingHandle] = useState<PriceHandle | null>(null);

  const histogramHeights = useMemo(() => {
    const maxCount = Math.max(1, ...price.histogram.map((bucket) => bucket.count));
    return price.histogram.map((bucket) => (bucket.count / maxCount) * 100);
  }, [price.histogram]);

  const minPosition = hasRange
    ? ((values.min - domainMin) / (domainMax - domainMin)) * 100
    : 0;
  const maxPosition = hasRange
    ? ((values.max - domainMin) / (domainMax - domainMin)) * 100
    : 0;

  const setHandlePrice = useCallback(
    (handle: PriceHandle, rawValue: number): boolean => {
      if (!hasRange) return false;

      const snapped = clamp(
        domainMin + Math.round((rawValue - domainMin) / PRICE_STEP) * PRICE_STEP,
        domainMin,
        domainMax
      );
      const current = valuesRef.current;
      const next =
        handle === "min"
          ? { min: Math.min(snapped, current.max), max: current.max }
          : { min: current.min, max: Math.max(snapped, current.min) };

      if (next.min === current.min && next.max === current.max) return false;

      valuesRef.current = next;
      setValues(next);
      return true;
    },
    [domainMax, domainMin, hasRange]
  );

  const setHandlePriceFromPointer = useCallback(
    (handle: PriceHandle, clientX: number) => {
      const track = trackRef.current;
      if (!track || !hasRange) return;

      const { left, width } = track.getBoundingClientRect();
      if (width <= 0) return;

      const percentage = clamp((clientX - left) / width, 0, 1);
      setHandlePrice(handle, domainMin + percentage * (domainMax - domainMin));
    },
    [domainMax, domainMin, hasRange, setHandlePrice]
  );

  const commitValues = useCallback(() => {
    const next = valuesRef.current;
    setDraggingHandle(null);

    if (next.min === initialValues.min && next.max === initialValues.max) return;
    onValueCommit(next.min, next.max);
  }, [initialValues, onValueCommit]);

  const resetDraft = useCallback(() => {
    const next = initialValues;
    valuesRef.current = next;
    setValues((current) =>
      current.min === next.min && current.max === next.max ? current : next
    );
    setDraggingHandle(null);
  }, [initialValues]);

  const handlePointerDown = useCallback(
    (handle: PriceHandle, event: PointerEvent<HTMLButtonElement>) => {
      if (!hasRange) return;

      event.preventDefault();
      event.currentTarget.setPointerCapture(event.pointerId);
      setDraggingHandle(handle);
      setHandlePriceFromPointer(handle, event.clientX);
    },
    [hasRange, setHandlePriceFromPointer]
  );

  const handleKeyDown = useCallback(
    (handle: PriceHandle, event: KeyboardEvent<HTMLButtonElement>) => {
      if (!hasRange || !isSliderKey(event.key)) return;

      event.preventDefault();
      const currentValue = handle === "min" ? valuesRef.current.min : valuesRef.current.max;
      let nextValue = currentValue;

      switch (event.key) {
        case "ArrowLeft":
        case "ArrowDown":
          nextValue = currentValue - PRICE_STEP;
          break;
        case "ArrowRight":
        case "ArrowUp":
          nextValue = currentValue + PRICE_STEP;
          break;
        case "Home":
          nextValue = domainMin;
          break;
        case "End":
          nextValue = domainMax;
          break;
      }

      if (setHandlePrice(handle, nextValue)) {
        keyboardChangedRef.current = true;
      }
    },
    [domainMax, domainMin, hasRange, setHandlePrice]
  );

  const handleKeyUp = useCallback(
    (event: KeyboardEvent<HTMLButtonElement>) => {
      if (!isSliderKey(event.key) || !keyboardChangedRef.current) return;

      keyboardChangedRef.current = false;
      commitValues();
    },
    [commitValues]
  );

  const handleBlur = useCallback(() => {
    if (!keyboardChangedRef.current) return;

    keyboardChangedRef.current = false;
    commitValues();
  }, [commitValues]);

  return (
    <div
      role="group"
      aria-labelledby="online-price-slider-label"
      className={`border-0 ${className}`}
    >
      <h2 id="online-price-slider-label" className="text-sm font-bold text-text-primary">
        Budget für Online-Beratung
      </h2>

      <div className="mt-4">
        <output aria-live="polite" className="block text-base leading-5 text-text-primary">
          {formatPrice(values.min)} € – {formatPrice(values.max)} €
        </output>

        <div
          aria-hidden="true"
          className="relative z-0 mx-2 mt-3 flex h-15 items-end justify-between"
        >
          {price.histogram.map((bucket, index) => (
            <span
              key={`${bucket.from}-${bucket.to}-${index}`}
              className="w-1 shrink-0 rounded-t bg-[#e7e7e7]"
              style={{ height: `${histogramHeights[index]}%` }}
            />
          ))}
        </div>

        <div className="relative -mt-3 h-8 w-full select-none">
          <div
            ref={trackRef}
            className="absolute inset-y-0 right-2 left-2 touch-none"
            onPointerMove={(event) => {
              if (draggingHandle) {
                setHandlePriceFromPointer(draggingHandle, event.clientX);
              }
            }}
          >
            <div className="absolute top-1/2 right-0 left-0 h-[2px] -translate-y-1/2 rounded-full bg-[#868686]" />
            <div
              className="absolute top-1/2 h-1 -translate-y-1/2 rounded-full bg-focus"
              style={{ left: `${minPosition}%`, right: `${100 - maxPosition}%` }}
            />

            {draggingHandle === "min" && (
              <span
                aria-hidden="true"
                className="pointer-events-none absolute top-1/2 z-0 h-[34px] w-[34px] -translate-x-1/2 -translate-y-1/2 rounded-full bg-focus/20"
                style={{ left: `${minPosition}%` }}
              />
            )}
            {draggingHandle === "max" && (
              <span
                aria-hidden="true"
                className="pointer-events-none absolute top-1/2 z-0 h-[34px] w-[34px] -translate-x-1/2 -translate-y-1/2 rounded-full bg-focus/20"
                style={{ left: `${maxPosition}%` }}
              />
            )}

            {hasRange ? (
              <>
                <SliderHandle
                  handle="min"
                  value={values.min}
                  min={domainMin}
                  max={values.max}
                  position={minPosition}
                  isDragging={draggingHandle === "min"}
                  onPointerDown={handlePointerDown}
                  onPointerUp={commitValues}
                  onPointerCancel={resetDraft}
                  onKeyDown={handleKeyDown}
                  onKeyUp={handleKeyUp}
                  onBlur={handleBlur}
                />
                <SliderHandle
                  handle="max"
                  value={values.max}
                  min={values.min}
                  max={domainMax}
                  position={maxPosition}
                  isDragging={draggingHandle === "max"}
                  onPointerDown={handlePointerDown}
                  onPointerUp={commitValues}
                  onPointerCancel={resetDraft}
                  onKeyDown={handleKeyDown}
                  onKeyUp={handleKeyUp}
                  onBlur={handleBlur}
                />
              </>
            ) : (
              <span
                aria-hidden="true"
                className="absolute top-1/2 z-10 h-4 w-4 -translate-x-1/2 -translate-y-1/2 rounded-full bg-focus shadow-[0_1px_3px_rgba(0,0,0,0.25)]"
              />
            )}
          </div>
        </div>
      </div>
    </div>
  );
}

type SliderHandleProps = {
  handle: PriceHandle;
  value: number;
  min: number;
  max: number;
  position: number;
  isDragging: boolean;
  onPointerDown: (handle: PriceHandle, event: PointerEvent<HTMLButtonElement>) => void;
  onPointerUp: () => void;
  onPointerCancel: () => void;
  onKeyDown: (handle: PriceHandle, event: KeyboardEvent<HTMLButtonElement>) => void;
  onKeyUp: (event: KeyboardEvent<HTMLButtonElement>) => void;
  onBlur: () => void;
};

function SliderHandle({
  handle,
  value,
  min,
  max,
  position,
  isDragging,
  onPointerDown,
  onPointerUp,
  onPointerCancel,
  onKeyDown,
  onKeyUp,
  onBlur,
}: SliderHandleProps) {
  return (
    <button
      type="button"
      role="slider"
      aria-label={`${handle === "min" ? "Min." : "Max."} Preis für Online-Beratung`}
      aria-labelledby="online-price-slider-label"
      aria-valuemin={min}
      aria-valuemax={max}
      aria-valuenow={value}
      aria-valuetext={`${formatPrice(value)} Euro`}
      onPointerDown={(event) => onPointerDown(handle, event)}
      onPointerUp={onPointerUp}
      onPointerCancel={onPointerCancel}
      onKeyDown={(event) => onKeyDown(handle, event)}
      onKeyUp={onKeyUp}
      onBlur={onBlur}
      className={`juravia-slider-thumb-transition absolute top-1/2 z-10 h-4 w-4 -translate-x-1/2 -translate-y-1/2 rounded-full border-0 bg-focus shadow-[0_1px_3px_rgba(0,0,0,0.25)] ${
        isDragging ? "scale-[1.125] cursor-grabbing" : "cursor-grab"
      }`}
      style={{ left: `${position}%` }}
    />
  );
}
