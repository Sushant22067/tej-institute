"use client";

import { useEffect, useState } from "react";
import Link from "next/link";

type Resource = {
  id: string;
  title: string;
  description: string | null;
  type: string;
  url: string | null;
  driveFileId: string | null;
  driveFolderId: string | null;
  fileName: string | null;
  fileSize: number | null;
  mimeType: string | null;
  thumbnailUrl: string | null;
  course?: {
    id: string;
    name: string;
  };
  chapter?: {
    id: string;
    name: string;
  };
};

type Props = {
  resource: Resource;
};

type HeightPreset = "compact" | "comfort" | "tall";

const TYPE_LABELS: Record<string, string> = {
  NOTES: "Notes",
  VIDEO: "Video Lecture",
  DPP: "Daily Practice Problem",
  PYQ: "Previous Year Questions",
};

const TYPE_ICONS: Record<string, string> = {
  NOTES: "📄",
  VIDEO: "▶",
  DPP: "📝",
  PYQ: "📚",
};

const HEIGHT_CLASSES: Record<HeightPreset, string> = {
  compact: "h-[60dvh] min-h-[380px]",
  comfort: "h-[76dvh] min-h-[460px]",
  tall: "h-[88dvh] min-h-[540px]",
};

function getYouTubeId(rawUrl: string) {
  try {
    const parsed = new URL(rawUrl);
    if (parsed.hostname.includes("youtu.be")) {
      return parsed.pathname.replace("/", "") || null;
    }
    if (parsed.hostname.includes("youtube.com")) {
      if (parsed.pathname.startsWith("/embed/")) {
        return parsed.pathname.split("/embed/")[1]?.split("/")[0] || null;
      }
      if (parsed.pathname.startsWith("/shorts/")) {
        return parsed.pathname.split("/shorts/")[1]?.split("/")[0] || null;
      }
      return parsed.searchParams.get("v");
    }
  } catch {
    return null;
  }
  return null;
}

function resolveLinks(resource: Resource) {
  if (resource.driveFileId) {
    return {
      embedUrl: `https://drive.google.com/file/d/${resource.driveFileId}/preview`,
      externalUrl: `https://drive.google.com/file/d/${resource.driveFileId}/view`,
      isVideo: resource.type === "VIDEO",
    };
  }

  if (resource.driveFolderId) {
    return {
      embedUrl: `https://drive.google.com/embeddedfolderview?id=${resource.driveFolderId}#list`,
      externalUrl: `https://drive.google.com/drive/folders/${resource.driveFolderId}`,
      isVideo: false,
    };
  }

  if (resource.url) {
    const ytId = getYouTubeId(resource.url);
    if (ytId) {
      return {
        embedUrl: `https://www.youtube.com/embed/${ytId}`,
        externalUrl: resource.url,
        isVideo: true,
      };
    }

    const looksPdf =
      resource.mimeType === "application/pdf" ||
      resource.url.toLowerCase().includes(".pdf");

    return {
      embedUrl: looksPdf ? resource.url : null,
      externalUrl: resource.url,
      isVideo: resource.type === "VIDEO",
    };
  }

  return { embedUrl: null, externalUrl: null, isVideo: false };
}

function formatFileSize(bytes: number | null) {
  if (!bytes || bytes <= 0) return null;
  if (bytes < 1024 * 1024) return `${Math.max(1, Math.round(bytes / 1024))} KB`;
  return `${(bytes / (1024 * 1024)).toFixed(1)} MB`;
}

