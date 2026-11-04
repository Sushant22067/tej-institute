
"use client";

import { useCallback, useEffect, useState } from "react";
import type { MouseEvent } from "react";

type Wish = {
  id: string;
  studentName: string;
  message: string;
  position: number;
  createdAt: string;
};

const TOTAL_POSITIONS = 100;
const DEVICE_KEY = "tej_diwali_device_id";

function getPosition(position: number) {
  const index = position - 1;
  const column = index % 10;
  const row = Math.floor(index / 10);

  return {
    left: `${5 + column * 10}%`,
    top: `${7 + row * 9}%`,
  };
}

function getDeviceId() {
  let deviceId = localStorage.getItem(DEVICE_KEY);

  if (!deviceId) {
    deviceId = crypto.randomUUID();
    localStorage.setItem(DEVICE_KEY, deviceId);
  }

  return deviceId;
}

export default function DiwaliWishWall() {
  const [wishes, setWishes] = useState<Wish[]>([]);
  const [loading, setLoading] = useState(true);

  const [selectedPosition, setSelectedPosition] = useState<number | null>(null);
  const [selectedWish, setSelectedWish] = useState<Wish | null>(null);

  const [studentName, setStudentName] = useState("");
  const [message, setMessage] = useState("");

  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");
  const [alreadySubmitted, setAlreadySubmitted] = useState(false);

  const loadWishes = useCallback(async () => {
    try {
      const response = await fetch("/api/diwali-wishes", {
        cache: "no-store",
      });

      const data = await response.json();

      if (response.ok && data.success) {
        setWishes(data.wishes);
      } else {
        setError(data.message || "Unable to load wishes.");
      }
    } catch {
      setError("Unable to connect to the Diwali Wish Wall.");
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadWishes();

    // Check whether this browser has already published a wish.
    const checkDevice = async () => {
      try {
        const id = getDeviceId();

        const response = await fetch("/api/diwali-wishes", {
          cache: "no-store",
        });

        const data = await response.json();

        if (response.ok && data.success) {
          const submitted = data.wishes.some(
            (wish: Wish & { deviceId?: string }) =>
              wish.deviceId === id
          );

          setAlreadySubmitted(submitted);
        }
      } catch {
        // Publishing API still performs the final duplicate check.
      }
    };

    checkDevice();
  }, [loadWishes]);

  const occupiedPositions = new Set(
    wishes.map((wish) => wish.position)
  );

  function handleWallClick(event: MouseEvent<HTMLDivElement>) {
    if ((event.target as HTMLElement).closest("[data-wish]")) return;

    if (alreadySubmitted) {
      setError("This browser has already published a Diwali wish.");
      return;
    }

    const available = Array.from(
      { length: TOTAL_POSITIONS },
      (_, index) => index + 1
    ).filter((position) => !occupiedPositions.has(position));

    if (available.length === 0) {
      setError("Our Diwali Wish Wall is full!");
      return;
    }

    const rect = event.currentTarget.getBoundingClientRect();

    const clickX = ((event.clientX - rect.left) / rect.width) * 100;
    const clickY = ((event.clientY - rect.top) / rect.height) * 100;

    const nearest = available.reduce((best, position) => {
      const current = getPosition(position);
      const previous = getPosition(best);

      const currentDistance =
        (parseFloat(current.left) - clickX) ** 2 +
        (parseFloat(current.top) - clickY) ** 2;

      const previousDistance =
        (parseFloat(previous.left) - clickX) ** 2 +
        (parseFloat(previous.top) - clickY) ** 2;

      return currentDistance < previousDistance ? position : best;
    }, available[0]);

    setSelectedPosition(nearest);
    setStudentName("");
    setMessage("");
    setError("");
    setSuccess("");
  }

  async function publishWish() {
    if (!studentName.trim() || !message.trim()) {
      setError("Please enter your name and Diwali wish.");
      return;
    }

    if (selectedPosition === null) return;

    setSubmitting(true);
    setError("");

    try {
      const deviceId = getDeviceId();

      const response = await fetch("/api/diwali-wishes", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          studentName: studentName.trim(),
          message: message.trim(),
          position: selectedPosition,
          deviceId,
        }),
      });

      const data = await response.json();

      if (!response.ok) {
        setError(data.message || "Unable to publish your wish.");

        if (response.status === 409) {
          setAlreadySubmitted(
            data.message?.toLowerCase().includes("device") ?? false
          );
        }

        await loadWishes();
        return;
      }

      setSelectedPosition(null);
      setStudentName("");
      setMessage("");
      setAlreadySubmitted(true);
      setSuccess("✨ Your wish is now hanging on the TEJ Diwali Wall!");

      await loadWishes();
    } catch {
      setError("Something went wrong. Please try again.");
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <section
      id="diwali-wish-wall"
      className="relative overflow-hidden bg-[#170d27] px-3 py-14 text-white sm:px-6 sm:py-20"
    >
      {/* Heading */}
      <div className="relative z-10 mx-auto mb-10 max-w-4xl text-center">
        <p className="mb-3 text-xs font-bold uppercase tracking-[0.4em] text-amber-300">
          TEJ Science Institute Presents
        </p>

        <h2 className="text-4xl font-extrabold text-amber-200 sm:text-6xl">
          ✨ Diwali Wish Wall ✨
        </h2>

        <p className="mx-auto mt-5 max-w-2xl text-sm leading-7 text-white/85 sm:text-base">
          This Diwali, let us celebrate together. Leave your name
          and heartfelt wishes on our wall and become a part of
          the TEJ family celebration.
        </p>

        <div className="mt-5 text-sm font-semibold text-amber-300">
          🪔 {wishes.length} wishes shared
        </div>
      </div>

      {/* Framed wall */}
      <div
        onClick={handleWallClick}
        role="button"
        tabIndex={0}
        aria-label="Click an empty area to add your Diwali wish"
        onKeyDown={(event) => {
          if (event.key === "Enter" || event.key === " ") {
            event.preventDefault();

            if (alreadySubmitted) {
              setError("This browser has already published a wish.");
              return;
            }

            const available = Array.from(
              { length: TOTAL_POSITIONS },
              (_, index) => index + 1
            ).find((position) => !occupiedPositions.has(position));

            if (available) {
              setSelectedPosition(available);
              setStudentName("");
              setMessage("");
              setError("");
            }
          }
        }}
        className="relative mx-auto aspect-square w-full max-w-[900px] cursor-crosshair overflow-hidden rounded-lg border-[10px] border-[#704a2b] bg-[#21152b] shadow-[0_15px_45px_rgba(0,0,0,0.65),inset_0_0_20px_rgba(0,0,0,0.5)] sm:border-[16px]"
      >
        {/* Inner wooden frame */}
        <div className="pointer-events-none absolute inset-0 z-30 border-2 border-[#d2a76d]/50" />

        {/* Uploaded background image */}
        <div
          className="pointer-events-none absolute inset-0"
          style={{
            backgroundImage: "url('/diwali-wish-wall-bg.png')",
            backgroundSize: "100% 100%",
            backgroundPosition: "center",
            backgroundRepeat: "no-repeat",
            opacity: 0.28,
          }}
        />

        {/* Wall shading */}
        <div className="pointer-events-none absolute inset-0 bg-gradient-to-br from-[#160d20]/35 via-transparent to-[#10091a]/45" />

        {/* Hanging names */}
        {wishes.map((wish) => {
          const position = getPosition(wish.position);

          return (
            <button
              key={wish.id}
              data-wish="true"
              type="button"
              onClick={(event) => {
                event.stopPropagation();
                setSelectedWish(wish);
              }}
              title={`Read ${wish.studentName}'s wish`}
              className="absolute z-10 flex -translate-x-1/2 flex-col items-center transition duration-300 hover:scale-110"
              style={{
                left: position.left,
                top: position.top,
              }}
            >
              <div className="h-7 w-px bg-amber-200 shadow-[0_0_5px_rgba(255,210,100,0.8)] sm:h-10" />

              <div className="relative max-w-[110px] border border-[#f7d78a] bg-gradient-to-b from-[#ffe9a3] to-[#d69b32] px-2 py-2 shadow-lg sm:max-w-[145px] sm:px-4">
                <span className="block truncate text-[10px] font-extrabold text-[#572b0b] sm:text-xs">
                  {wish.studentName}
                </span>
              </div>

              <span className="mt-1 text-xs text-amber-300">✦</span>
            </button>
          );
        })}

        {loading && (
          <div className="absolute inset-0 z-40 flex items-center justify-center bg-black/30">
            <p className="rounded-full bg-black/70 px-5 py-3 text-sm text-amber-200">
              Preparing the Wish Wall...
            </p>
          </div>
        )}

        {!loading && wishes.length === 0 && (
          <div className="pointer-events-none absolute bottom-5 left-0 right-0 z-10 text-center">
            <span className="rounded-full bg-black/60 px-4 py-2 text-xs font-semibold text-amber-100">
              Click anywhere to leave your first wish
            </span>
          </div>
        )}
      </div>

      <p className="mt-5 text-center text-xs text-white/70">
        Click an empty area to add your greeting. Click a hanging name to read it.
      </p>

      {alreadySubmitted && (
        <p className="mt-4 text-center text-sm font-semibold text-amber-300">
          ✨ This browser has already shared its Diwali wish. Thank you!
        </p>
      )}

      {error && (
        <p className="mx-auto mt-5 max-w-lg text-center text-sm text-red-300">
          {error}
        </p>
      )}

      {success && (
        <p className="mx-auto mt-5 max-w-lg text-center text-sm text-green-300">
          {success}
        </p>
      )}

      {/* Submit popup */}
      {selectedPosition !== null && (
        <div
          className="fixed inset-0 z-[200] flex items-center justify-center bg-black/80 p-4 backdrop-blur-sm"
          onClick={() => setSelectedPosition(null)}
        >
          <div
            className="w-full max-w-md rounded-2xl border border-amber-300/40 bg-gradient-to-br from-[#382044] to-[#170d27] p-7 shadow-2xl"
            onClick={(event) => event.stopPropagation()}
          >
            <div className="mb-4 text-center text-4xl">🪔</div>

            <h3 className="text-center text-2xl font-extrabold text-amber-200">
              Leave Your Diwali Wish
            </h3>

            <p className="mb-6 mt-2 text-center text-sm text-white/70">
              Add your name and spread happiness!
            </p>

            <label className="mb-2 block text-sm font-semibold text-amber-100">
              Your Name
            </label>

            <input
              type="text"
              value={studentName}
              onChange={(event) => setStudentName(event.target.value)}
              maxLength={60}
              placeholder="Enter your name"
              className="mb-5 w-full rounded-lg border border-amber-200/40 bg-[#100a18] px-4 py-3 text-white caret-amber-300 outline-none placeholder:text-gray-400 focus:border-amber-300 focus:ring-2 focus:ring-amber-300/20"
              style={{
                color: "#ffffff",
                backgroundColor: "#100a18",
                WebkitTextFillColor: "#ffffff",
              }}
            />

            <label className="mb-2 block text-sm font-semibold text-amber-100">
              Your Diwali Wish
            </label>

            <textarea
              value={message}
              onChange={(event) => setMessage(event.target.value)}
              maxLength={300}
              rows={4}
              placeholder="Write your heartfelt Diwali wish..."
              className="w-full resize-none rounded-lg border border-amber-200/40 bg-[#100a18] px-4 py-3 text-white caret-amber-300 outline-none placeholder:text-gray-400 focus:border-amber-300 focus:ring-2 focus:ring-amber-300/20"
              style={{
                color: "#ffffff",
                backgroundColor: "#100a18",
                WebkitTextFillColor: "#ffffff",
              }}
            />

            <p className="mt-1 text-right text-xs text-white/60">
              {message.length}/300
            </p>

            {error && (
              <p className="mt-3 text-center text-sm text-red-300">
                {error}
              </p>
            )}

            <button
              type="button"
              onClick={publishWish}
              disabled={submitting || !studentName.trim() || !message.trim()}
              className="mt-5 w-full rounded-lg bg-gradient-to-r from-amber-300 to-orange-500 px-5 py-3 font-extrabold text-[#29152b] transition hover:brightness-110 disabled:cursor-not-allowed disabled:opacity-50"
            >
              {submitting ? "Publishing..." : "✨ Publish My Wish"}
            </button>

            <button
              type="button"
              onClick={() => {
                setSelectedPosition(null);
                setError("");
              }}
              className="mt-3 w-full py-2 text-sm text-white/70 hover:text-white"
            >
              Cancel
            </button>
          </div>
        </div>
      )}

      {/* Read wish popup */}
      {selectedWish && (
        <div
          className="fixed inset-0 z-[210] flex items-center justify-center bg-black/80 p-4 backdrop-blur-sm"
          onClick={() => setSelectedWish(null)}
        >
          <div
            className="relative w-full max-w-md rounded-2xl border border-amber-300/50 bg-gradient-to-br from-[#382044] to-[#170d27] p-8 text-center shadow-2xl"
            onClick={(event) => event.stopPropagation()}
          >
            <button
              type="button"
              onClick={() => setSelectedWish(null)}
              aria-label="Close"
              className="absolute right-4 top-3 text-2xl text-white/70 hover:text-white"
            >
              ×
            </button>

            <div className="mb-5 text-5xl">🪔</div>

            <p className="text-xs font-bold uppercase tracking-[0.3em] text-amber-300">
              A Diwali Wish From
            </p>

            <h3 className="mt-3 break-words text-3xl font-extrabold text-amber-200">
              {selectedWish.studentName}
            </h3>

            <div className="my-6 h-px bg-amber-300/30" />

            <p className="whitespace-pre-wrap break-words text-base leading-8 text-white">
              {selectedWish.message}
            </p>

            <p className="mt-7 text-sm font-semibold text-amber-300">
              ✨ Happy Diwali · TEJ Science Institute ✨
            </p>
          </div>
        </div>
      )}
    </section>
  );
}
