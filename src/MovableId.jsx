import { useEffect, useRef, useState } from "react";

export const NAV = ["home", "about", "portfolio", "contact"];

export function ThemeToggle({ theme, onToggle }) {
  const nextTheme = theme === "dark" ? "light" : "dark";
  return (
    <button
      type="button"
      className="theme-toggle"
      onClick={onToggle}
      aria-label={`Switch to ${nextTheme} mode`}
      title={`Switch to ${nextTheme} mode`}
    >
      <svg viewBox="0 0 24 24" aria-hidden="true">
        {theme === "dark" ? (
          <path d="M12 2v2m0 16v2M4.93 4.93l1.42 1.42m11.3 11.3 1.42 1.42M2 12h2m16 0h2M4.93 19.07l1.42-1.42m11.3-11.3 1.42-1.42M16 12a4 4 0 1 1-8 0 4 4 0 0 1 8 0Z" />
        ) : (
          <path d="M20.2 15.1A8.5 8.5 0 0 1 8.9 3.8 8.5 8.5 0 1 0 20.2 15.1Z" />
        )}
      </svg>
    </button>
  );
}

export function MusicToggle({ playing, onToggle }) {
  return (
    <button
      type="button"
      className={`music-toggle${playing ? " is-playing" : ""}`}
      onClick={onToggle}
      aria-label={playing ? "Turn music off" : "Play background music"}
      aria-pressed={playing}
      title={playing ? "Turn music off" : "Play background music"}
    >
      <svg viewBox="0 0 24 24" aria-hidden="true">
        <path d="M9 18V5l10-2v13" />
        <circle cx="6.5" cy="18" r="2.5" />
        <circle cx="16.5" cy="16" r="2.5" />
        {!playing && <path d="m4 4 16 16" />}
      </svg>
    </button>
  );
}

const initialDetails = {
  name: "David Jake M. Aquino",
  sn: "2022-182059",
  prog: "BS Information Technology",
  col: "National University Lipa",
  img: null,
  logo: null,
};

const BLUE = "#1c3d8f";
const DEEP = "#0f2766";
const GOLD = "#f2b705";
const ROPE_N = 9;

function roundedRect(ctx, x, y, width, height, radius) {
  ctx.beginPath();
  ctx.moveTo(x + radius, y);
  ctx.arcTo(x + width, y, x + width, y + height, radius);
  ctx.arcTo(x + width, y + height, x, y + height, radius);
  ctx.arcTo(x, y + height, x, y, radius);
  ctx.arcTo(x, y, x + width, y, radius);
  ctx.closePath();
}

function fitText(ctx, text, maxWidth, size, weight) {
  ctx.font = `${weight} ${size}px system-ui, sans-serif`;
  while (ctx.measureText(text).width > maxWidth && size > 8) {
    size -= 1;
    ctx.font = `${weight} ${size}px system-ui, sans-serif`;
  }
}

