"use client";

import { useState, useRef, useEffect } from "react";

export interface TooltipProps {
  text: string;
  children: React.ReactNode;
  position?: "top" | "bottom" | "left" | "right";
  backgroundColor?: string;
  textColor?: string;
  delay?: number;
  tooltipClassName?: string;
  wrapperClassName?: string;
  disabled?: boolean;
}

export function Tooltip({
  text,
  children,
  position = "top",
  backgroundColor = "bg-gray-900",
  textColor = "text-white",
  delay = 200,
  tooltipClassName = "",
  wrapperClassName = "",
  disabled = false,
}: TooltipProps) {
  const [isVisible, setIsVisible] = useState(false);
  const [isMounted, setIsMounted] = useState(false);
  const [coords, setCoords] = useState({ top: 0, left: 0 });
  const timeoutRef = useRef<NodeJS.Timeout | null>(null);
  const triggerRef = useRef<HTMLDivElement>(null);
  const tooltipRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    return () => {
      if (timeoutRef.current) {
        clearTimeout(timeoutRef.current);
      }
    };
  }, []);

  const calculatePosition = () => {
    if (!triggerRef.current || !tooltipRef.current) return;

    const triggerRect = triggerRef.current.getBoundingClientRect();
    const tooltipRect = tooltipRef.current.getBoundingClientRect();
    const gap = 8;

    let top = 0;
    let left = 0;

    switch (position) {
      case "top":
        top = triggerRect.top - tooltipRect.height - gap;
        left = triggerRect.left + triggerRect.width / 2 - tooltipRect.width / 2;
        break;
      case "bottom":
        top = triggerRect.bottom + gap;
        left = triggerRect.left + triggerRect.width / 2 - tooltipRect.width / 2;
        break;
      case "left":
        top = triggerRect.top + triggerRect.height / 2 - tooltipRect.height / 2;
        left = triggerRect.left - tooltipRect.width - gap;
        break;
      case "right":
        top = triggerRect.top + triggerRect.height / 2 - tooltipRect.height / 2;
        left = triggerRect.right + gap;
        break;
    }

    setCoords({ top, left });
  };

  useEffect(() => {
    if (isMounted && isVisible) {
      calculatePosition();
    }
  }, [isMounted, isVisible, position]);

  const handleMouseEnter = () => {
    if (disabled) return;
    
    timeoutRef.current = setTimeout(() => {
      setIsMounted(true);
      setTimeout(() => setIsVisible(true), 10);
    }, delay);
  };

  const handleMouseLeave = () => {
    if (timeoutRef.current) {
      clearTimeout(timeoutRef.current);
    }
    setIsVisible(false);
    setTimeout(() => setIsMounted(false), 200);
  };

  const handleClick = () => {
    if (disabled) return;
    
    const newVisible = !isVisible;
    
    if (newVisible) {
      setIsMounted(true);
      setTimeout(() => setIsVisible(true), 10);
      
      setTimeout(() => {
        setIsVisible(false);
        setTimeout(() => setIsMounted(false), 200);
      }, 3000);
    } else {
      setIsVisible(false);
      setTimeout(() => setIsMounted(false), 200);
    }
  };

  const arrowClasses = {
    top: "top-full left-1/2 -translate-x-1/2 -mt-px",
    bottom: "bottom-full left-1/2 -translate-x-1/2 -mb-px",
    left: "left-full top-1/2 -translate-y-1/2 -ml-px",
    right: "right-full top-1/2 -translate-y-1/2 -mr-px",
  };

  const arrowBorderClasses = {
    top: "border-t-gray-900",
    bottom: "border-b-gray-900",
    left: "border-l-gray-900",
    right: "border-r-gray-900",
  };

  if (disabled) {
    return <>{children}</>;
  }

  return (
    <div
      ref={triggerRef}
      className={`relative inline-flex ${wrapperClassName}`}
      onMouseEnter={handleMouseEnter}
      onMouseLeave={handleMouseLeave}
      onClick={handleClick}
    >
      {children}

      {isMounted && (
        <div
          ref={tooltipRef}
          style={{
            top: `${coords.top}px`,
            left: `${coords.left}px`,
          }}
          className={`
            fixed z-50 px-3 py-1.5 text-xs rounded-lg whitespace-nowrap pointer-events-none
            transition-opacity duration-200
            ${backgroundColor} ${textColor}
            ${isVisible ? "opacity-100" : "opacity-0"}
            ${tooltipClassName}
          `}
          role="tooltip"
          aria-hidden={!isVisible}
        >
          {text}
          
          <div className={`absolute ${arrowClasses[position]}`}>
            <div className={`border-4 border-transparent ${arrowBorderClasses[position]}`}></div>
          </div>
        </div>
      )}
    </div>
  );
}