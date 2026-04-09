"use client";

import { useEffect } from "react";
import { useRouter } from "next/navigation";

interface AutoRefreshProps {
  active: boolean;
  intervalMs?: number;
}

export default function AutoRefresh({
  active,
  intervalMs = 5000,
}: AutoRefreshProps) {
  const router = useRouter();

  useEffect(() => {
    if (!active) return;

    const interval = setInterval(() => {
      router.refresh();
    }, intervalMs);

    return () => clearInterval(interval);
  }, [active, intervalMs, router]);

  return null;
}
