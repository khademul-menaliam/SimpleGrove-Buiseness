"use client";

import React, { useState, useEffect } from "react";
import { useLanguage } from "@/context/language-context";

export function FlashSaleCountdown() {
  const { isEn } = useLanguage();
  const [timeLeft, setTimeLeft] = useState({
    hours: 8,
    minutes: 42,
    seconds: 15,
  });

  useEffect(() => {
    // 24-hour cycle timer
    const target = new Date();
    target.setHours(23, 59, 59, 999);

    const updateTimer = () => {
      const now = new Date();
      const diff = Math.max(0, target.getTime() - now.getTime());
      const hours = Math.floor((diff / (1000 * 60 * 60)) % 24);
      const minutes = Math.floor((diff / 1000 / 60) % 60);
      const seconds = Math.floor((diff / 1000) % 60);
      setTimeLeft({ hours, minutes, seconds });
    };

    updateTimer();
    const interval = setInterval(updateTimer, 1000);
    return () => clearInterval(interval);
  }, []);

  const formatNum = (n: number) => n.toString().padStart(2, "0");

  return (
    <div className="flex items-center gap-1 sm:gap-1.5 text-xs font-bold text-on-secondary">
      <span className="text-[11px] text-muted-olive hidden sm:inline mr-1 font-semibold">
        {isEn ? "Ends In:" : "শেষ হতে বাকি:"}
      </span>
      <div className="flex items-center gap-1 font-mono">
        <span className="px-2 py-1 rounded-lg bg-neutral-900 text-white shadow-xs">
          {formatNum(timeLeft.hours)}
          <span className="text-[9px] text-neutral-400 ml-0.5">h</span>
        </span>
        <span className="text-neutral-500 font-bold">:</span>
        <span className="px-2 py-1 rounded-lg bg-neutral-900 text-white shadow-xs">
          {formatNum(timeLeft.minutes)}
          <span className="text-[9px] text-neutral-400 ml-0.5">m</span>
        </span>
        <span className="text-neutral-500 font-bold">:</span>
        <span className="px-2 py-1 rounded-lg bg-secondary text-white shadow-xs animate-pulse">
          {formatNum(timeLeft.seconds)}
          <span className="text-[9px] text-white/80 ml-0.5">s</span>
        </span>
      </div>
    </div>
  );
}