function MovableId({ theme, onToggleTheme, musicPlaying, onToggleMusic }) {
  const stageRef = useRef(null);
  const canvasRef = useRef(null);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  useEffect(() => {
    const details = { ...initialDetails };
    const canvas = canvasRef.current;
    const stage = stageRef.current;
    const ctx = canvas.getContext("2d");
    let width, height, dpr, cardWidth, cardHeight, segmentLength, cardDistance;
    let front, back, points = [], drag = null, press = null, dropTimer, lastTap = 0, flip = 0, flipTarget = 0;
    let dropStarted = false, dropState = "wait", dropOffset = 0, dropVelocity = 0, anchorY = 0;
    let lastFrameAt = 0, frameAccumulator = 0;
    let frameId = null, idleTimer = null;
    let inView = false;
    let restingFrames = 0;
    let mouse = { x: 0, y: 0 };

    function buildFaces() {
      if (!cardWidth || !cardHeight) return;
      const scale = cardWidth / 100;
      const makeFace = () => {
        const face = document.createElement("canvas");
        face.width = Math.round(cardWidth * dpr);
        face.height = Math.round(cardHeight * dpr);
        const faceCtx = face.getContext("2d");
        faceCtx.scale(dpr, dpr);
        return [face, faceCtx];
      };
      const [frontCanvas, c] = makeFace();
      front = frontCanvas;
      roundedRect(c, 0, 0, cardWidth, cardHeight, scale * 5);
      c.save();
      c.clip();
      const gradient = c.createLinearGradient(0, 0, cardWidth, cardHeight);
      gradient.addColorStop(0, "#2253c0");
      gradient.addColorStop(0.55, BLUE);
      gradient.addColorStop(1, DEEP);
      c.fillStyle = gradient;
      c.fillRect(0, 0, cardWidth, cardHeight);
      c.fillStyle = "rgba(242,183,5,.14)";
      c.beginPath();
      c.moveTo(cardWidth, cardHeight * 0.28);
      c.lineTo(cardWidth, cardHeight * 0.62);
      c.lineTo(0, cardHeight * 0.84);
      c.lineTo(0, cardHeight * 0.58);
      c.closePath();
      c.fill();
      c.fillStyle = "rgba(255,255,255,.06)";
      c.beginPath();
      c.arc(cardWidth * 0.95, cardHeight * 0.05, cardWidth * 0.5, 0, 7);
      c.fill();

      c.fillStyle = "rgba(0,0,0,.45)";
      roundedRect(c, cardWidth / 2 - scale * 9, cardHeight * 0.022, scale * 18, scale * 3.2, scale * 1.6);
      c.fill();
      if (details.logo) {
        c.drawImage(details.logo, scale * 6.5, cardHeight * 0.03, scale * 13, scale * 13);
      }
      c.textAlign = "left";
      c.fillStyle = "#fff";
      c.font = `800 ${scale * 5.6}px system-ui, sans-serif`;
      c.fillText("NATIONAL", scale * 22, cardHeight * 0.082);
      c.fillStyle = GOLD;
      c.font = `700 ${scale * 4.1}px system-ui, sans-serif`;
      c.fillText("UNIVERSITY", scale * 22, cardHeight * 0.114);

      const photoX = scale * 14;
      const photoY = cardHeight * 0.17;
      const photoWidth = cardWidth - scale * 28;
      const photoHeight = photoWidth * 1.12;
      c.fillStyle = GOLD;
      roundedRect(c, photoX - scale * 1.2, photoY - scale * 1.2, photoWidth + scale * 2.4, photoHeight + scale * 2.4, scale * 4);
      c.fill();
      c.save();
      roundedRect(c, photoX, photoY, photoWidth, photoHeight, scale * 3);
      c.clip();
      const photoGradient = c.createLinearGradient(0, photoY, 0, photoY + photoHeight);
      photoGradient.addColorStop(0, "#7fb2ff");
      photoGradient.addColorStop(1, "#2d5fcf");
      c.fillStyle = photoGradient;
      c.fillRect(photoX, photoY, photoWidth, photoHeight);
      if (details.img) {
        const image = details.img;
        const imageScale = Math.max(photoWidth / image.width, photoHeight / image.height);
        const imageWidth = image.width * imageScale;
        const imageHeight = image.height * imageScale;
        c.drawImage(image, photoX + (photoWidth - imageWidth) / 2, photoY + (photoHeight - imageHeight) / 2, imageWidth, imageHeight);
      } else {
        c.fillStyle = "rgba(255,255,255,.85)";
        c.beginPath();
        c.arc(photoX + photoWidth / 2, photoY + photoHeight * 0.38, photoWidth * 0.2, 0, 7);
        c.fill();
        c.beginPath();
        c.ellipse(photoX + photoWidth / 2, photoY + photoHeight * 1.02, photoWidth * 0.42, photoHeight * 0.38, 0, 0, 7);
        c.fill();
      }
      c.restore();

      c.textAlign = "center";
      c.textBaseline = "alphabetic";
      const name = details.name.toUpperCase();
      fitText(c, name, cardWidth - scale * 14, scale * 7.8, "800");
      c.fillStyle = "#fff";
      c.fillText(name, cardWidth / 2, photoY + photoHeight + scale * 11);
      c.fillStyle = GOLD;
      fitText(c, details.prog, cardWidth - scale * 14, scale * 4.4, "700");
      c.fillText(details.prog, cardWidth / 2, photoY + photoHeight + scale * 17.5);
      c.fillStyle = "rgba(255,255,255,.8)";
      c.font = `500 ${scale * 3.3}px system-ui, sans-serif`;
      const college = details.col;
      const collegeWords = college.split(" ");
      const collegeWidth = cardWidth - scale * 20;
      let collegeLine = "";
      let collegeY = photoY + photoHeight + scale * 22.6;
      for (const word of collegeWords) {
        const test = collegeLine ? `${collegeLine} ${word}` : word;
        if (c.measureText(test).width > collegeWidth && collegeLine) {
          c.fillText(collegeLine, cardWidth / 2, collegeY);
          collegeY += scale * 4.2;
          collegeLine = word;
        } else collegeLine = test;
      }
      c.fillText(collegeLine, cardWidth / 2, collegeY);

      c.fillStyle = GOLD;
      c.fillRect(0, cardHeight - cardHeight * 0.075, cardWidth, cardHeight * 0.075);
      c.fillStyle = DEEP;
      c.textBaseline = "middle";
      c.textAlign = "left";
      c.font = `800 ${scale * 4}px ui-monospace, Menlo, monospace`;
      c.fillText(details.sn, scale * 7, cardHeight - cardHeight * 0.0375);
      c.textAlign = "right";
      c.font = `800 ${scale * 3.8}px system-ui, sans-serif`;
      c.fillText("BULLDOGS", cardWidth - scale * 7, cardHeight - cardHeight * 0.0375);
      c.restore();
      c.strokeStyle = "rgba(255,255,255,.25)";
      c.lineWidth = 1;
      roundedRect(c, 0.5, 0.5, cardWidth - 1, cardHeight - 1, scale * 5);
      c.stroke();

      const [backCanvas, b] = makeFace();
      back = backCanvas;
      roundedRect(b, 0, 0, cardWidth, cardHeight, scale * 5);
      b.save();
      b.clip();
      b.fillStyle = "#f6f8ff";
      b.fillRect(0, 0, cardWidth, cardHeight);
      b.fillStyle = BLUE;
      b.fillRect(0, 0, cardWidth, cardHeight * 0.12);
      b.fillStyle = "rgba(0,0,0,.35)";
      roundedRect(b, cardWidth / 2 - scale * 9, cardHeight * 0.022, scale * 18, scale * 3.2, scale * 1.6);
      b.fill();
      b.fillStyle = GOLD;
      b.fillRect(0, cardHeight * 0.12, cardWidth, cardHeight * 0.012);
      b.textAlign = "center";
      b.textBaseline = "middle";
      b.fillStyle = DEEP;
      b.font = `800 ${scale * 6}px system-ui, sans-serif`;
      b.fillText("NU", cardWidth / 2, cardHeight * 0.2);
      b.font = `600 ${scale * 3.6}px system-ui, sans-serif`;
      b.fillStyle = "#33457a";
      ["This card is the property of", "National University.", "If found, please return to the", "Registrar's Office, Lipa City."]
        .forEach((line, index) => b.fillText(line, cardWidth / 2, cardHeight * 0.29 + index * scale * 5.2));
      b.fillStyle = DEEP;
      b.font = `700 ${scale * 3.8}px system-ui, sans-serif`;
      b.fillText("Portfolio ID", cardWidth / 2, cardHeight * 0.5);
      let seed = 0;
      for (const char of details.sn) seed = (seed * 31 + char.charCodeAt(0)) >>> 0;
      const random = () => {
        seed = (seed * 1664525 + 1013904223) >>> 0;
        return seed / 4294967296;
      };
      let x = scale * 12;
      const barcodeY = cardHeight * 0.58;
      const barcodeHeight = cardHeight * 0.17;
      b.fillStyle = "#10244f";
      while (x < cardWidth - scale * 12) {
        const barWidth = scale * (0.5 + Math.floor(random() * 3) * 0.6);
        if (random() > 0.35) b.fillRect(x, barcodeY, barWidth, barcodeHeight);
        x += barWidth + scale * 0.6;
      }
      b.font = `600 ${scale * 4}px ui-monospace, Menlo, monospace`;
      b.fillStyle = "#10244f";
      b.fillText(details.sn, cardWidth / 2, barcodeY + barcodeHeight + scale * 5);
      b.fillStyle = BLUE;
      b.fillRect(0, cardHeight - cardHeight * 0.075, cardWidth, cardHeight * 0.075);
      b.fillStyle = GOLD;
      b.font = `800 ${scale * 3.5}px system-ui, sans-serif`;
      b.fillText("NATIONAL UNIVERSITY • BULLDOGS", cardWidth / 2, cardHeight - cardHeight * 0.0375);
      b.restore();
      b.strokeStyle = "rgba(16,36,79,.25)";
      b.lineWidth = 1;
      roundedRect(b, 0.5, 0.5, cardWidth - 1, cardHeight - 1, scale * 5);
      b.stroke();
    }

    function layout(first = false) {
      // Use layout dimensions, independent of the splash screen's temporary transform.
      const nextDpr = Math.min(window.devicePixelRatio || 1, 2);
      if (!first && width === stage.clientWidth && height === stage.clientHeight && dpr === nextDpr) return;
      dpr = nextDpr;
      width = stage.clientWidth;
      height = stage.clientHeight;
      canvas.width = Math.round(width * dpr);
      canvas.height = Math.round(height * dpr);
      cardHeight = Math.min(height * (width > height ? 0.58 : width < 700 ? 0.4 : 0.5), width * 0.88 * 1.58);
      cardWidth = cardHeight * 0.63;
      const ropeLength = Math.min(height * 0.28, cardHeight * 0.85);
      segmentLength = ropeLength / (ROPE_N - 1);
      cardDistance = cardHeight * 0.46;
      const anchorX = width * (width < 700 ? 0.5 : 0.76);
      if (first || points.length === 0) {
        dropOffset = cardHeight + ropeLength + 120;
        anchorY = -20 - dropOffset;
        points = [];
        for (let i = 0; i < ROPE_N; i++) {
          points.push({ x: anchorX, y: anchorY + i * segmentLength, px: anchorX, py: anchorY + i * segmentLength, w: i ? 1 : 0 });
        }
        const anchor = points[ROPE_N - 1];
        points.push({ x: anchor.x, y: anchor.y + cardDistance, px: anchor.x, py: anchor.y + cardDistance, w: 0.45 });
        points[ROPE_N - 1].px -= 14;
        points[ROPE_N].px -= 22;
      } else {
        if (dropState === "wait") {
          dropOffset = cardHeight + ropeLength + 120;
          anchorY = -20 - dropOffset;
        }
        const dx = anchorX - points[0].x;
        const dy = anchorY - points[0].y;
        points.forEach(point => {
          point.x += dx;
          point.y += dy;
          point.px += dx;
          point.py += dy;
        });
        points[0].x = points[0].px = anchorX;
        points[0].y = points[0].py = anchorY;
      }
      buildFaces();
      wake();
    }

    function cardTransform() {
      const anchor = points[ROPE_N - 1];
      const bottom = points[ROPE_N];
      return { anchor, angle: Math.atan2(-(bottom.x - anchor.x), bottom.y - anchor.y) };
    }

    function localPosition(x, y) {
      const { anchor, angle } = cardTransform();
      const dx = x - anchor.x;
      const dy = y - anchor.y;
      const cosine = Math.cos(-angle);
      const sine = Math.sin(-angle);
      return { x: dx * cosine - dy * sine + cardWidth / 2, y: dx * sine + dy * cosine + cardHeight * 0.04 };
    }

    function worldPosition(x, y) {
      const { anchor, angle } = cardTransform();
      const dx = x - cardWidth / 2;
      const dy = y - cardHeight * 0.04;
      const cosine = Math.cos(angle);
      const sine = Math.sin(angle);
      return { x: anchor.x + dx * cosine - dy * sine, y: anchor.y + dx * sine + dy * cosine };
    }

    function position(event) {
      const bounds = canvas.getBoundingClientRect();
      return { x: event.clientX - bounds.left, y: event.clientY - bounds.top };
    }

    function handlePointerDown(event) {
      if (!dropStarted) return;
      const point = position(event);
      const local = localPosition(point.x, point.y);
      if (local.x < -10 || local.x > cardWidth + 10 || local.y < -10 || local.y > cardHeight + 10) return;
      drag = { x: Math.max(0, Math.min(cardWidth, local.x)), y: Math.max(0, Math.min(cardHeight, local.y)) };
      const now = performance.now();
      const doubleTap = now - lastTap < 320;
      press = { x: point.x, y: point.y, moved: false, doubleTap };
      mouse = point;
      canvas.setPointerCapture(event.pointerId);
      canvas.classList.add("id-drag");
      wake();
    }

    function handlePointerMove(event) {
      if (!drag) return;
      mouse = position(event);
      if (press && Math.hypot(mouse.x - press.x, mouse.y - press.y) > 8) press.moved = true;
    }

    function release() {
      const currentPress = press;
      drag = null;
      press = null;
      canvas.classList.remove("id-drag");
      if (!currentPress) return;
      if (currentPress.moved) {
        lastTap = 0;
      } else if (currentPress.doubleTap) {
        flipTarget = flipTarget ? 0 : 1;
        lastTap = 0;
      } else {
        lastTap = performance.now();
      }
    }

    function cancelPointer() {
      drag = null;
      press = null;
      canvas.classList.remove("id-drag");
    }

    function step() {
      if (dropState === "drop") {
        dropVelocity += 1.8;
        dropOffset -= dropVelocity;
        if (dropOffset <= 0) {
          dropOffset = 0;
          dropState = "done";
        }
        anchorY = -20 - dropOffset;
      }
      const gravity = 0.7 * (height / 800 + 0.4) / 1.4;
      for (const point of points) {
        if (!point.w) continue;
        const vx = (point.x - point.px) * 0.992;
        const vy = (point.y - point.py) * 0.992;
        point.px = point.x;
        point.py = point.y;
        point.x += vx;
        point.y += vy + gravity;
      }
      if (drag) {
        const world = worldPosition(drag.x, drag.y);
        let dx = (mouse.x - world.x) * 0.5;
        let dy = (mouse.y - world.y) * 0.5;
        const distance = Math.hypot(dx, dy);
        if (distance > 60) {
          dx *= 60 / distance;
          dy *= 60 / distance;
        }
        const anchor = points[ROPE_N - 1];
        const bottom = points[ROPE_N];
        anchor.x += dx;
        anchor.y += dy;
        bottom.x += dx;
        bottom.y += dy;
      }
      for (let iteration = 0; iteration < 14; iteration++) {
        points[0].x = width * (width < 700 ? 0.5 : 0.76);
        points[0].y = anchorY;
        for (let i = 0; i < points.length - 1; i++) {
          const a = points[i];
          const b = points[i + 1];
          const length = i < ROPE_N - 1 ? segmentLength : cardDistance;
          const dx = b.x - a.x;
          const dy = b.y - a.y;
          const distance = Math.hypot(dx, dy) || 1e-4;
          const difference = (distance - length) / distance;
          const totalWeight = a.w + b.w;
          if (!totalWeight) continue;
          a.x += dx * difference * a.w / totalWeight;
          a.y += dy * difference * a.w / totalWeight;
          b.x -= dx * difference * b.w / totalWeight;
          b.y -= dy * difference * b.w / totalWeight;
        }
        for (let i = 1; i < ROPE_N - 1; i++) {
          const a = points[i - 1];
          const b = points[i];
          const c = points[i + 1];
          b.x += ((a.x + c.x) / 2 - b.x) * 0.015;
          b.y += ((a.y + c.y) / 2 - b.y) * 0.015;
        }
      }
      for (const point of points) {
        if (!point.w) continue;
        point.x = Math.max(10, Math.min(width - 10, point.x));
        if (point.y > height + cardHeight) point.y = height + cardHeight;
      }
      flip += (flipTarget - flip) * 0.14;
    }

    function hash(n) {
      const value = Math.sin(n * 127.1 + 311.7) * 43758.5453;
      return value - Math.floor(value);
    }

    function sampleWebPath() {
      const web = points.slice(0, ROPE_N);
      const samples = [];
      const stepsPerSegment = 7;
      for (let i = 0; i < web.length - 1; i++) {
        const p0 = web[Math.max(0, i - 1)];
        const p1 = web[i];
        const p2 = web[i + 1];
        const p3 = web[Math.min(web.length - 1, i + 2)];
        for (let j = 0; j < stepsPerSegment; j++) {
          const t = j / stepsPerSegment;
          const t2 = t * t;
          const t3 = t2 * t;
          samples.push({
            x: 0.5 * (2 * p1.x + (-p0.x + p2.x) * t + (2 * p0.x - 5 * p1.x + 4 * p2.x - p3.x) * t2 + (-p0.x + 3 * p1.x - 3 * p2.x + p3.x) * t3),
            y: 0.5 * (2 * p1.y + (-p0.y + p2.y) * t + (2 * p0.y - 5 * p1.y + 4 * p2.y - p3.y) * t2 + (-p0.y + 3 * p1.y - 3 * p2.y + p3.y) * t3),
          });
        }
      }
      samples.push({ x: web[web.length - 1].x, y: web[web.length - 1].y });
      return samples;
    }

    function drawWeb() {
      const web = sampleWebPath();
      const length = web.length;
      const time = performance.now() / 1000;
      for (let i = 0; i < length; i++) {
        const previous = web[Math.max(0, i - 1)];
        const next = web[Math.min(length - 1, i + 1)];
        const dx = next.x - previous.x;
        const dy = next.y - previous.y;
        const distance = Math.hypot(dx, dy) || 1;
        const point = web[i];
        point.nx = -dy / distance;
        point.ny = dx / distance;
        point.progress = i / (length - 1);
        const lump = 0.65 + 0.75 * hash(Math.floor(point.progress * 28)) + 0.2 * Math.sin(point.progress * 45 + time * 1.6);
        point.width = (1.3 + 3.8 * (1 - point.progress)) * lump;
      }
      const pass = (shift, color, lineWidth) => {
        ctx.strokeStyle = color;
        ctx.lineWidth = lineWidth;
        ctx.lineCap = "round";
        ctx.lineJoin = "round";
        for (let fiber = 0; fiber < 5; fiber++) {
          ctx.beginPath();
          for (let i = 0; i < length; i++) {
            const point = web[i];
            const offset = point.width * (0.8 * Math.sin(point.progress * 58 + fiber * 1.3) + 0.9 * (hash(i * 7.3 + fiber * 11) - 0.5));
            const x = point.x + point.nx * offset + shift;
            const y = point.y + point.ny * offset;
            if (i === 0) ctx.moveTo(x, y);
            else ctx.lineTo(x, y);
          }
          ctx.stroke();
        }
        ctx.beginPath();
        for (let i = 1; i < length - 1; i++) {
          if (hash(i * 2.9) < 0.45) continue;
          const point = web[i];
          const start = (hash(i * 5.1) - 0.5) * 2;
          const end = (hash(i * 8.7) - 0.5) * 2;
          ctx.moveTo(point.x + point.nx * point.width * start + shift, point.y + point.ny * point.width * start);
          ctx.lineTo(
            point.x + point.nx * point.width * end + point.ny * 3.2 + shift,
            point.y + point.ny * point.width * end - point.nx * 3.2
          );
        }
        ctx.stroke();
      };
      ctx.save();
      // Keep the layered strands and glow with normal source-over compositing.
      pass(1.4, "rgba(255,135,45,.55)", 0.9);
      pass(-1.4, "rgba(55,135,255,.85)", 1);
      ctx.shadowColor = "rgba(120,190,255,.95)";
      ctx.shadowBlur = 11;
      pass(0, "rgba(232,247,255,.9)", 0.7);
      ctx.shadowBlur = 0;
      ctx.strokeStyle = "rgba(200,230,255,.55)";
      ctx.lineWidth = 1.1;
      ctx.beginPath();
      web.forEach((point, i) => i ? ctx.lineTo(point.x, point.y) : ctx.moveTo(point.x, point.y));
      ctx.stroke();
      for (let k = 0; k < 9; k++) {
        const point = web[Math.floor(hash(k * 3.3) * (length - 2)) + 1];
        const twinkle = 0.5 + 0.5 * Math.sin(time * 3 + k * 2.1);
        const radius = 1.2 + 2.4 * twinkle;
        const glow = ctx.createRadialGradient(point.x, point.y, 0, point.x, point.y, radius * 3);
        glow.addColorStop(0, `rgba(255,255,255,${0.55 + 0.4 * twinkle})`);
        glow.addColorStop(1, "rgba(120,180,255,0)");
        ctx.fillStyle = glow;
        ctx.beginPath();
        ctx.arc(point.x, point.y, radius * 3, 0, Math.PI * 2);
        ctx.fill();
      }
      ctx.restore();
    }

    function drawWebAttachment() {
      const branches = [];
      for (let k = 0; k < 5; k++) {
        branches.push([
          Math.PI / 2 + (k - 2) * 0.28 + (hash(k * 4.4) - 0.5) * 0.16,
          cardHeight * 0.012 + hash(k * 9.1) * cardHeight * 0.025,
        ]);
      }
      const strokeBranches = (shift, color, lineWidth) => {
        ctx.strokeStyle = color;
        ctx.lineWidth = lineWidth;
        ctx.beginPath();
        branches.forEach(([angle, branchLength], k) => {
          let x = shift;
          let y = 0;
          let direction = angle;
          ctx.moveTo(x, y);
          for (let j = 1; j <= 4; j++) {
            direction += (hash(k * 13 + j * 3.7) - 0.5) * 0.9;
            x += Math.cos(direction) * branchLength / 4;
            y += Math.sin(direction) * branchLength / 4;
            ctx.lineTo(x, y);
            if (j === 2) {
              ctx.moveTo(x, y);
              ctx.lineTo(x + Math.cos(direction + 0.7) * branchLength * 0.12, y + Math.sin(direction + 0.7) * branchLength * 0.12);
              ctx.moveTo(x, y);
            }
          }
        });
        ctx.stroke();
      };
      const knot = (shift, color) => {
        ctx.fillStyle = color;
        for (let k = 0; k < 8; k++) {
          const angle = hash(k * 2.2) * Math.PI * 2;
          const radius = hash(k * 5.7) * 3.5;
          ctx.beginPath();
          ctx.ellipse(
            shift + Math.cos(angle) * radius * 0.8,
            Math.sin(angle) * radius * 0.9 + 2,
            0.7 + hash(k) * 1.3,
            0.5 + hash(k * 3),
            hash(k * 6) * 3,
            0,
            Math.PI * 2
          );
          ctx.fill();
        }
      };
      ctx.save();
      ctx.lineCap = "round";
      ctx.lineJoin = "round";
      strokeBranches(1.2, "rgba(255,135,45,.4)", 0.8);
      strokeBranches(-1.2, "rgba(55,135,255,.65)", 0.9);
      ctx.shadowColor = "rgba(120,190,255,.95)";
      ctx.shadowBlur = 5;
      strokeBranches(0, "rgba(232,247,255,.75)", 0.65);
      knot(1.3, "rgba(255,135,45,.35)");
      knot(-1.3, "rgba(55,135,255,.55)");
      knot(0, "rgba(232,247,255,.7)");
      ctx.restore();
    }

    function draw() {
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      ctx.clearRect(0, 0, width, height);
      drawWeb();
      const { anchor, angle } = cardTransform();
      ctx.save();
      ctx.translate(anchor.x, anchor.y);
      ctx.rotate(angle);
      const face = flip > 0.5 ? back : front;
      ctx.shadowColor = "rgba(0,0,30,.45)";
      ctx.shadowBlur = 26;
      ctx.shadowOffsetY = 12;
      ctx.save();
      ctx.scale(Math.abs(Math.cos(Math.PI * flip)) || 0.001, 1);
      ctx.drawImage(face, -cardWidth / 2, -cardHeight * 0.04, cardWidth, cardHeight);
      ctx.shadowColor = "transparent";
      const sheen = Math.sin(angle * 2.2 + flip * 3) * 0.5 + 0.5;
      const shine = ctx.createLinearGradient(-cardWidth / 2, -cardHeight * 0.04, cardWidth / 2, cardHeight * 0.9);
      shine.addColorStop(Math.max(0, sheen - 0.25), "rgba(255,255,255,0)");
      shine.addColorStop(sheen, "rgba(255,255,255,.16)");
      shine.addColorStop(Math.min(1, sheen + 0.25), "rgba(255,255,255,0)");
      ctx.fillStyle = shine;
      roundedRect(ctx, -cardWidth / 2, -cardHeight * 0.04, cardWidth, cardHeight, cardWidth * 0.05);
      ctx.fill();
      ctx.restore();
      drawWebAttachment();
      ctx.restore();
    }

    function pause() {
      cancelAnimationFrame(frameId);
      clearTimeout(idleTimer);
      frameId = idleTimer = null;
      lastFrameAt = frameAccumulator = 0;
    }

    function schedule() {
      idleTimer = null;
      if (inView && !document.hidden && dropStarted && frameId === null) {
        frameId = requestAnimationFrame(animate);
      }
    }

    function wake() {
      restingFrames = 0;
      clearTimeout(idleTimer);
      schedule();
    }

    function syncVisibility() {
      if (inView && !document.hidden) {
        wake();
      } else {
        cancelPointer();
        pause();
      }
    }

    function animate(timestamp) {
      frameId = null;
      if (restingFrames < 15) {
        // Keep the existing 120 Hz simulation during the drop, swing and drag.
        if (!lastFrameAt) lastFrameAt = timestamp;
        frameAccumulator += Math.min(timestamp - lastFrameAt, 50);
        lastFrameAt = timestamp;
        while (frameAccumulator >= 1000 / 120) {
          step();
          frameAccumulator -= 1000 / 120;
        }

        const still = !drag && dropState === "done" && Math.abs(flipTarget - flip) < 0.001 &&
          points.every(point => !point.w || Math.abs(point.x - point.px) + Math.abs(point.y - point.py) < 0.01);
        restingFrames = still ? restingFrames + 1 : 0;
      }
      draw();
      if (restingFrames >= 15) {
        // Only the subtle web shimmer needs updating while stationary.
        lastFrameAt = frameAccumulator = 0;
        idleTimer = window.setTimeout(schedule, 50);
      } else {
        schedule();
      }
    }

    // Both images are canvas resources. Loading them should not re-render the React tree.
    function loadFaceAsset(key, url, fallback) {
      const image = new Image();
      image.decoding = "async";
      image.onload = () => {
        details[key] = image;
        buildFaces();
        wake();
      };
      image.onerror = () => {
        image.onerror = null;
        image.src = fallback;
      };
      image.src = url;
      return image;
    }

    const portrait = loadFaceAsset("img", "/optimized/djpic.webp", "/djpic.png");
    const logo = loadFaceAsset("logo", "/optimized/nulogo.webp", "/nulogo.png");
    const visibility = new IntersectionObserver(([entry]) => {
      inView = entry.isIntersecting;
      syncVisibility();
    });
    visibility.observe(stage);
    document.addEventListener("visibilitychange", syncVisibility);
    canvas.addEventListener("pointerdown", handlePointerDown);
    canvas.addEventListener("pointermove", handlePointerMove);
    canvas.addEventListener("pointerup", release);
    canvas.addEventListener("pointercancel", cancelPointer);
    const resizeObserver = new ResizeObserver(() => layout());
    resizeObserver.observe(stage);
    layout(true);
    dropTimer = window.setTimeout(() => {
      dropStarted = true;
      dropState = "drop";
      canvas.classList.add("id-revealed");
      wake();
    }, 1500);
    return () => {
      pause();
      visibility.disconnect();
      document.removeEventListener("visibilitychange", syncVisibility);
      portrait.onload = portrait.onerror = logo.onload = logo.onerror = null;
      clearTimeout(dropTimer);
      resizeObserver.disconnect();
      canvas.removeEventListener("pointerdown", handlePointerDown);
      canvas.removeEventListener("pointermove", handlePointerMove);
      canvas.removeEventListener("pointerup", release);
      canvas.removeEventListener("pointercancel", cancelPointer);
    };
  }, []);

  return (
    <section id="home" className="hero">
      <div className="hero-stage" ref={stageRef}>
        <div className="hero-glow" aria-hidden="true" />
        <div className="mobile-id-header" aria-label="Portfolio header">
          <span>Deej</span>
          <div className="mobile-header-actions">
            <MusicToggle playing={musicPlaying} onToggle={onToggleMusic} />
            <ThemeToggle theme={theme} onToggle={onToggleTheme} />
            <button type="button" className="mobile-menu-toggle" aria-label="Toggle navigation menu" aria-expanded={mobileMenuOpen} onClick={() => setMobileMenuOpen(open => !open)}>
              <svg viewBox="0 0 24 24" aria-hidden="true">
                <path d="M4 7h16M4 12h16M4 17h16" />
              </svg>
            </button>
          </div>
          {mobileMenuOpen && (
            <div className="mobile-menu-overlay">
              <button className="mobile-menu-scrim" type="button" aria-label="Close navigation menu" onClick={() => setMobileMenuOpen(false)} />
              <nav className="mobile-menu" aria-label="Mobile navigation">
                <div className="mobile-menu-heading">
                  <span>Navigate</span>
                  <button type="button" aria-label="Close navigation menu" onClick={() => setMobileMenuOpen(false)}>
                    <svg viewBox="0 0 24 24" aria-hidden="true"><path d="m6 6 12 12M18 6 6 18" /></svg>
                  </button>
                </div>
                {NAV.map((id, index) => (
                  <a key={id} href={"#" + id} onClick={() => setMobileMenuOpen(false)}>
                    <span>0{index + 1}</span>{id[0].toUpperCase() + id.slice(1)}
                  </a>
                ))}
              </nav>
            </div>
          )}
        </div>
        <div className="hero-copy">
          <p className="eyebrow"><span /> MY PORTFOLIO</p>
          <h1>Have an idea? Let’s bring it to <em>life.</em></h1>
          <p className="hero-description">I enjoy turning ideas into websites and apps that are practical, thoughtful, and easy to use.</p>
          <div className="hero-actions">
            <a className="btn" href="#portfolio">Explore my work <span aria-hidden="true">↗</span></a>
            <a className="hero-link" href="#about">More about me <span aria-hidden="true">↓</span></a>
          </div>
        </div>
        <canvas ref={canvasRef} className="id-canvas" aria-label="Interactive NU student ID card. Drag to swing and double-tap to flip." />
        <a className="mobile-id-next" href="#about" aria-label="Continue to About">
          <span>Build the story</span>
          <svg viewBox="0 0 24 24" aria-hidden="true"><path d="m7 10 5 5 5-5" /></svg>
        </a>
      </div>
    </section>
  );
}

export default MovableId;
