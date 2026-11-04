"use client";

import { useEffect, useRef, useState } from "react";

type Particle = {
  x: number;
  y: number;
  vx: number;
  vy: number;
  alpha: number;
  color: string;
  size: number;
  decay: number;
};

type Rocket = {
  x: number;
  y: number;
  targetY: number;
  speed: number;
  color: string;
};

const FIREWORK_COLORS = [
  "#ffd166",
  "#ff7b54",
  "#ff4d6d",
  "#f9c74f",
  "#80ed99",
  "#8ecae6",
  "#cdb4db",
];

function Diya({ flipped = false }: { flipped?: boolean }) {
  return (
    <div className={`diwali-diya${flipped ? " diwali-diya--flipped" : ""}`}>
      <svg viewBox="0 0 120 100" role="presentation" aria-hidden="true">
        <defs>
          <linearGradient id="diya-clay" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor="#f4a340" />
            <stop offset="55%" stopColor="#b94d20" />
            <stop offset="100%" stopColor="#702719" />
          </linearGradient>
          <radialGradient id="diya-flame">
            <stop offset="0%" stopColor="#fffbd0" />
            <stop offset="45%" stopColor="#ffe36e" />
            <stop offset="100%" stopColor="#ff8c27" />
          </radialGradient>
        </defs>

        <ellipse cx="60" cy="82" rx="48" ry="8" fill="#ff9d2e" opacity=".2" />
        <path
          d="M60 5 C43 27 45 43 60 52 C75 43 77 27 60 5Z"
          fill="url(#diya-flame)"
          className="diwali-diya__flame"
        />
        <path
          d="M60 25 C52 37 55 45 60 49 C66 43 67 35 60 25Z"
          fill="#fffde6"
        />
        <path
          d="M12 58 Q60 42 108 58 Q101 83 60 86 Q19 83 12 58Z"
          fill="url(#diya-clay)"
          stroke="#f8c45d"
          strokeWidth="2.5"
        />
        <path
          d="M15 59 Q60 47 105 59"
          fill="none"
          stroke="#ffe09a"
          strokeWidth="4"
          strokeLinecap="round"
        />
        <path
          d="M30 69 Q60 79 90 69"
          fill="none"
          stroke="#f6a33b"
          strokeWidth="2"
          opacity=".8"
        />
        <circle cx="60" cy="65" r="3" fill="#ffdf75" />
      </svg>
    </div>
  );
}

