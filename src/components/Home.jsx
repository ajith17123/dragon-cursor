import React, { useRef, useEffect } from "react";
import "../assets/style/Home.css";

const SEGMENT_COUNT = 42;
const SPACING = 14;

export default function Home() {
  const canvasRef = useRef(null);
  const mouse = useRef({ x: 0, y: 0, targetX: 0, targetY: 0, isMoving: false });
  const animFrameId = useRef(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;

    const ctx = canvas.getContext("2d");

    // Full screen resize handler
    const resize = () => {
      const width = window.innerWidth;
      const height = window.innerHeight;
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      canvas.width = width * dpr;
      canvas.height = height * dpr;
      ctx.scale(dpr, dpr);
    };

    resize();
    window.addEventListener("resize", resize);

    // Initial mouse position at screen center
    const startX = window.innerWidth / 2;
    const startY = window.innerHeight / 2;

    mouse.current.x = startX;
    mouse.current.y = startY;
    mouse.current.targetX = startX;
    mouse.current.targetY = startY;

    // Body segments array initialization
    const segments = Array.from({ length: SEGMENT_COUNT }, () => ({
      x: startX,
      y: startY,
      angle: 0,
    }));

    // Ember particles array
    const particles = [];

    // Global full-screen mouse & touch interaction handlers
    const handleMouseMove = (e) => {
      mouse.current.targetX = e.clientX;
      mouse.current.targetY = e.clientY;
      mouse.current.isMoving = true;
    };

    const handleTouchMove = (e) => {
      if (e.touches && e.touches[0]) {
        mouse.current.targetX = e.touches[0].clientX;
        mouse.current.targetY = e.touches[0].clientY;
        mouse.current.isMoving = true;
      }
    };

    window.addEventListener("mousemove", handleMouseMove);
    window.addEventListener("touchmove", handleTouchMove, { passive: true });

    let clock = 0;

    // Draw Wing Function
    const drawWing = (
      ctx,
      x,
      y,
      angle,
      side,
      scale,
      flapOffset,
      isPrimary = true
    ) => {
      ctx.save();
      ctx.translate(x, y);
      ctx.rotate(angle);
      ctx.scale(1, side);

      const span = (isPrimary ? 135 : 88) * scale;
      const flapAngle = Math.sin(flapOffset) * 0.35 + (isPrimary ? 0.2 : 0.1);

      ctx.rotate(-Math.PI / 2 + flapAngle);

      // Wing membrane gradient (#ED8C0C amber theme)
      const grad = ctx.createLinearGradient(0, 0, 0, span);
      grad.addColorStop(0, "rgba(237, 140, 12, 0.7)");
      grad.addColorStop(0.5, "rgba(247, 47, 25, 0.4)");
      grad.addColorStop(1, "rgba(237, 140, 12, 0.05)");

      ctx.fillStyle = grad;
      ctx.strokeStyle = "#ED8C0C";
      ctx.lineWidth = 1.8;
      ctx.shadowColor = "#ED8C0C";
      ctx.shadowBlur = 14;

      const ribCount = 6;
      const ribTips = [];

      ctx.beginPath();
      ctx.moveTo(0, 0);

      for (let r = 0; r < ribCount; r++) {
        const t = r / (ribCount - 1);
        const ribAngle = -0.5 + t * 1.6;
        const ribLen = span * (0.55 + 0.45 * Math.sin(t * Math.PI));

        const tipX = Math.sin(ribAngle) * ribLen;
        const tipY = Math.cos(ribAngle) * ribLen;
        ribTips.push({ x: tipX, y: tipY });

        if (r === 0) {
          ctx.lineTo(tipX, tipY);
        } else {
          const prevTip = ribTips[r - 1];
          const midX = (prevTip.x + tipX) * 0.5 * 0.75;
          const midY = (prevTip.y + tipY) * 0.5 * 0.75;
          ctx.quadraticCurveTo(midX, midY, tipX, tipY);
        }
      }

      ctx.lineTo(0, 0);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();

      // Glowing rib lines
      ctx.lineWidth = 1.2;
      ctx.strokeStyle = "rgba(255, 180, 50, 0.85)";
      for (let r = 0; r < ribCount; r++) {
        ctx.beginPath();
        ctx.moveTo(0, 0);
        ctx.lineTo(ribTips[r].x, ribTips[r].y);
        ctx.stroke();

        ctx.fillStyle = r % 2 === 0 ? "#F72F19" : "#ffffff";
        ctx.shadowColor = "#F72F19";
        ctx.shadowBlur = 8;
        ctx.beginPath();
        ctx.arc(ribTips[r].x, ribTips[r].y, 2.5, 0, Math.PI * 2);
        ctx.fill();
      }

      ctx.restore();
    };

    // Draw Head Function
    const drawHead = (ctx, head, angle) => {
      ctx.save();
      ctx.translate(head.x, head.y);
      ctx.rotate(angle);

      ctx.shadowColor = "#F72F19";
      ctx.shadowBlur = 18;

      ctx.fillStyle = "#1c0604";
      ctx.strokeStyle = "#F72F19";
      ctx.lineWidth = 2;

      ctx.beginPath();
      ctx.moveTo(22, 0);
      ctx.lineTo(8, -10);
      ctx.lineTo(-8, -14);
      ctx.lineTo(-18, -8);
      ctx.lineTo(-14, 0);
      ctx.lineTo(-18, 8);
      ctx.lineTo(-8, 14);
      ctx.lineTo(8, 10);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();

      // Horns (#F72F19)
      ctx.strokeStyle = "#F72F19";
      ctx.lineWidth = 2.5;

      ctx.beginPath();
      ctx.moveTo(-6, -11);
      ctx.quadraticCurveTo(-18, -22, -32, -20);
      ctx.stroke();

      ctx.beginPath();
      ctx.moveTo(-6, 11);
      ctx.quadraticCurveTo(-18, 22, -32, 20);
      ctx.stroke();

      // Inner amber horn accents (#ED8C0C)
      ctx.strokeStyle = "#ED8C0C";
      ctx.shadowColor = "#ED8C0C";
      ctx.lineWidth = 1.5;
      ctx.beginPath();
      ctx.moveTo(-8, -7);
      ctx.quadraticCurveTo(-16, -14, -26, -12);
      ctx.stroke();

      ctx.beginPath();
      ctx.moveTo(-8, 7);
      ctx.quadraticCurveTo(-16, 14, -26, 12);
      ctx.stroke();

      // Eyes (#F72F19)
      ctx.fillStyle = "#F72F19";
      ctx.shadowColor = "#F72F19";
      ctx.shadowBlur = 12;

      ctx.beginPath();
      ctx.arc(6, -6, 3, 0, Math.PI * 2);
      ctx.arc(6, 6, 3, 0, Math.PI * 2);
      ctx.fill();

      ctx.fillStyle = "#ffffff";
      ctx.beginPath();
      ctx.arc(7, -6, 1.2, 0, Math.PI * 2);
      ctx.arc(7, 6, 1.2, 0, Math.PI * 2);
      ctx.fill();

      // Nose tip
      ctx.fillStyle = "#F72F19";
      ctx.beginPath();
      ctx.arc(18, 0, 2, 0, Math.PI * 2);
      ctx.fill();

      ctx.restore();
    };

    // Main animation loop
    const render = () => {
      clock += 0.035;

      const width = window.innerWidth;
      const height = window.innerHeight;

      ctx.clearRect(0, 0, width, height);

      // Smooth mouse lerp
      mouse.current.x += (mouse.current.targetX - mouse.current.x) * 0.12;
      mouse.current.y += (mouse.current.targetY - mouse.current.y) * 0.12;

      const dx = mouse.current.targetX - mouse.current.x;
      const dy = mouse.current.targetY - mouse.current.y;
      const speed = Math.sqrt(dx * dx + dy * dy);

      // Head segment
      const head = segments[0];
      head.x = mouse.current.x;
      head.y = mouse.current.y;

      const targetAngle = Math.atan2(dy, dx);
      let angleDiff = targetAngle - head.angle;
      while (angleDiff < -Math.PI) angleDiff += Math.PI * 2;
      while (angleDiff > Math.PI) angleDiff -= Math.PI * 2;
      head.angle += angleDiff * 0.2;

      // Inverse Kinematics Body
      const waveAmplitude = Math.min(speed * 0.15 + 4, 18);

      for (let i = 1; i < segments.length; i++) {
        const prev = segments[i - 1];
        const cur = segments[i];

        const segDx = prev.x - cur.x;
        const segDy = prev.y - cur.y;
        let heading = Math.atan2(segDy, segDx);

        const wave = Math.sin(clock * 6 - i * 0.35) * waveAmplitude * (i / segments.length);
        const perpX = Math.cos(heading + Math.PI / 2) * wave * 0.15;
        const perpY = Math.sin(heading + Math.PI / 2) * wave * 0.15;

        const targetX = prev.x - Math.cos(heading) * SPACING + perpX;
        const targetY = prev.y - Math.sin(heading) * SPACING + perpY;

        cur.x += (targetX - cur.x) * 0.45;
        cur.y += (targetY - cur.y) * 0.45;

        const actualDx = prev.x - cur.x;
        const actualDy = prev.y - cur.y;
        cur.angle = Math.atan2(actualDx, actualDx);
      }

      // Tail & Wing Embers (#F72F19 & #ED8C0C)
      if (Math.random() < 0.65) {
        const tail = segments[segments.length - 1];
        particles.push({
          x: tail.x + (Math.random() - 0.5) * 6,
          y: tail.y + (Math.random() - 0.5) * 6,
          vx: (Math.random() - 0.5) * 1.5 - Math.cos(tail.angle) * 1.2,
          vy: (Math.random() - 0.5) * 1.5 - Math.sin(tail.angle) * 1.2,
          size: Math.random() * 3 + 1,
          color: Math.random() > 0.4 ? "#F72F19" : "#ED8C0C",
          life: 1,
          decay: Math.random() * 0.03 + 0.015,
        });
      }

      // Render Particles
      for (let p = particles.length - 1; p >= 0; p--) {
        const pt = particles[p];
        pt.x += pt.vx;
        pt.y += pt.vy;
        pt.life -= pt.decay;

        if (pt.life <= 0) {
          particles.splice(p, 1);
          continue;
        }

        ctx.save();
        ctx.globalAlpha = pt.life;
        ctx.fillStyle = pt.color;
        ctx.shadowColor = pt.color;
        ctx.shadowBlur = 8;
        ctx.beginPath();
        ctx.arc(pt.x, pt.y, pt.size * pt.life, 0, Math.PI * 2);
        ctx.fill();
        ctx.restore();
      }

      const flapSpeed = clock * 4 + speed * 0.02;

      // 1. REAR WINGS
      const rearSeg = segments[15];
      if (rearSeg) {
        drawWing(ctx, rearSeg.x, rearSeg.y, rearSeg.angle, 1, 0.7, flapSpeed + 0.5, false);
        drawWing(ctx, rearSeg.x, rearSeg.y, rearSeg.angle, -1, 0.7, flapSpeed + 0.5, false);
      }

      // 2. FRONT WINGS
      const frontSeg = segments[5];
      if (frontSeg) {
        drawWing(ctx, frontSeg.x, frontSeg.y, frontSeg.angle, 1, 1.0, flapSpeed, true);
        drawWing(ctx, frontSeg.x, frontSeg.y, frontSeg.angle, -1, 1.0, flapSpeed, true);
      }

      // 3. SPINE & SEGMENTS (#F72F19)
      for (let i = segments.length - 1; i >= 0; i--) {
        const seg = segments[i];
        const t = i / (segments.length - 1);
        const radius = (1 - t) * 10 + 1.8;

        ctx.save();
        ctx.translate(seg.x, seg.y);
        ctx.rotate(seg.angle);

        ctx.shadowColor = "#F72F19";
        ctx.shadowBlur = (1 - t) * 12 + 4;

        ctx.fillStyle = `rgba(247, 47, 25, ${0.9 - t * 0.4})`;
        ctx.beginPath();
        ctx.arc(0, 0, radius, 0, Math.PI * 2);
        ctx.fill();

        ctx.fillStyle = "#ffffff";
        ctx.shadowColor = "#ffffff";
        ctx.shadowBlur = 4;
        ctx.beginPath();
        ctx.arc(0, 0, Math.max(radius * 0.45, 0.8), 0, Math.PI * 2);
        ctx.fill();

        if (i % 2 === 0 && i < segments.length - 4) {
          ctx.strokeStyle = "rgba(247, 47, 25, 0.85)";
          ctx.lineWidth = 1.5;
          const ribSpan = radius * 2.2;
          ctx.beginPath();
          ctx.moveTo(0, -ribSpan);
          ctx.lineTo(0, ribSpan);
          ctx.stroke();

          ctx.fillStyle = "#ED8C0C";
          ctx.shadowColor = "#ED8C0C";
          ctx.shadowBlur = 6;
          ctx.beginPath();
          ctx.arc(0, -ribSpan, 1.2, 0, Math.PI * 2);
          ctx.arc(0, ribSpan, 1.2, 0, Math.PI * 2);
          ctx.fill();
        }

        ctx.restore();
      }

      // 4. HEAD
      drawHead(ctx, head, head.angle);

      animFrameId.current = requestAnimationFrame(render);
    };

    animFrameId.current = requestAnimationFrame(render);

    return () => {
      window.removeEventListener("resize", resize);
      window.removeEventListener("mousemove", handleMouseMove);
      window.removeEventListener("touchmove", handleTouchMove);
      if (animFrameId.current) cancelAnimationFrame(animFrameId.current);
    };
  }, []);

  return (
    <div className="dragon-page">
      {/* Full screen transparent canvas dragon movement */}
      <canvas ref={canvasRef} className="dragon-canvas-fullscreen" />

      {/* Floating HUD / Overlay Footer */}
      <div className="dragon-hud-footer">
        <h1 className="dragon-title">
          Cyber Dragon
        </h1>
      </div>
    </div>
  );
}
