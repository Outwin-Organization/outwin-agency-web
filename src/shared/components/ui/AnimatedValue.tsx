"use client";

import React, { useState, useEffect, useRef, useCallback } from "react";

export interface AnimatedValueProps {
  value: string | number;
  duration?: number;
  className?: string;
  threshold?: number;
}

interface ParsedValue {
  numValue: number;
  prefix: string;
  suffix: string;
  raw: string;
}

/**
 * AnimatedValue - A unified component for animating numeric values
 */
export default function AnimatedValue({
  value,
  duration = 4000,
  className = "",
  threshold = 0.5,
}: AnimatedValueProps) {
  const [displayValue, setDisplayValue] = useState<string>("0");
  const [hasAnimated, setHasAnimated] = useState<boolean>(false);
  const ref = useRef<HTMLSpanElement | null>(null);

  // Parse the value to extract number and suffix
  const parseValue = useCallback((val: string | number): ParsedValue => {
    const stringVal = String(val);
    // Match number followed by optional suffix (+, %, K, M, B, etc.)
    const match = stringVal.match(/^(\+?)(\d+(?:\.\d+)?)\s*([+%KMB]*)$/i);

    if (!match) {
      return { numValue: 0, prefix: "", suffix: "", raw: stringVal };
    }

    return {
      numValue: parseFloat(match[2]),
      prefix: match[1] || "",
      suffix: match[3] || "",
      raw: stringVal,
    };
  }, []);

  // Animate the value from 0 to target
  const animateValue = useCallback(() => {
    const { numValue, prefix, suffix, raw } = parseValue(value);

    // If we can't parse it, just display the raw value
    if (numValue === 0 && suffix === "" && raw !== "0") {
      setDisplayValue(raw);
      return;
    }

    const startTime = performance.now();
    const isFloat = !Number.isInteger(numValue);

    const animate = (currentTime: number) => {
      const elapsed = currentTime - startTime;
      const progress = Math.min(elapsed / duration, 1);

      // Easing function (ease-out cubic)
      const easeOut = 1 - Math.pow(1 - progress, 3);
      const currentValue = numValue * easeOut;

      if (progress < 1) {
        const displayNum = isFloat
          ? currentValue.toFixed(1)
          : Math.floor(currentValue);
        setDisplayValue(`${prefix}${displayNum}${suffix}`);
        requestAnimationFrame(animate);
      } else {
        // Final value
        const finalNum = isFloat ? numValue.toFixed(1) : numValue;
        setDisplayValue(`${prefix}${finalNum}${suffix}`);
      }
    };

    requestAnimationFrame(animate);
  }, [value, duration, parseValue]);

  // Set up Intersection Observer
  useEffect(() => {
    const currentRef = ref.current;
    if (!currentRef || hasAnimated) return;

    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting && !hasAnimated) {
            setHasAnimated(true);
            animateValue();
          }
        });
      },
      { threshold }
    );

    observer.observe(currentRef);

    return () => {
      if (currentRef) {
        observer.unobserve(currentRef);
      }
    };
  }, [hasAnimated, animateValue, threshold]);

  return (
    <span ref={ref} className={className}>
      {displayValue}
    </span>
  );
}