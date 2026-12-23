"use client";

import { CanvasIcon } from "./canvas-icon";
import { useEffect, useRef, useState } from "react";
import { trackEvent } from "@/lib/analytics";

interface AnalyticsEvent {
  name: "install_copy";
  properties: {
    agent: string;
    skill: string;
  };
}

type CopyStatus = "idle" | "copied" | "failed";

export function CopyButton({
  text,
  label = "Copy command",
  className,
  wrapperClassName,
  analytics,
  successMessage = "Copied to clipboard.",
}: {
  text: string;
  label?: string;
  className?: string;
  wrapperClassName?: string;
  analytics?: AnalyticsEvent;
  successMessage?: string;
}) {
  const [status, setStatus] = useState<CopyStatus>("idle");
  const buttonRef = useRef<HTMLButtonElement>(null);
  const resetTimer = useRef<number | null>(null);

  useEffect(
    () => () => {
      if (resetTimer.current) window.clearTimeout(resetTimer.current);
    },
    [],
  );

  function showStatus(nextStatus: Exclude<CopyStatus, "idle">) {
    if (resetTimer.current) window.clearTimeout(resetTimer.current);
    setStatus(nextStatus);
    if (nextStatus === "copied")
      buttonRef.current?.classList.add("copy-success");
    resetTimer.current = window.setTimeout(() => {
      setStatus("idle");
      buttonRef.current?.classList.remove("copy-success");
    }, 2500);
  }

  async function handleCopy() {
    try {
      await navigator.clipboard.writeText(text);
      if (analytics) trackEvent(analytics.name, analytics.properties);
      showStatus("copied");
    } catch {
      showStatus("failed");
    }
  }

  const buttonLabel =
    status === "copied"
      ? "Copied"
      : status === "failed"
        ? "Copy failed. Try again"
        : label;
  const statusMessage =
    status === "copied"
      ? successMessage
      : status === "failed"
        ? "Copy failed. Select the text and copy it manually."
        : "";

  return (
    <span className={`inline-flex items-center ${wrapperClassName || ""}`}>
      <button
        type="button"
        ref={buttonRef}
        onClick={handleCopy}
        aria-label={buttonLabel}
        className={`inline-flex min-h-11 items-center gap-1.5 rounded border px-2.5 py-1 text-xs transition-[border-color,color,background-color,transform] duration-150 ease-out active:scale-[0.97] focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--color-accent)] ${
          status === "copied"
            ? "border-[var(--color-accent)] bg-[var(--color-accent-dim)] text-[var(--color-accent)]"
            : status === "failed"
              ? "border-red-700 text-red-800 hover:border-red-800"
              : "border-[var(--color-border)] text-[var(--color-muted)] hover:border-[var(--color-border-hover)] hover:bg-[var(--color-surface-raised)] hover:text-[var(--color-heading)]"
        } ${className || ""}`}
      >
        <CanvasIcon
          name={status === "copied" ? "check" : "copy"}
          width="16"
          height="16"
        />
        {status === "copied"
          ? "Copied"
          : status === "failed"
            ? "Retry copy"
            : label}
      </button>
      <span
        role="status"
        aria-live="polite"
        className={
          status === "failed" ? "ml-3 text-xs text-red-800" : "sr-only"
        }
      >
        {statusMessage}
      </span>
    </span>
  );
}