export default function ResourceViewer({ resource }: Props) {
  const [expanded, setExpanded] = useState(false);
  const [heightPreset, setHeightPreset] = useState<HeightPreset>("comfort");
  const [showInfo, setShowInfo] = useState(false);
  const [copied, setCopied] = useState(false);

  const icon = TYPE_ICONS[resource.type] ?? "📘";
  const typeLabel = TYPE_LABELS[resource.type] ?? resource.type;
  const { embedUrl, externalUrl, isVideo } = resolveLinks(resource);
  const sizeLabel = formatFileSize(resource.fileSize);

  useEffect(() => {
    if (!expanded) return;

    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";

    function onKeyDown(event: KeyboardEvent) {
      if (event.key === "Escape") {
        setExpanded(false);
      }
    }

    window.addEventListener("keydown", onKeyDown);
    return () => {
      document.body.style.overflow = previousOverflow;
      window.removeEventListener("keydown", onKeyDown);
    };
  }, [expanded]);

  async function copyShareLink() {
    try {
      await navigator.clipboard.writeText(window.location.href);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch {
      setCopied(false);
    }
  }

  function renderFrame(fullScreen: boolean) {
    if (!embedUrl) {
      return (
        <div className="flex min-h-[340px] flex-col items-center justify-center p-8 text-center sm:p-12">
          <div className="flex h-16 w-16 items-center justify-center rounded-2xl bg-blue-50 text-3xl">
            {icon}
          </div>
          <h2 className="mt-4 text-xl font-black text-slate-950">
            {resource.title}
          </h2>
          <p className="mt-2 max-w-md text-sm leading-6 text-slate-500">
            {externalUrl
              ? "This resource opens best in a dedicated browser tab."
              : "No file or link is attached to this resource yet."}
          </p>
          {externalUrl && (
            <a
              href={externalUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="mt-6 inline-flex items-center gap-2 rounded-xl bg-blue-600 px-6 py-3.5 text-sm font-black text-white transition hover:bg-blue-700"
            >
              <span>Open {typeLabel}</span>
              <span>↗</span>
            </a>
          )}
        </div>
      );
    }

    if (fullScreen) {
      return (
        <div className="flex h-full w-full items-center justify-center bg-slate-950 p-2 sm:p-4">
          <iframe
            src={embedUrl}
            title={resource.title}
            className={
              isVideo
                ? "aspect-video max-h-full w-full max-w-6xl rounded-xl bg-black"
                : "h-full w-full rounded-xl bg-white"
            }
            allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
            allowFullScreen
          />
        </div>
      );
    }

    return (
      <div className="bg-slate-950">
        <iframe
          src={embedUrl}
          title={resource.title}
          className={
            isVideo
              ? "aspect-video w-full bg-black"
              : `${HEIGHT_CLASSES[heightPreset]} w-full bg-white transition-[height] duration-200`
          }
          allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
          allowFullScreen
        />
      </div>
    );
  }

  return (
    <>
      <section className="min-h-screen bg-[#f4f6fa] pb-14">
        <header className="sticky top-0 z-30 border-b border-slate-200/90 bg-white/95 backdrop-blur">
          <div className="mx-auto flex max-w-7xl items-center justify-between gap-3 px-4 py-3 sm:px-6 lg:px-8">
            <div className="flex min-w-0 items-center gap-3">
              <Link
                href="/free-resources/library"
                className="shrink-0 rounded-xl border border-slate-200 bg-slate-50 px-3 py-2 text-xs font-black text-slate-700 transition hover:border-slate-300 hover:bg-slate-100 hover:text-slate-950"
              >
                ← Library
              </Link>

              <div className="min-w-0">
                <p className="truncate text-sm font-black text-slate-950 sm:text-base">
                  {resource.title}
                </p>
                <p className="truncate text-[11px] font-bold text-slate-500">
                  {[
                    resource.course?.name,
                    resource.chapter?.name,
                    typeLabel,
                  ]
                    .filter(Boolean)
                    .join(" • ")}
                </p>
              </div>
            </div>

            <div className="flex shrink-0 items-center gap-2">
              {embedUrl && (
                <button
                  type="button"
                  onClick={() => setExpanded(true)}
                  className="rounded-xl bg-slate-950 px-3.5 py-2 text-xs font-black text-white transition hover:bg-slate-800"
                >
                  ⛶ Expand
                </button>
              )}

              {externalUrl && (
                <a
                  href={externalUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="hidden rounded-xl bg-blue-600 px-3.5 py-2 text-xs font-black text-white transition hover:bg-blue-700 sm:inline-flex"
                >
                  New Tab ↗
                </a>
              )}
            </div>
          </div>
        </header>

        <div className="mx-auto max-w-7xl px-4 pt-5 sm:px-6 lg:px-8">
          <div className="overflow-hidden rounded-[26px] border border-slate-200/90 bg-white shadow-sm">
            <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-100 bg-slate-50/80 px-4 py-3 sm:px-6">
              <div className="flex flex-wrap items-center gap-2">
                <span className="inline-flex items-center gap-1.5 rounded-full bg-white px-3 py-1 text-xs font-black text-slate-800 ring-1 ring-slate-200">
                  <span>{icon}</span>
                  <span>{typeLabel}</span>
                </span>

                {sizeLabel && (
                  <span className="rounded-full bg-white px-2.5 py-1 text-[11px] font-bold text-slate-500 ring-1 ring-slate-200">
                    {sizeLabel}
                  </span>
                )}
              </div>

              <div className="flex flex-wrap items-center gap-2">
                {embedUrl && !isVideo && (
                  <div
                    role="group"
                    aria-label="Reader height"
                    className="hidden items-center rounded-xl bg-slate-200/70 p-0.5 sm:inline-flex"
                  >
                    {(
                      [
                        ["compact", "Compact"],
                        ["comfort", "Comfort"],
                        ["tall", "Tall"],
                      ] as const
                    ).map(([preset, label]) => (
                      <button
                        key={preset}
                        type="button"
                        onClick={() => setHeightPreset(preset)}
                        className={`rounded-lg px-2.5 py-1 text-[11px] font-black transition ${
                          heightPreset === preset
                            ? "bg-white text-slate-950 shadow-xs"
                            : "text-slate-600 hover:text-slate-950"
                        }`}
                      >
                        {label}
                      </button>
                    ))}
                  </div>
                )}

                <button
                  type="button"
                  onClick={() => setShowInfo((prev) => !prev)}
                  className="rounded-xl border border-slate-200 bg-white px-3 py-1.5 text-xs font-black text-slate-700 transition hover:bg-slate-100"
                >
                  {showInfo ? "Hide Details" : "Details"}
                </button>

                <button
                  type="button"
                  onClick={copyShareLink}
                  className="rounded-xl border border-slate-200 bg-white px-3 py-1.5 text-xs font-black text-slate-700 transition hover:bg-slate-100"
                >
                  {copied ? "Copied ✓" : "Share"}
                </button>
              </div>
            </div>

            {renderFrame(false)}

            {showInfo && (
              <div className="border-t border-slate-100 bg-white p-5 sm:p-6">
                <p className="max-w-3xl text-sm leading-7 text-slate-600">
                  {resource.description ||
                    "Curated free study resource from TEJ Institute."}
                </p>

                <div className="mt-5 grid gap-3 sm:grid-cols-4">
                  <div className="rounded-2xl bg-slate-50 p-4">
                    <p className="text-[11px] font-black uppercase tracking-wider text-slate-400">
                      Course
                    </p>
                    <p className="mt-1 text-sm font-black text-slate-950">
                      {resource.course?.name ?? "—"}
                    </p>
                  </div>

                  <div className="rounded-2xl bg-slate-50 p-4">
                    <p className="text-[11px] font-black uppercase tracking-wider text-slate-400">
                      Chapter
                    </p>
                    <p className="mt-1 text-sm font-black text-slate-950">
                      {resource.chapter?.name ?? "—"}
                    </p>
                  </div>

                  <div className="rounded-2xl bg-slate-50 p-4">
                    <p className="text-[11px] font-black uppercase tracking-wider text-slate-400">
                      File
                    </p>
                    <p className="mt-1 truncate text-sm font-black text-slate-950">
                      {resource.fileName || typeLabel}
                    </p>
                  </div>

                  <div className="rounded-2xl bg-slate-50 p-4">
                    <p className="text-[11px] font-black uppercase tracking-wider text-slate-400">
                      Access
                    </p>
                    <p className="mt-1 text-sm font-black text-emerald-600">
                      Free • TEJ Digital
                    </p>
                  </div>
                </div>
              </div>
            )}

            <div className="flex flex-wrap items-center justify-between gap-3 border-t border-slate-100 bg-slate-50/70 px-4 py-3 text-xs text-slate-500 sm:px-6">
              <span>
                Tip: Use <strong>Expand</strong> for distraction-free reading on
                phone, tablet, or laptop.
              </span>

              {externalUrl && (
                <a
                  href={externalUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="font-black text-blue-600 hover:text-blue-700"
                >
                  Preview didn&apos;t load? Open directly ↗
                </a>
              )}
            </div>
          </div>
        </div>
      </section>

      {expanded && (
        <div
          role="dialog"
          aria-modal="true"
          aria-label={resource.title}
          className="fixed inset-0 z-[120] flex h-[100dvh] w-screen flex-col bg-slate-950 text-white"
        >
          <div className="flex shrink-0 items-center justify-between gap-3 border-b border-white/10 px-4 py-3 sm:px-6">
            <div className="min-w-0">
              <p className="truncate text-sm font-black text-white">
                {resource.title}
              </p>
              <p className="truncate text-[11px] font-semibold text-slate-400">
                {[resource.course?.name, resource.chapter?.name, typeLabel]
                  .filter(Boolean)
                  .join(" • ")}
              </p>
            </div>

            <div className="flex shrink-0 items-center gap-2">
              {externalUrl && (
                <a
                  href={externalUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="rounded-xl border border-white/15 bg-white/5 px-3 py-2 text-xs font-black text-slate-100 transition hover:bg-white/15"
                >
                  New Tab ↗
                </a>
              )}

              <button
                type="button"
                onClick={() => setExpanded(false)}
                className="rounded-xl bg-cyan-400 px-3.5 py-2 text-xs font-black text-slate-950 transition hover:bg-cyan-300"
              >
                ✕ Fit Back
              </button>
            </div>
          </div>

          <div className="min-h-0 flex-1">{renderFrame(true)}</div>
        </div>
      )}
    </>
  );
}