function FloralToran() {
  const leaves = Array.from({ length: 31 }, (_, i) => {
    const x = 12 + i * 47;
    const curve = 1 - Math.pow((x - 720) / 720, 2);
    return { x, y: 12 + 55 * curve, angle: i % 2 === 0 ? -18 : 18 };
  });

  const flowers = Array.from({ length: 17 }, (_, i) => {
    const x = 8 + i * 89;
    const curve = 1 - Math.pow((x - 720) / 720, 2);
    return { x, y: 12 + 55 * curve };
  });

  const tassels = [180, 420, 720, 1020, 1260];

  return (
    <div className="diwali-toran" aria-hidden="true">
      <svg
        className="diwali-toran__art"
        viewBox="0 0 1440 100"
        preserveAspectRatio="none"
      >
        <defs>
          <linearGradient id="toran-gold" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor="#fff0ae" />
            <stop offset="45%" stopColor="#d99a32" />
            <stop offset="100%" stopColor="#87501b" />
          </linearGradient>
          <linearGradient id="toran-leaf" x1="0" y1="0" x2="1" y2="1">
            <stop offset="0%" stopColor="#7cae4d" />
            <stop offset="50%" stopColor="#34743c" />
            <stop offset="100%" stopColor="#16452c" />
          </linearGradient>
          <radialGradient id="toran-marigold">
            <stop offset="0%" stopColor="#fff0a2" />
            <stop offset="42%" stopColor="#ffbd35" />
            <stop offset="100%" stopColor="#d65a16" />
          </radialGradient>
          <g id="toran-leaf-pair">
            <path d="M0 0 C-11 -20 -28 -22 -35 -10 C-27 3 -12 7 0 0Z" fill="url(#toran-leaf)" />
            <path d="M0 0 C11 -20 28 -22 35 -10 C27 3 12 7 0 0Z" fill="url(#toran-leaf)" />
            <path d="M0 0 L-29 -12 M0 0 L29 -12" stroke="#a7c878" strokeWidth="1.1" opacity=".8" />
          </g>
          <g id="toran-flower">
            {Array.from({ length: 12 }, (_, i) => (
              <ellipse
                key={i}
                cx="0"
                cy="-9"
                rx="4.2"
                ry="8.5"
                fill="url(#toran-marigold)"
                transform={`rotate(${i * 30})`}
              />
            ))}
            <circle r="3.5" fill="#fff0a2" />
          </g>
        </defs>

        {/* Upper support cord */}
        <path d="M0 7 Q360 19 720 7 Q1080 19 1440 7" stroke="url(#toran-gold)" strokeWidth="3" fill="none" />
        <path d="M0 11 Q360 23 720 11 Q1080 23 1440 11" stroke="#fff0b0" strokeWidth="1" fill="none" opacity=".8" />

        {/* Main curved floral garland */}
        <path
          d="M0 16 Q180 39 360 52 Q540 66 720 70 Q900 66 1080 52 Q1260 39 1440 16"
          stroke="#75451d"
          strokeWidth="6"
          fill="none"
          opacity=".4"
        />
        <path
          d="M0 13 Q180 36 360 49 Q540 63 720 67 Q900 63 1080 49 Q1260 36 1440 13"
          stroke="url(#toran-gold)"
          strokeWidth="3"
          fill="none"
        />

        {/* Mango leaves */}
        {leaves.map((leaf, i) => (
          <g
            key={`leaf-${i}`}
            transform={`translate(${leaf.x} ${leaf.y}) rotate(${leaf.angle})`}
          >
            <use href="#toran-leaf-pair" />
          </g>
        ))}

        {/* Marigold flower bunches */}
        {flowers.map((flower, i) => (
          <g
            key={`flower-${i}`}
            transform={`translate(${flower.x} ${flower.y - 7})`}
            className="diwali-toran__flower"
          >
            <use href="#toran-flower" transform="scale(1.02)" />
            <use href="#toran-flower" transform="translate(-10 8) scale(.62)" />
            <use href="#toran-flower" transform="translate(10 8) scale(.62)" />
          </g>
        ))}

        {/* Hanging gold beads and flower tassels */}
        {tassels.map((x, i) => {
          const y = 12 + 55 * (1 - Math.pow((x - 720) / 720, 2));
          return (
            <g key={`tassel-${i}`} transform={`translate(${x} ${y + 5})`}>
              <path d="M0 0 V10" stroke="url(#toran-gold)" strokeWidth="2" />
              <circle cy="12" r="3" fill="#f8d77d" />
              <path d="M-4 17 Q0 22 4 17 L0 28Z" fill="#b83b20" stroke="#f3c35d" strokeWidth="1" />
            </g>
          );
        })}
      </svg>

      <div className="diwali-toran__lights">
        {Array.from({ length: 44 }, (_, i) => (
          <span
            key={i}
            className="diwali-toran__bulb"
            style={{
              left: `${(i / 43) * 100}%`,
              animationDelay: `${(i % 9) * 0.17}s`,
            }}
          />
        ))}
      </div>
    </div>
  );
}

