"use client";

import { useEffect, useState } from "react";

function formatWait(seconds: number): string {
  if (seconds < 60) return `${seconds}s`;
  const minutes = Math.ceil(seconds / 60);
  return `${minutes} minute${minutes === 1 ? "" : "s"}`;
}

export function TimedFormMessage({ message }: { message: string }) {
  const match = message.match(/\[wait:(\d+)\]/);
  const initialSeconds = match ? Number(match[1]) : 0;
  const [seconds, setSeconds] = useState(initialSeconds);

  useEffect(() => {
    if (seconds <= 0) return;
    const timer = window.setInterval(() => setSeconds((value) => Math.max(0, value - 1)), 1000);
    return () => window.clearInterval(timer);
  }, [seconds]);

  const cleanMessage = message.replace(/\s*\[wait:\d+\]/, "");
  return (
    <>
      {cleanMessage}
      {initialSeconds > 0 && seconds > 0 ? ` Try again in ${formatWait(seconds)}.` : ""}
    </>
  );
}
