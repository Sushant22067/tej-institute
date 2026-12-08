"use client";

import { useEffect, useState } from "react";

type Condition = "clear" | "partly-cloudy" | "cloudy" | "mist" | "rain" | "storm";

type LiveWeather = {
  tempC: number | null;
  cloudCover: number;
  isDay: boolean;
  condition: Condition;
  label: string;
};

type SkyPalette = {
  phase: string;
  gradient: string;
  isNight: boolean;
  orbLeftPct: number;
  orbTopPct: number;
  timeText: string;
};

function computePalette(now: Date): SkyPalette {
  const hour = now.getHours() + now.getMinutes() / 60;
  const timeText = now.toLocaleTimeString("en-IN", {
    hour: "2-digit",
    minute: "2-digit",
  });

  if (hour >= 5 && hour < 7.5) {
    const t = (hour - 5) / 2.5;
    return {
      phase: "Dawn",
      gradient: "from-[#0b1b36] via-[#2b5685] to-[#cf9578]",
      isNight: false,
      orbLeftPct: 16 + t * 18,
      orbTopPct: 72 - t * 22,
      timeText,
    };
  }

  if (hour >= 7.5 && hour < 12) {
    const t = (hour - 7.5) / 4.5;
    return {
      phase: "Morning",
      gradient: "from-[#0c315e] via-[#1b6fb0] to-[#7fc0e6]",
      isNight: false,
      orbLeftPct: 34 + t * 20,
      orbTopPct: 50 - t * 22,
      timeText,
    };
  }

  if (hour >= 12 && hour < 16.5) {
    const t = (hour - 12) / 4.5;
    return {
      phase: "Afternoon",
      gradient: "from-[#0d5491] via-[#2c82bf] to-[#90c9ea]",
      isNight: false,
      orbLeftPct: 54 + t * 20,
      orbTopPct: 28 + t * 16,
      timeText,
    };
  }

  if (hour >= 16.5 && hour < 19) {
    const t = (hour - 16.5) / 2.5;
    return {
      phase: "Golden Hour",
      gradient: "from-[#102850] via-[#465b8a] to-[#c98868]",
      isNight: false,
      orbLeftPct: 74 + t * 14,
      orbTopPct: 44 + t * 24,
      timeText,
    };
  }

  if (hour >= 19 && hour < 20.5) {
    return {
      phase: "Dusk",
      gradient: "from-[#0b1b36] via-[#1b3563] to-[#474d7a]",
      isNight: true,
      orbLeftPct: 78,
      orbTopPct: 34,
      timeText,
    };
  }

  return {
    phase: "Night",
    gradient: "from-[#071124] via-[#0b1b36] to-[#17345e]",
    isNight: true,
    orbLeftPct: 76,
    orbTopPct: 30,
    timeText,
  };
}

const DEFAULT_PALETTE: SkyPalette = {
  phase: "Sky",
  gradient: "from-[#0b1b36] via-[#075b9f] to-[#5ba9db]",
  isNight: false,
  orbLeftPct: 68,
  orbTopPct: 34,
  timeText: "",
};

const DEFAULT_WEATHER: LiveWeather = {
  tempC: null,
  cloudCover: 45,
  isDay: true,
  condition: "partly-cloudy",
  label: "Soft clouds",
};

const RAIN_DROPS = [12, 22, 34, 46, 58, 70, 82, 91];

