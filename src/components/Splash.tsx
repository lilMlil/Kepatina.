import { useEffect, useState } from "react";

export function Splash() {
  const [phase, setPhase] = useState<"show" | "fade" | "gone">("show");
  useEffect(() => {
    if (phase === "gone") return;
    if (window.matchMedia?.("(prefers-reduced-motion: reduce)").matches) {
      setPhase("gone");
      return;
    }
    const timer = window.setTimeout(
      () => setPhase(phase === "show" ? "fade" : "gone"),
      phase === "show" ? 3900 : 600,
    );
    return () => window.clearTimeout(timer);
  }, [phase]);

  if (phase === "gone") return null;
  return (
    <button
      type="button"
      onClick={() => setPhase("fade")}
      className="fixed inset-0 z-[100] flex flex-col items-center justify-center gap-4"
      style={{
        background: "#fcfaf0",
        color: "#216443",
        opacity: phase === "fade" ? 0 : 1,
        transition: "opacity 600ms ease",
        pointerEvents: phase === "fade" ? "none" : "auto",
      }}
    >
      <img
        src={`${import.meta.env.BASE_URL}icon-192.png`}
        alt=""
        style={{ width: "min(26vmin, 144px)", borderRadius: "24%" }}
      />
      <span style={{ fontSize: "clamp(32px, 12vmin, 80px)", fontWeight: 800 }}>
        Animora
      </span>
    </button>
  );
}
