"use client";

import React, { useEffect, useRef, useState } from "react";

interface Snowflake {
  id: number;
  left: string;
  animationDuration: string;
  animationDelay: string;
  opacity: number;
  size: string;
}

// Jingle Bells chorus (Hz, beats)
const JINGLE_BELLS_NOTES: Array<[number, number]> = [
  [329.63, 1], [329.63, 1], [329.63, 2],
  [329.63, 1], [329.63, 1], [329.63, 2],
  [329.63, 1], [392.0, 1], [261.63, 1.5], [293.66, 0.5], [329.63, 4],
  [349.23, 1], [349.23, 1], [349.23, 1.5], [349.23, 0.5],
  [349.23, 1], [329.63, 1], [329.63, 1], [329.63, 0.5], [329.63, 0.5],
  [329.63, 1], [293.66, 1], [293.66, 1], [329.63, 1], [293.66, 2], [392.0, 2],
];

export default function ChristmasOverlay() {
  const [isVisible, setIsVisible] = useState(true);
  const [isPaused, setIsPaused] = useState(false);
  const [isPlayingMusic, setIsPlayingMusic] = useState(false);
  const [snowflakes, setSnowflakes] = useState<Snowflake[]>([]);

  const audioCtxRef = useRef<AudioContext | null>(null);
  const loopTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const isPlayingRef = useRef(false);
  const userMutedRef = useRef(false);

  const scheduleJingleBells = () => {
    if (!isPlayingRef.current) return;

    const AudioCtx =
      window.AudioContext ||
      (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;

    if (!audioCtxRef.current) {
      audioCtxRef.current = new AudioCtx();
    }

    const ctx = audioCtxRef.current;
    if (ctx.state === "suspended") {
      ctx.resume();
    }

    const beatSec = 0.34;
    let time = ctx.currentTime + 0.05;

    JINGLE_BELLS_NOTES.forEach(([freq, beats]) => {
      const dur = beats * beatSec;

      const osc = ctx.createOscillator();
      const bellHarmonic = ctx.createOscillator();
      const gain = ctx.createGain();
      const harmonicGain = ctx.createGain();

      osc.type = "sine";
      osc.frequency.setValueAtTime(freq, time);

      bellHarmonic.type = "triangle";
      bellHarmonic.frequency.setValueAtTime(freq * 2, time);

      gain.gain.setValueAtTime(0.0001, time);
      gain.gain.exponentialRampToValueAtTime(0.07, time + 0.02);
      gain.gain.exponentialRampToValueAtTime(0.0001, time + dur * 0.92);

      harmonicGain.gain.setValueAtTime(0.3, time);

      osc.connect(gain);
      bellHarmonic.connect(harmonicGain);
      harmonicGain.connect(gain);
      gain.connect(ctx.destination);

      osc.start(time);
      bellHarmonic.start(time);
      osc.stop(time + dur);
      bellHarmonic.stop(time + dur);

      time += durationOr(dur);
    });

    const loopMs =
      JINGLE_BELLS_NOTES.reduce((sum, [, b]) => sum + b, 0) * beatSec * 1000 + 700;

    loopTimerRef.current = setTimeout(() => {
      if (isPlayingRef.current) {
        scheduleJingleBells();
      }
    }, loopMs);
  };

  const durationOr = (d: number) => d;

  const startMusic = () => {
    if (isPlayingRef.current || userMutedRef.current) return;
    isPlayingRef.current = true;
    setIsPlayingMusic(true);
    scheduleJingleBells();
  };

  const stopMusic = () => {
    isPlayingRef.current = false;
    setIsPlayingMusic(false);
    if (loopTimerRef.current) {
      clearTimeout(loopTimerRef.current);
      loopTimerRef.current = null;
    }
    if (audioCtxRef.current) {
      audioCtxRef.current.close().catch(() => {});
      audioCtxRef.current = null;
    }
  };

  useEffect(() => {
    const flakes: Snowflake[] = Array.from({ length: 28 }).map((_, i) => ({
      id: i,
      left: `${Math.random() * 100}%`,
      animationDuration: `${7 + Math.random() * 7}s`,
      animationDelay: `${Math.random() * 4}s`,
      opacity: 0.5 + Math.random() * 0.45,
      size: `${5 + Math.random() * 5}px`,
    }));
    setSnowflakes(flakes);

    const handleFirstInteraction = () => {
      if (!userMutedRef.current && !isPlayingRef.current) {
        startMusic();
      }
      window.removeEventListener("pointerdown", handleFirstInteraction);
      window.removeEventListener("keydown", handleFirstInteraction);
    };

    window.addEventListener("pointerdown", handleFirstInteraction);
    window.addEventListener("keydown", handleFirstInteraction);

    return () => {
      window.removeEventListener("pointerdown", handleFirstInteraction);
      window.removeEventListener("keydown", handleFirstInteraction);
      stopMusic();
    };
  }, []);

  const toggleMusic = (e: React.MouseEvent) => {
    e.stopPropagation();
    if (isPlayingMusic) {
      userMutedRef.current = true;
      stopMusic();
    } else {
      userMutedRef.current = false;
      startMusic();
    }
  };

  const handleDismiss = (e: React.MouseEvent) => {
    e.stopPropagation();
    userMutedRef.current = true;
    stopMusic();
    setIsVisible(false);
  };

  if (!isVisible) return null;

  return (
    <>
      <style jsx global>{`
        @keyframes tejSnowfall {
          0% {
            transform: translateY(-10vh) translateX(0px);
          }
          50% {
            transform: translateY(50vh) translateX(14px);
          }
          100% {
            transform: translateY(105vh) translateX(-10px);
          }
        }

        @keyframes tejTwinkle {
          0%, 100% {
            opacity: 1;
            transform: scale(1);
          }
          50% {
            opacity: 0.4;
            transform: scale(0.85);
          }
        }

        @keyframes tejSleighFly {
          0% {
            transform: translateX(-280px) translateY(0px);
          }
          25% {
            transform: translateX(25vw) translateY(-10px);
          }
          50% {
            transform: translateX(52vw) translateY(4px);
          }
          75% {
            transform: translateX(78vw) translateY(-8px);
          }
          100% {
            transform: translateX(calc(100vw + 280px)) translateY(0px);
          }
        }

        @keyframes tejGiftDrop {
          0% {
            opacity: 0;
            transform: translateY(48px) rotate(-8deg) scale(0.75);
          }
          12% {
            opacity: 1;
            transform: translateY(75px) rotate(6deg) scale(1);
          }
          50% {
            opacity: 1;
            transform: translateY(46vh) rotate(-6deg) scale(1);
          }
          88% {
            opacity: 0.95;
            transform: translateY(84vh) rotate(5deg) scale(1);
          }
          100% {
            opacity: 0;
            transform: translateY(96vh) rotate(0deg) scale(0.85);
          }
        }

        @keyframes tejCornerWave {
          0%, 100% {
            transform: rotate(-3deg) translateY(0px);
          }
          50% {
            transform: rotate(3deg) translateY(-4px);
          }
        }

        .tej-snowflake {
          position: fixed;
          top: -10px;
          background: #ffffff;
          border: 1px solid rgba(21, 128, 61, 0.25);
          border-radius: 50%;
          pointer-events: none;
          animation-name: tejSnowfall;
          animation-timing-function: linear;
          animation-iteration-count: infinite;
          box-shadow: 0 2px 6px rgba(15, 81, 50, 0.18);
        }

        .tej-bulb {
          animation: tejTwinkle 1.8s infinite ease-in-out;
        }

        .tej-sleigh-track {
          position: fixed;
          top: 58px;
          left: 0;
          z-index: 41;
          pointer-events: none;
          animation: tejSleighFly 19s linear infinite;
        }

        .tej-gift-drop {
          position: fixed;
          top: 0;
          z-index: 40;
          pointer-events: none;
          animation: tejGiftDrop 9.5s ease-in-out infinite;
        }

        .tej-corner-character {
          animation: tejCornerWave 3.4s ease-in-out infinite;
          transform-origin: bottom center;
        }
      `}</style>

      {/* Non-blocking Festive Visual Layer */}
      <div
        aria-hidden="true"
        className="fixed inset-0 pointer-events-none z-40 overflow-hidden"
      >
        {/* 1. Top Red, Green & White Fairy Lights */}
        <div className="w-full flex justify-around items-start px-2 pt-0.5">
          {Array.from({ length: 18 }).map((_, idx) => {
            const colors = [
              "bg-[#c81e1e] shadow-[0_0_8px_#dc2626]",
              "bg-[#15803d] shadow-[0_0_8px_#16a34a]",
              "bg-white border border-red-300 shadow-[0_0_8px_#ffffff]",
            ];
            return (
              <div key={idx} className="flex flex-col items-center">
                <div className="w-0.5 h-2 bg-[#0f5132]/50" />
                <div
                  className={`tej-bulb w-2.5 h-3.5 rounded-full ${
                    colors[idx % colors.length]
                  }`}
                  style={{ animationDelay: `${(idx % 3) * 0.45}s` }}
                />
              </div>
            );
          })}
        </div>

        {/* 2. Flying Santa & Reindeer Sleigh Across the Sky */}
        {!isPaused && (
          <div className="tej-sleigh-track">
            <svg
              width="230"
              height="68"
              viewBox="0 0 230 68"
              fill="none"
              xmlns="http://www.w3.org/2000/svg"
              className="drop-shadow-[0_6px_10px_rgba(15,81,50,0.22)]"
            >
              {/* Reins */}
              <path
                d="M92 38 C122 34, 152 30, 182 32"
                stroke="#15803d"
                strokeWidth="1.8"
                strokeDasharray="3 2"
              />
              {/* Sleigh Runners */}
              <path
                d="M14 56 H86 C94 56, 98 50, 94 45"
                stroke="#ffffff"
                strokeWidth="3.5"
                strokeLinecap="round"
              />
              <path
                d="M14 56 H86 C94 56, 98 50, 94 45"
                stroke="#15803d"
                strokeWidth="1.5"
                strokeLinecap="round"
              />
              {/* Sleigh Body (Christmas Red + White Trim) */}
              <path
                d="M18 32 H76 L88 48 H24 Z"
                fill="#c81e1e"
                stroke="#ffffff"
                strokeWidth="2"
              />
              {/* Gift Bag in Sleigh */}
              <circle cx="34" cy="27" r="10" fill="#15803d" stroke="#ffffff" strokeWidth="1.5" />
              <rect x="27" y="18" width="7" height="7" rx="1" fill="#c81e1e" stroke="#ffffff" strokeWidth="1" />
              {/* Santa in Sleigh */}
              <circle cx="58" cy="24" r="8" fill="#ffe4d6" />
              {/* Santa Beard */}
              <path d="M51 25 C51 33, 65 33, 65 25 Z" fill="#ffffff" />
              {/* Santa Hat */}
              <path d="M50 20 L58 9 L66 20 Z" fill="#c81e1e" />
              <rect x="49" y="18" width="18" height="3.5" rx="2" fill="#ffffff" />
              <circle cx="58" cy="9" r="2.5" fill="#ffffff" />
              {/* Santa Body */}
              <rect x="48" y="30" width="20" height="12" rx="4" fill="#c81e1e" />

              {/* Lead Reindeer */}
              <g transform="translate(155, 16)">
                {/* Antlers */}
                <path
                  d="M36 12 L34 3 M34 7 L30 5 M40 12 L43 3 M42 7 L46 5"
                  stroke="#0f5132"
                  strokeWidth="2"
                  strokeLinecap="round"
                />
                {/* Body & Neck */}
                <ellipse cx="22" cy="24" rx="15" ry="8" fill="#15803d" stroke="#ffffff" strokeWidth="1.5" />
                <circle cx="38" cy="15" r="6.5" fill="#15803d" stroke="#ffffff" strokeWidth="1.5" />
                {/* Red Glowing Rudolph Nose */}
                <circle cx="45" cy="15" r="3" fill="#c81e1e" />
                {/* Festive Scarf */}
                <rect x="30" y="19" width="10" height="3.5" rx="1.5" fill="#c81e1e" />
                {/* Legs */}
                <path
                  d="M12 30 L7 40 M18 31 L16 41 M28 31 L32 40 M33 29 L39 38"
                  stroke="#0f5132"
                  strokeWidth="2.5"
                  strokeLinecap="round"
                />
              </g>
            </svg>
          </div>
        )}

        {/* 3. Parachute Gift Boxes Dropping from the Sky */}
        {!isPaused &&
          [
            { left: "22%", delay: "1.5s", box: "#c81e1e", ribbon: "#ffffff" },
            { left: "54%", delay: "5.2s", box: "#15803d", ribbon: "#ffffff" },
            { left: "80%", delay: "8.4s", box: "#ffffff", ribbon: "#c81e1e" },
          ].map((gift, idx) => (
            <div
              key={idx}
              className="tej-gift-drop"
              style={{ left: gift.left, animationDelay: gift.delay }}
            >
              <svg width="42" height="58" viewBox="0 0 42 58" fill="none">
                {/* Parachute Canopy */}
                <path
                  d="M5 18 C5 6, 37 6, 37 18 Z"
                  fill={idx % 2 === 0 ? "#c81e1e" : "#15803d"}
                  stroke="#ffffff"
                  strokeWidth="1.5"
                />
                {/* Parachute Cords */}
                <line x1="8" y1="18" x2="15" y2="33" stroke="#0f5132" strokeWidth="1.2" />
                <line x1="34" y1="18" x2="27" y2="33" stroke="#0f5132" strokeWidth="1.2" />
                {/* Gift Box */}
                <rect
                  x="11"
                  y="33"
                  width="20"
                  height="18"
                  rx="2.5"
                  fill={gift.box}
                  stroke="#0f5132"
                  strokeWidth="1.2"
                />
                {/* Ribbons */}
                <rect x="19.5" y="33" width="3" height="18" fill={gift.ribbon} />
                <rect x="11" y="40.5" width="20" height="3" fill={gift.ribbon} />
                {/* Bow */}
                <circle cx="19" cy="31.5" r="2.2" fill={gift.ribbon} />
                <circle cx="23" cy="31.5" r="2.2" fill={gift.ribbon} />
              </svg>
            </div>
          ))}

        {/* 4. Snowfall */}
        {!isPaused &&
          snowflakes.map((flake) => (
            <span
              key={flake.id}
              className="tej-snowflake"
              style={{
                left: flake.left,
                width: flake.size,
                height: flake.size,
                opacity: flake.opacity,
                animationDuration: flake.animationDuration,
                animationDelay: flake.animationDelay,
              }}
            />
          ))}

        {/* 5. Bottom-Left Corner Santa Claus (Anchored cleanly above greeting bar) */}
        <div className="fixed bottom-16 left-3 sm:left-5 z-40 tej-corner-character">
          <svg
            width="86"
            height="98"
            viewBox="0 0 86 98"
            fill="none"
            className="drop-shadow-[0_6px_12px_rgba(15,81,50,0.2)]"
          >
            {/* Santa Coat */}
            <path
              d="M18 92 C18 66, 68 66, 68 92 Z"
              fill="#c81e1e"
              stroke="#ffffff"
              strokeWidth="2"
            />
            {/* White Coat Trim & Belt */}
            <rect x="40" y="68" width="6" height="24" fill="#ffffff" />
            <rect x="20" y="80" width="46" height="5" fill="#0f5132" />
            <rect x="38" y="79" width="10" height="7" rx="1.5" stroke="#ffffff" strokeWidth="1.5" fill="#c81e1e" />
            {/* Waving Arm */}
            <path
              d="M62 74 C74 66, 78 55, 74 48"
              stroke="#c81e1e"
              strokeWidth="8"
              strokeLinecap="round"
            />
            <circle cx="74" cy="47" r="4.5" fill="#ffffff" stroke="#15803d" strokeWidth="1.5" />
            {/* Face */}
            <circle cx="43" cy="46" r="15" fill="#ffe4d6" />
            {/* Eyes & Rosy Cheeks */}
            <circle cx="38" cy="43" r="1.8" fill="#14261c" />
            <circle cx="48" cy="43" r="1.8" fill="#14261c" />
            <circle cx="35" cy="47" r="2.5" fill="#f87171" opacity="0.65" />
            <circle cx="51" cy="47" r="2.5" fill="#f87171" opacity="0.65" />
            {/* Fluffy White Beard */}
            <path
              d="M27 47 C26 65, 60 65, 59 47 C53 51, 33 51, 27 47 Z"
              fill="#ffffff"
              stroke="#e5e7eb"
              strokeWidth="1"
            />
            {/* Mustache */}
            <path
              d="M34 49 Q43 45 52 49"
              stroke="#e5e7eb"
              strokeWidth="3"
              strokeLinecap="round"
            />
            {/* Santa Hat */}
            <path d="M27 36 L44 12 L59 36 Z" fill="#c81e1e" />
            <path d="M44 12 C54 14, 62 22, 65 29" stroke="#c81e1e" strokeWidth="6" strokeLinecap="round" />
            <rect x="25" y="33" width="36" height="7" rx="3.5" fill="#ffffff" stroke="#e5e7eb" strokeWidth="1" />
            <circle cx="66" cy="30" r="4.5" fill="#ffffff" stroke="#e5e7eb" strokeWidth="1" />
          </svg>
        </div>

        {/* 6. Bottom-Right Corner Snowman (Sits neatly to the left of floating WhatsApp/Contact button) */}
        <div
          className="fixed bottom-4 right-20 sm:right-24 z-40 tej-corner-character"
          style={{ animationDelay: "1.2s" }}
        >
          <svg
            width="84"
            height="102"
            viewBox="0 0 84 102"
            fill="none"
            className="drop-shadow-[0_6px_12px_rgba(15,81,50,0.2)]"
          >
            {/* Twig Arms */}
            <path d="M22 62 L6 50 M10 53 L6 46" stroke="#0f5132" strokeWidth="2.5" strokeLinecap="round" />
            <path d="M62 62 L78 50 M74 53 L78 46" stroke="#0f5132" strokeWidth="2.5" strokeLinecap="round" />
            {/* Bottom Snowball */}
            <circle cx="42" cy="78" r="20" fill="#ffffff" stroke="#15803d" strokeWidth="1.8" />
            {/* Middle Snowball */}
            <circle cx="42" cy="52" r="15" fill="#ffffff" stroke="#15803d" strokeWidth="1.8" />
            {/* Buttons */}
            <circle cx="42" cy="49" r="2" fill="#c81e1e" />
            <circle cx="42" cy="56" r="2" fill="#15803d" />
            <circle cx="42" cy="73" r="2.2" fill="#c81e1e" />
            {/* Red & Green Striped Scarf */}
            <rect x="29" y="38" width="26" height="5.5" rx="2.5" fill="#c81e1e" />
            <path d="M47 42 L51 56 L45 57 L42 43 Z" fill="#15803d" />
            {/* Head Snowball */}
            <circle cx="42" cy="28" r="11.5" fill="#ffffff" stroke="#15803d" strokeWidth="1.8" />
            {/* Eyes & Smile */}
            <circle cx="38" cy="25" r="1.6" fill="#14261c" />
            <circle cx="46" cy="25" r="1.6" fill="#14261c" />
            <path d="M38 32 Q42 35 46 32" stroke="#14261c" strokeWidth="1.5" strokeLinecap="round" />
            {/* Carrot Nose */}
            <polygon points="42,27 51,29 42,30.5" fill="#c81e1e" />
            {/* Festive Green Top Hat with Red Band */}
            <rect x="27" y="16" width="30" height="3.5" rx="1.5" fill="#0f5132" />
            <rect x="32" y="4" width="20" height="13" rx="2" fill="#15803d" />
            <rect x="32" y="13" width="20" height="3" fill="#c81e1e" />
          </svg>
        </div>
      </div>

      {/* Interactive Red, Green & White Control Pill (Bottom-Left under Santa) */}
      <div className="fixed bottom-4 left-4 z-50 flex items-center gap-2.5 rounded-full bg-white/95 backdrop-blur-md border-2 border-[#c81e1e] px-3.5 py-2 text-xs text-[#14261c] shadow-xl">
        <span className="text-base leading-none" role="img" aria-label="Christmas Tree">
          🎄
        </span>
        <div className="flex flex-col">
          <span className="font-extrabold text-[#c81e1e] tracking-wide">
            Merry Christmas!
          </span>
          <span className="text-[11px] font-semibold text-[#15803d]">
            {isPlayingMusic ? "♪ Jingle Bells playing" : "Tap bell for Jingle Bells"}
          </span>
        </div>

        <div className="flex items-center gap-1 ml-1 pl-2 border-l border-red-200">
          <button
            type="button"
            onClick={toggleMusic}
            title={isPlayingMusic ? "Mute Jingle Bells" : "Play Jingle Bells"}
            aria-label={isPlayingMusic ? "Mute Jingle Bells" : "Play Jingle Bells"}
            className={`p-1.5 rounded-full transition ${
              isPlayingMusic
                ? "bg-[#15803d] text-white"
                : "bg-red-50 text-[#c81e1e] hover:bg-red-100"
            }`}
          >
            {isPlayingMusic ? "🔔" : "🔕"}
          </button>

          <button
            type="button"
            onClick={() => setIsPaused((prev) => !prev)}
            title={isPaused ? "Resume animations" : "Pause animations"}
            aria-label={isPaused ? "Resume animations" : "Pause animations"}
            className="p-1.5 rounded-full hover:bg-green-50 text-[#15803d] transition"
          >
            {isPaused ? "❄️" : "⏸️"}
          </button>

          <button
            type="button"
            onClick={handleDismiss}
            title="Close festive overlay"
            aria-label="Close festive overlay"
            className="p-1.5 rounded-full hover:bg-red-100 text-[#c81e1e] transition font-bold"
          >
            ✕
          </button>
        </div>
      </div>
    </>
  );
}