export default function SkyWeatherBanner() {
  const [palette, setPalette] = useState<SkyPalette>(DEFAULT_PALETTE);
  const [weather, setWeather] = useState<LiveWeather>(DEFAULT_WEATHER);

  useEffect(() => {
    function syncTime() {
      setPalette(computePalette(new Date()));
    }

    syncTime();
    const clock = window.setInterval(syncTime, 60_000);
    return () => window.clearInterval(clock);
  }, []);

  useEffect(() => {
    let active = true;

    async function loadWeather() {
      try {
        const response = await fetch("/api/weather");
        if (!response.ok) return;
        const data = await response.json();
        if (!active) return;

        setWeather({
          tempC: typeof data.tempC === "number" ? data.tempC : null,
          cloudCover:
            typeof data.cloudCover === "number" ? data.cloudCover : 45,
          isDay: Boolean(data.isDay),
          condition: data.condition ?? "partly-cloudy",
          label: data.label || "Soft clouds",
        });
      } catch {
        // Keep calm fallback sky if offline.
      }
    }

    loadWeather();
    const refresh = window.setInterval(loadWeather, 15 * 60_000);
    return () => {
      active = false;
      window.clearInterval(refresh);
    };
  }, []);

  const cloudOpacity = Math.min(0.46, Math.max(0.16, weather.cloudCover / 210));
  const showRain =
    weather.condition === "rain" || weather.condition === "storm";

  return (
    <div
      className={`relative z-0 h-32 w-full overflow-hidden border-b border-slate-200/70 bg-gradient-to-r transition-colors duration-1000 sm:h-40 ${palette.gradient}`}
    >
      {/* Soft celestial glow */}
      <div
        aria-hidden="true"
        style={{
          left: `${palette.orbLeftPct}%`,
          top: `${palette.orbTopPct}%`,
        }}
        className="pointer-events-none absolute -translate-x-1/2 -translate-y-1/2 transition-all duration-1000"
      >
        <div
          className={`h-28 w-28 rounded-full blur-2xl ${
            palette.isNight ? "bg-sky-200/20" : "bg-amber-100/35"
          }`}
        />
        <div
          className={`absolute left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2 rounded-full ${
            palette.isNight
              ? "h-8 w-8 bg-slate-100/90 blur-[0.5px]"
              : "h-10 w-10 bg-amber-50/90 blur-[1px]"
          }`}
        />
      </div>

      {/* Night stars */}
      {palette.isNight && (
        <div aria-hidden="true" className="pointer-events-none absolute inset-0">
          <span className="absolute left-[18%] top-[24%] h-1 w-1 rounded-full bg-white/75" />
          <span className="absolute left-[31%] top-[46%] h-1 w-1 rounded-full bg-sky-100/65" />
          <span className="absolute left-[49%] top-[20%] h-1 w-1 rounded-full bg-white/70" />
          <span className="absolute left-[64%] top-[42%] h-1 w-1 rounded-full bg-white/55" />
          <span className="absolute left-[87%] top-[26%] h-1 w-1 rounded-full bg-white/75" />
        </div>
      )}

      {/* Back blurred cloud veil */}
      <div
        aria-hidden="true"
        style={{ opacity: cloudOpacity }}
        className="sky-drift-slow pointer-events-none absolute inset-y-0 -left-1/4 flex w-[160%] items-center gap-24"
      >
        <div className="h-20 w-72 rounded-full bg-white blur-2xl" />
        <div className="mt-8 h-24 w-96 rounded-full bg-sky-50 blur-3xl" />
        <div className="h-20 w-80 rounded-full bg-white blur-2xl" />
        <div className="mt-6 h-24 w-88 rounded-full bg-sky-50 blur-3xl" />
      </div>

      {/* Front blurred cloud bank */}
      <div
        aria-hidden="true"
        style={{ opacity: cloudOpacity * 0.85 }}
        className="sky-drift-fast pointer-events-none absolute inset-y-0 -left-1/3 flex w-[170%] items-end gap-28 pb-1"
      >
        <div className="h-16 w-64 rounded-full bg-white blur-xl" />
        <div className="h-20 w-84 rounded-full bg-white blur-2xl" />
        <div className="h-14 w-60 rounded-full bg-sky-50 blur-xl" />
        <div className="h-20 w-80 rounded-full bg-white blur-2xl" />
      </div>

      {/* Gentle rain streaks when raining */}
      {showRain && (
        <div aria-hidden="true" className="pointer-events-none absolute inset-0">
          {RAIN_DROPS.map((leftPct, index) => (
            <span
              key={leftPct}
              style={{
                left: `${leftPct}%`,
                animationDelay: `${index * 0.22}s`,
              }}
              className="sky-rain absolute -top-6 h-8 w-px bg-gradient-to-b from-transparent via-sky-100/55 to-transparent"
            />
          ))}
        </div>
      )}

      {/* Horizon mist to soften transition into white cards */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-x-0 bottom-0 h-14 bg-gradient-to-t from-[#0b1b36]/25 via-white/10 to-transparent backdrop-blur-[1.5px]"
      />

      {/* Quiet status readout */}
      <div className="relative mx-auto flex h-full max-w-[1440px] items-start justify-end px-4 pt-3.5 sm:px-6">
        <div className="inline-flex items-center gap-2 rounded-sm border border-white/15 bg-[#0b1b36]/55 px-3 py-1 text-[11px] font-bold text-white backdrop-blur-sm">
          <span>{palette.phase}</span>
          <span className="text-white/40">/</span>
          <span className="text-sky-100">{weather.label}</span>
          {weather.tempC !== null && (
            <>
              <span className="text-white/40">/</span>
              <span className="tabular-nums">{weather.tempC}°C</span>
            </>
          )}
          {palette.timeText && (
            <>
              <span className="text-white/40">/</span>
              <span className="tabular-nums text-white/90">
                {palette.timeText}
              </span>
            </>
          )}
        </div>
      </div>

      <style jsx>{`
        .sky-drift-slow {
          animation: skyDrift 52s linear infinite;
          will-change: transform;
        }
        .sky-drift-fast {
          animation: skyDrift 34s linear infinite;
          will-change: transform;
        }
        .sky-rain {
          animation: skyRain 1.35s linear infinite;
          will-change: transform;
        }
        @keyframes skyDrift {
          0% {
            transform: translate3d(-6%, 0, 0);
          }
          50% {
            transform: translate3d(6%, 0, 0);
          }
          100% {
            transform: translate3d(-6%, 0, 0);
          }
        }
        @keyframes skyRain {
          0% {
            transform: translate3d(0, 0, 0) rotate(12deg);
            opacity: 0;
          }
          25% {
            opacity: 0.7;
          }
          100% {
            transform: translate3d(-18px, 175px, 0) rotate(12deg);
            opacity: 0;
          }
        }
        @media (prefers-reduced-motion: reduce) {
          .sky-drift-slow,
          .sky-drift-fast,
          .sky-rain {
            animation: none;
          }
        }
      `}</style>
    </div>
  );
}