export default function DiwaliOverlay() {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const [showGreeting, setShowGreeting] = useState(false);

  // Show greeting once on each page load.
  useEffect(() => {
    const showTimer = window.setTimeout(() => setShowGreeting(true), 5000);
    const hideTimer = window.setTimeout(() => setShowGreeting(false), 60000);

    return () => {
      window.clearTimeout(showTimer);
      window.clearTimeout(hideTimer);
    };
  }, []);

  // Fireworks stay within the left and right edges of the screen.
  useEffect(() => {
    const canvas = canvasRef.current;
    const ctx = canvas?.getContext("2d");
    if (!canvas || !ctx) return;

    let frame = 0;
    let lastLaunch = 0;
    let disposed = false;

    const rockets: Rocket[] = [];
    const particles: Particle[] = [];

    const resize = () => {
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      canvas.width = Math.floor(window.innerWidth * dpr);
      canvas.height = Math.floor(window.innerHeight * dpr);
      canvas.style.width = `${window.innerWidth}px`;
      canvas.style.height = `${window.innerHeight}px`;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    };

    const launch = () => {
      const w = window.innerWidth;
      const h = window.innerHeight;
      const sideWidth = Math.min(75, w * 0.075);
      const left = Math.random() < 0.5;
      const x = left
        ? 12 + Math.random() * sideWidth
        : w - sideWidth + Math.random() * (sideWidth - 12);

      rockets.push({
        x,
        y: h + 8,
        targetY: h * (0.17 + Math.random() * 0.4),
        speed: 4.8 + Math.random() * 2.6,
        color: FIREWORK_COLORS[Math.floor(Math.random() * FIREWORK_COLORS.length)],
      });
    };

    const burst = (rocket: Rocket) => {
      const count = 42 + Math.floor(Math.random() * 25);
      for (let i = 0; i < count; i++) {
        const angle = (Math.PI * 2 * i) / count;
        const speed = 0.9 + Math.random() * 3.2;
        particles.push({
          x: rocket.x,
          y: rocket.y,
          vx: Math.cos(angle) * speed,
          vy: Math.sin(angle) * speed,
          alpha: 1,
          color: rocket.color,
          size: 1.2 + Math.random() * 2,
          decay: 0.009 + Math.random() * 0.009,
        });
      }
    };

    const animate = (time: number) => {
      if (disposed) return;
      const w = window.innerWidth;
      const h = window.innerHeight;
      ctx.clearRect(0, 0, w, h);

      if (time - lastLaunch > 1050) {
        launch();
        lastLaunch = time;
      }

      for (let i = rockets.length - 1; i >= 0; i--) {
        const rocket = rockets[i];
        rocket.y -= rocket.speed;

        ctx.beginPath();
        ctx.arc(rocket.x, rocket.y, 2, 0, Math.PI * 2);
        ctx.fillStyle = rocket.color;
        ctx.shadowBlur = 12;
        ctx.shadowColor = rocket.color;
        ctx.fill();
        ctx.shadowBlur = 0;

        if (rocket.y <= rocket.targetY) {
          burst(rocket);
          rockets.splice(i, 1);
        }
      }

      for (let i = particles.length - 1; i >= 0; i--) {
        const p = particles[i];
        p.x += p.vx;
        p.y += p.vy;
        p.vy += 0.025;
        p.vx *= 0.992;
        p.vy *= 0.992;
        p.alpha -= p.decay;

        if (p.alpha <= 0) {
          particles.splice(i, 1);
          continue;
        }

        ctx.globalAlpha = p.alpha;
        ctx.beginPath();
        ctx.arc(p.x, p.y, p.size, 0, Math.PI * 2);
        ctx.fillStyle = p.color;
        ctx.shadowBlur = 8;
        ctx.shadowColor = p.color;
        ctx.fill();
        ctx.shadowBlur = 0;
      }

      ctx.globalAlpha = 1;
      frame = window.requestAnimationFrame(animate);
    };

    resize();
    window.addEventListener("resize", resize);
    frame = window.requestAnimationFrame(animate);

    return () => {
      disposed = true;
      window.cancelAnimationFrame(frame);
      window.removeEventListener("resize", resize);
    };
  }, []);

  return (
    <>
      <canvas
        ref={canvasRef}
        className="diwali-fireworks"
        aria-hidden="true"
      />

      <FloralToran />

      <div className="diwali-corner-diyas" aria-hidden="true">
        <Diya />
        <Diya flipped />
      </div>

      {showGreeting && (
        <div
          className="diwali-modal-backdrop"
          onClick={() => setShowGreeting(false)}
          role="presentation"
        >
          <section
            className="diwali-greeting"
            role="dialog"
            aria-modal="true"
            aria-labelledby="diwali-greeting-title"
            onClick={(event) => event.stopPropagation()}
          >
            <button
              type="button"
              className="diwali-greeting__close"
              aria-label="Close greeting"
              onClick={() => setShowGreeting(false)}
            >
              ×
            </button>

            <div className="diwali-greeting__ornament" aria-hidden="true">
              <span>✦</span>
              <span>❋</span>
              <span>✦</span>
            </div>

            <div className="diwali-greeting__brand">TEJ INSTITUTE</div>

            <div className="diwali-greeting__eyebrow">
              LIGHT • LEARNING • PROSPERITY
            </div>

            <h2 id="diwali-greeting-title">
              Deepawali ki
              <br />
              <span>Hardik Shubhkamnayein!</span>
            </h2>

            <div className="diwali-greeting__divider">
              <span />
              ✧
              <span />
            </div>

            <p>
              TEJ Institute ki taraf se aap sabhi vidyarthiyon aur
              unke parivaar ko khushiyon, safalta aur samriddhi se
              bhari Deepawali ki dher saari shubhkamnayein.
            </p>

            <div className="diwali-greeting__footer">
              <span>शुभ दीपावली</span>
            </div>
          </section>
        </div>
      )}
    </>
  );
}
