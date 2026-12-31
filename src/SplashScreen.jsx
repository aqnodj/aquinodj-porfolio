import { useLayoutEffect, useRef } from "react";
import { createPortal } from "react-dom";

const LOGO_W = 268;
const LOGO_H = 362;
const IDLE_W = 110;
const FADE_IN = 900;
const HOLD = 500;
const ZOOM = 1800;

const easeOutQuart = t => 1 - Math.pow(1 - t, 4);
const easeInOutCubic = t => t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2;

export default function SplashScreen() {
  const splashRef = useRef(null);

  useLayoutEffect(() => {
    const splash = splashRef.current;
    const page = document.getElementById("page");

    const ctx = splash.getContext("2d");
    if (!ctx || window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
      splash.classList.add("done");
      return;
    }

    const logo = new Image();
    const color = getComputedStyle(splash).getPropertyValue("--splash-bg").trim();
    let scale = 0;
    let vw;
    let vh;
    let endScale;
    let frameId;
    let t0 = null;
    const idleScale = IDLE_W / LOGO_W;

    function measure() {
      vw = window.innerWidth;
      vh = window.innerHeight;
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      splash.width = Math.round(vw * dpr);
      splash.height = Math.round(vh * dpr);
      ctx.setTransform(splash.width / vw, 0, 0, splash.height / vh, 0, 0);
      setScale(scale);
      endScale = (Math.hypot(vw, vh) / (LOGO_W * 0.07)) * 1.3;
    }

    // Cut the same logo out of a viewport-sized overlay in two passes.
    function setScale(next) {
      scale = next;
      ctx.globalCompositeOperation = "source-over";
      ctx.fillStyle = color;
      ctx.fillRect(0, 0, vw, vh);
      if (!logo.naturalWidth || !scale) return;
      const w = LOGO_W * scale, h = LOGO_H * scale;
      ctx.globalCompositeOperation = "destination-out";
      ctx.drawImage(logo, (vw - w) / 2, (vh - h) / 2, w, h);
    }

    function frame(now) {
      if (t0 === null) t0 = now;
      const t = now - t0;

      if (t < FADE_IN) {
        setScale(idleScale * easeOutQuart(t / FADE_IN));
      } else if (t < FADE_IN + HOLD) {
        setScale(idleScale);
        holdTimer = window.setTimeout(() => {
          frameId = window.requestAnimationFrame(frame);
        }, FADE_IN + HOLD - t);
        return;
      } else if (t < FADE_IN + HOLD + ZOOM) {
        const progress = (t - FADE_IN - HOLD) / ZOOM;
        const eased = easeInOutCubic(progress);
        setScale(idleScale * Math.pow(endScale / idleScale, eased));
        page.style.transform = `scale(${1.1 - 0.1 * eased})`;
      } else {
        page.style.willChange = "";
        page.style.transform = "";
        splash.classList.add("done");
        splash.width = splash.height = 0;
        window.removeEventListener("resize", measure);
        document.dispatchEvent(new Event("splash:done"));
        return;
      }

      frameId = window.requestAnimationFrame(frame);
    }

    let holdTimer;
    measure();
    window.addEventListener("resize", measure);
    page.style.willChange = "transform";
    page.style.transform = "scale(1.1)";

    // Start with the logo instead of waiting for unrelated images and fonts.
    let started = false;
    function start() {
      if (started) return;
      started = true;
      clearTimeout(fallback);
      frameId = window.requestAnimationFrame(frame);
    }
    const fallback = window.setTimeout(start, 600);
    logo.onload = logo.onerror = start;
    logo.src = "/splash-logo.svg";

    return () => {
      window.cancelAnimationFrame(frameId);
      window.removeEventListener("resize", measure);
      clearTimeout(holdTimer);
      clearTimeout(fallback);
      logo.onload = logo.onerror = null;
      page.style.willChange = "";
      page.style.transform = "";
    };
  }, []);

  return createPortal(
    <canvas ref={splashRef} className="splash" aria-hidden="true" />,
    document.body,
  );
}
