import { useEffect, useRef } from "react";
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
  const logoRef = useRef(null);

  useEffect(() => {
    const splash = splashRef.current;
    const logoG = logoRef.current;
    const page = document.getElementById("page");

    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
      splash.classList.add("done");
      return;
    }

    let vw;
    let vh;
    let endScale;
    let frameId;
    let t0 = null;
    const idleScale = IDLE_W / LOGO_W;

    function measure() {
      vw = window.innerWidth;
      vh = window.innerHeight;
      endScale = (Math.hypot(vw, vh) / (LOGO_W * 0.07)) * 1.3;
    }

    function setScale(scale) {
      const x = vw / 2 - (LOGO_W / 2) * scale;
      const y = vh / 2 - (LOGO_H / 2) * scale;
      logoG.setAttribute("transform", `translate(${x} ${y}) scale(${scale})`);
    }

    function frame(now) {
      if (t0 === null) t0 = now;
      const t = now - t0;

      if (t < FADE_IN) {
        setScale(idleScale * easeOutQuart(t / FADE_IN));
      } else if (t < FADE_IN + HOLD) {
        setScale(idleScale);
      } else if (t < FADE_IN + HOLD + ZOOM) {
        const progress = (t - FADE_IN - HOLD) / ZOOM;
        const eased = easeInOutCubic(progress);
        setScale(idleScale * Math.pow(endScale / idleScale, eased));
        page.style.transform = `scale(${1.1 - 0.1 * eased})`;
      } else {
        page.style.transform = "";
        splash.classList.add("done");
        document.dispatchEvent(new Event("splash:done"));
        return;
      }

      frameId = window.requestAnimationFrame(frame);
    }

    function start() {
      frameId = window.requestAnimationFrame(frame);
    }

    measure();
    window.addEventListener("resize", measure);
    setScale(0.0001);
    page.style.transform = "scale(1.1)";

    if (document.readyState === "complete") start();
    else window.addEventListener("load", start, { once: true });

    return () => {
      window.cancelAnimationFrame(frameId);
      window.removeEventListener("resize", measure);
      window.removeEventListener("load", start);
      page.style.transform = "";
    };
  }, []);

  return createPortal(
    <svg ref={splashRef} className="splash" aria-hidden="true" preserveAspectRatio="none">
      <defs>
        <mask id="hole" maskUnits="userSpaceOnUse" x="-50%" y="-50%" width="200%" height="200%">
          <rect x="-50%" y="-50%" width="200%" height="200%" fill="#fff" />
          <g ref={logoRef} id="logoG">
            <image href="/splash-logo.svg" x="0" y="0" width={LOGO_W} height={LOGO_H} />
          </g>
        </mask>
      </defs>
      <rect x="-50%" y="-50%" width="200%" height="200%" fill="var(--splash-bg)" mask="url(#hole)" />
    </svg>,
    document.body,
  );
}
