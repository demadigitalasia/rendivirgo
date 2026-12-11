"use client";

import { useEffect, useState } from "react";
import { ArrowRight, Pause, Play } from "lucide-react";
import { LocalizedLink as Link } from "@/components/localized-link";
import { useCopy } from "@/components/providers";

const ROTATION_MS = 5000;

export function AnnouncementBar() {
  const t = useCopy();
  const messages = [
    { key: "stones", text: `${t.announcement.authentic} · ${t.announcement.worldwide}`, href: null },
    { key: "precision", text: t.announcement.precision, href: "/materials/dial-precision" },
    { key: "trade", text: t.announcement.trade, href: "/wholesale" },
  ];
  const [index, setIndex] = useState(0);
  const [paused, setPaused] = useState(false);
  const [interactive, setInteractive] = useState(false);
  const [reducedMotion, setReducedMotion] = useState(false);

  useEffect(() => {
    const media = window.matchMedia("(prefers-reduced-motion: reduce)");
    setReducedMotion(media.matches);
    const onChange = () => setReducedMotion(media.matches);
    media.addEventListener("change", onChange);
    return () => media.removeEventListener("change", onChange);
  }, []);

  useEffect(() => {
    if (paused || interactive || reducedMotion) return;
    const timer = window.setInterval(() => setIndex((value) => (value + 1) % messages.length), ROTATION_MS);
    return () => window.clearInterval(timer);
  }, [interactive, messages.length, paused, reducedMotion]);

  const message = messages[index];

  return (
    <div
      className="announcement-bar"
      onMouseEnter={() => setInteractive(true)}
      onMouseLeave={() => setInteractive(false)}
      onFocus={() => setInteractive(true)}
      onBlur={(event) => { if (!event.currentTarget.contains(event.relatedTarget)) setInteractive(false); }}
    >
      <div className="announcement-message" aria-live="off">
        {message.href ? (
          <Link key={message.key} href={message.href}>
            {message.text}<ArrowRight className="rv-icon" size={12} strokeWidth={1.8} aria-hidden="true" />
          </Link>
        ) : (
          <span key={message.key}>{message.text}</span>
        )}
      </div>
      {!reducedMotion ? (
        <button
          type="button"
          className="announcement-pause"
          aria-label={paused ? "Resume announcements" : "Pause announcements"}
          aria-pressed={paused}
          onClick={() => setPaused((value) => !value)}
        >
          {paused ? <Play className="rv-icon" size={11} strokeWidth={2} aria-hidden="true" /> : <Pause className="rv-icon" size={11} strokeWidth={2} aria-hidden="true" />}
        </button>
      ) : null}
    </div>
  );
}
