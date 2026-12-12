import { useEffect, useRef, useState } from "react";

export const NAV = ["home", "about", "portfolio", "contact"];

const initialDetails = {
  name: "David Jake M. Aquino",
  sn: "2023-123456",
  prog: "BS Information Technology",
  col: "National University Lipa",
  img: null,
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

function MovableId() {
  const stageRef = useRef(null);
  const canvasRef = useRef(null);
  const redrawRef = useRef(null);
  const detailsRef = useRef(initialDetails);
  const [details, setDetails] = useState(initialDetails);
  const [editing, setEditing] = useState(false);
  const [photoError, setPhotoError] = useState("");
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  detailsRef.current = details;

  useEffect(() => {
    const image = new Image();
    image.onload = () => setDetails(current => ({ ...current, img: image }));
    image.src = "/djpic.png";
  }, []);

  useEffect(() => {
    if (redrawRef.current) redrawRef.current();
  }, [details]);

  useEffect(() => {
    const canvas = canvasRef.current;
    const stage = stageRef.current;
    const ctx = canvas.getContext("2d");
    let width, height, dpr, cardWidth, cardHeight, segmentLength, cardDistance;
    let front, back, points = [], drag = null, press = null, tapTimer, dropTimer, lastTap = 0, flip = 0, flipTarget = 0;
    let dropStarted = false, dropState = "wait", dropOffset = 0, dropVelocity = 0, anchorY = 0;
    let lastFrameAt = 0, frameAccumulator = 0;
    let frameId;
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
      c.fillStyle = GOLD;
      c.beginPath();
      c.arc(scale * 13, cardHeight * 0.095, scale * 6.2, 0, 7);
      c.fill();
      c.fillStyle = DEEP;
      c.font = `800 ${scale * 5.6}px system-ui, sans-serif`;
      c.textAlign = "center";
      c.textBaseline = "middle";
      c.fillText("NU", scale * 13, cardHeight * 0.097);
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
      if (detailsRef.current.img) {
        const image = detailsRef.current.img;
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
      const name = detailsRef.current.name.toUpperCase();
      fitText(c, name, cardWidth - scale * 14, scale * 7.8, "800");
      c.fillStyle = "#fff";
      c.fillText(name, cardWidth / 2, photoY + photoHeight + scale * 11);
      c.fillStyle = GOLD;
      fitText(c, detailsRef.current.prog, cardWidth - scale * 14, scale * 4.4, "700");
      c.fillText(detailsRef.current.prog, cardWidth / 2, photoY + photoHeight + scale * 17.5);
      c.fillStyle = "rgba(255,255,255,.8)";
      c.font = `500 ${scale * 3.3}px system-ui, sans-serif`;
      const college = detailsRef.current.col;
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
      c.fillText(detailsRef.current.sn, scale * 7, cardHeight - cardHeight * 0.0375);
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
      for (const char of detailsRef.current.sn) seed = (seed * 31 + char.charCodeAt(0)) >>> 0;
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
      b.fillText(detailsRef.current.sn, cardWidth / 2, barcodeY + barcodeHeight + scale * 5);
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
      dpr = Math.min(window.devicePixelRatio || 1, 3);
      const bounds = stage.getBoundingClientRect();
      width = bounds.width;
      height = bounds.height;
      canvas.width = Math.round(width * dpr);
      canvas.height = Math.round(height * dpr);
      cardHeight = Math.min(height * 0.4, width * 0.88 * 1.58);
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
      if (doubleTap) {
        clearTimeout(tapTimer);
        tapTimer = undefined;
      }
      press = { x: point.x, y: point.y, moved: false, doubleTap };
      mouse = point;
      canvas.setPointerCapture(event.pointerId);
      canvas.classList.add("id-drag");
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
        clearTimeout(tapTimer);
        tapTimer = undefined;
      } else if (currentPress.doubleTap) {
        flipTarget = flipTarget ? 0 : 1;
        lastTap = 0;
      } else {
        lastTap = performance.now();
        tapTimer = setTimeout(() => {
          setEditing(true);
          tapTimer = undefined;
          lastTap = 0;
        }, 320);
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

    function drawStrap() {
      const strap = points.slice(0, ROPE_N);
      const path = () => {
        ctx.beginPath();
        ctx.moveTo(strap[0].x, strap[0].y);
        for (let i = 1; i < strap.length; i++) ctx.lineTo(strap[i].x, strap[i].y);
      };
      const strapWidth = Math.max(16, cardWidth * 0.115);
      ctx.lineCap = "butt";
      ctx.lineJoin = "round";
      ctx.strokeStyle = GOLD;
      ctx.lineWidth = strapWidth + 3;
      path();
      ctx.stroke();
      ctx.strokeStyle = BLUE;
      ctx.lineWidth = strapWidth;
      path();
      ctx.stroke();
      for (let i = 0; i < strap.length - 1; i++) {
        const a = strap[i];
        const b = strap[i + 1];
        ctx.save();
        ctx.translate((a.x + b.x) / 2, (a.y + b.y) / 2);
        ctx.rotate(Math.atan2(b.y - a.y, b.x - a.x));
        ctx.fillStyle = "#fff";
        ctx.textAlign = "center";
        ctx.textBaseline = "middle";
        const text = i % 2 ? "UNIVERSITY" : "NATIONAL";
        fitText(ctx, text, segmentLength * 0.82, strapWidth * 0.5, "800");
        ctx.fillText(text, 0, 0);
        ctx.restore();
      }
    }

    function draw() {
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      ctx.clearRect(0, 0, width, height);
      drawStrap();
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
      ctx.fillStyle = "#c9ced8";
      ctx.strokeStyle = "#7d8597";
      ctx.lineWidth = 1.5;
      roundedRect(ctx, -7, -12, 14, 18, 4);
      ctx.fill();
      ctx.stroke();
      ctx.beginPath();
      ctx.arc(0, -1, 3, 0, 7);
      ctx.fillStyle = "#4a5266";
      ctx.fill();
      ctx.restore();
    }

    function animate(timestamp) {
      if (dropState !== "wait") {
        if (!lastFrameAt) lastFrameAt = timestamp;
        frameAccumulator += Math.min(timestamp - lastFrameAt, 50);
        lastFrameAt = timestamp;
        while (frameAccumulator >= 1000 / 120) {
          step();
          frameAccumulator -= 1000 / 120;
        }
      } else {
        lastFrameAt = 0;
        frameAccumulator = 0;
      }
      draw();
      frameId = requestAnimationFrame(animate);
    }

    redrawRef.current = buildFaces;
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
    }, 1500);
    animate();
    return () => {
      cancelAnimationFrame(frameId);
      clearTimeout(dropTimer);
      resizeObserver.disconnect();
      clearTimeout(tapTimer);
      canvas.removeEventListener("pointerdown", handlePointerDown);
      canvas.removeEventListener("pointermove", handlePointerMove);
      canvas.removeEventListener("pointerup", release);
      canvas.removeEventListener("pointercancel", cancelPointer);
      redrawRef.current = null;
    };
  }, []);

  function updateField(event) {
    const { id, value } = event.target;
    setDetails(current => ({ ...current, [id]: value }));
  }

  function uploadPhoto(event) {
    const file = event.target.files?.[0];
    if (!file) return;
    if (!file.type.startsWith("image/")) {
      setPhotoError("Choose an image file.");
      return;
    }
    setPhotoError("");
    const image = new Image();
    const url = URL.createObjectURL(file);
    image.onload = () => {
      setDetails(current => ({ ...current, img: image }));
      URL.revokeObjectURL(url);
    };
    image.onerror = () => {
      setPhotoError("This image could not be loaded.");
      URL.revokeObjectURL(url);
    };
    image.src = url;
  }

  return (
    <section id="home" className="hero">
      <div className="hero-stage" ref={stageRef}>
        <div className="hero-glow" aria-hidden="true" />
        <div className="mobile-id-header" aria-label="Portfolio header">
          <span>Deej</span>
          <button type="button" aria-label="Toggle navigation menu" aria-expanded={mobileMenuOpen} onClick={() => setMobileMenuOpen(open => !open)}>
            <svg viewBox="0 0 24 24" aria-hidden="true">
              <path d="M4 7h16M4 12h16M4 17h16" />
            </svg>
          </button>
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
          <p className="eyebrow"><span /> PORTFOLIO • 2026</p>
          <h1>Building useful things for a <em>digital world.</em></h1>
          <p className="hero-description">I’m David Jake Aquino — an IT graduate focused on thoughtful web applications and practical technology.</p>
          <div className="hero-actions">
            <a className="btn" href="#portfolio">Explore my work <span aria-hidden="true">↗</span></a>
            <a className="hero-link" href="#about">More about me <span aria-hidden="true">↓</span></a>
          </div>
        </div>
        <canvas ref={canvasRef} className="id-canvas" aria-label="Interactive NU student ID card. Tap to edit, drag to swing, and double-tap to flip." />
        <a className="mobile-id-next" href="#about" aria-label="Continue to About">
          <span>Build the story</span>
          <svg viewBox="0 0 24 24" aria-hidden="true"><path d="m7 10 5 5 5-5" /></svg>
        </a>
        {editing && (
          <form className="id-editor" onSubmit={event => { event.preventDefault(); setEditing(false); }}>
            <p className="editor-title">Make it yours <span>×</span></p>
            <label htmlFor="name">Full name</label>
            <input id="name" type="text" value={details.name} maxLength="28" onChange={updateField} />
            <label htmlFor="sn">Student number</label>
            <input id="sn" type="text" value={details.sn} maxLength="16" onChange={updateField} />
            <label htmlFor="prog">Program</label>
            <input id="prog" type="text" value={details.prog} maxLength="34" onChange={updateField} />
            <label htmlFor="col">College</label>
            <input id="col" type="text" value={details.col} maxLength="60" onChange={updateField} />
            <div className="editor-actions">
              <label className="photo-upload">Upload photo<input type="file" accept="image/*" onChange={uploadPhoto} /></label>
              <button type="submit" className="id-button id-button-primary">Done</button>
            </div>
            {photoError && <p className="photo-error" role="alert">{photoError}</p>}
          </form>
        )}
      </div>
    </section>
  );
}

export default MovableId;
