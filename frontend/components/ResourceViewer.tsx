"use client";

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

const typeLabels: Record<string, string> = {
  NOTES: "Notes",
  VIDEO: "Video Lecture",
  DPP: "Daily Practice Problem",
  PYQ: "Previous Year Questions",
};

const typeIcons: Record<string, string> = {
  NOTES: "📄",
  VIDEO: "▶",
  DPP: "📝",
  PYQ: "📚",
};

export default function ResourceViewer({
  resource,
}: Props) {
  const icon = typeIcons[resource.type] ?? "📘";

  const typeLabel =
    typeLabels[resource.type] ?? resource.type;

  function openResource() {
    if (resource.url) {
      window.open(
        resource.url,
        "_blank",
        "noopener,noreferrer"
      );
      return;
    }

    if (resource.driveFileId) {
      window.open(
        `https://drive.google.com/file/d/${resource.driveFileId}/view`,
        "_blank",
        "noopener,noreferrer"
      );
      return;
    }

    alert("This resource is not available yet.");
  }

  return (
    <section className="min-h-screen bg-slate-50">
      <div className="mx-auto max-w-7xl px-5 py-16 lg:px-8">

        {/* =========================================
            BREADCRUMB
        ========================================== */}

        <div className="flex flex-wrap items-center gap-2 text-sm font-semibold text-slate-500">

          <span>TEJ Digital</span>

          <span>›</span>

          {resource.course?.name && (
            <>
              <span>{resource.course.name}</span>
              <span>›</span>
            </>
          )}

          {resource.chapter?.name && (
            <>
              <span>{resource.chapter.name}</span>
              <span>›</span>
            </>
          )}

          <span className="text-slate-900">
            {resource.title}
          </span>

        </div>

        {/* =========================================
            RESOURCE HEADER
        ========================================== */}

        <div className="mt-8 rounded-[28px] bg-[#07111f] p-7 text-white shadow-xl sm:p-10">

          <div className="flex flex-col justify-between gap-7 lg:flex-row lg:items-end">

            <div>

              <div className="inline-flex items-center gap-2 rounded-full border border-white/10 bg-white/5 px-4 py-2">

                <span className="text-xs font-black uppercase tracking-[0.18em] text-cyan-400">
                  {resource.course?.name ?? "TEJ DIGITAL"}
                </span>

              </div>

              <h1 className="mt-5 text-4xl font-black tracking-tight sm:text-5xl">
                {resource.title}
              </h1>

              <p className="mt-4 max-w-2xl text-base leading-7 text-slate-400">
                {resource.description ||
                  "Free learning resource from TEJ Institute."}
              </p>

            </div>

            <div className="shrink-0">

              <div className="rounded-2xl border border-white/10 bg-white/5 px-5 py-4">

                <p className="text-xs font-bold uppercase tracking-wider text-slate-500">
                  Resource
                </p>

                <p className="mt-1 text-3xl font-black text-cyan-400">
                  {icon}
                </p>

              </div>

            </div>

          </div>

        </div>

        {/* =========================================
            RESOURCE CONTENT
        ========================================== */}

        <div className="mt-8 overflow-hidden rounded-[28px] border border-slate-200 bg-white shadow-sm">

          <div className="border-b border-slate-100 p-7 sm:p-9">

            <div className="flex items-start gap-4">

              <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-xl bg-blue-50 text-xl">
                {icon}
              </div>

              <div>

                <p className="text-xs font-black uppercase tracking-[0.18em] text-blue-600">
                  {typeLabel}
                </p>

                <h2 className="mt-1 text-2xl font-black text-slate-950">
                  {resource.title}
                </h2>

                <p className="mt-2 max-w-2xl text-sm leading-6 text-slate-500">
                  {resource.description ||
                    "Access this free learning resource from TEJ Institute."}
                </p>

              </div>

            </div>

          </div>

          {/* =========================================
              RESOURCE PREVIEW
          ========================================== */}

          <div className="p-7 sm:p-9">

            {resource.thumbnailUrl && (
              <div className="mb-7 overflow-hidden rounded-2xl border border-slate-200">
                <img
                  src={resource.thumbnailUrl}
                  alt={resource.title}
                  className="h-auto w-full object-cover"
                />
              </div>
            )}

            <div className="rounded-2xl border border-slate-200 bg-slate-50 p-7">

              <div className="text-center">

                <div className="mx-auto flex h-20 w-20 items-center justify-center rounded-2xl bg-white text-4xl shadow-sm">
                  {icon}
                </div>

                <p className="mt-5 text-xs font-black uppercase tracking-[0.18em] text-blue-600">
                  {typeLabel}
                </p>

                <h3 className="mt-2 text-2xl font-black text-slate-950">
                  {resource.title}
                </h3>

                <p className="mx-auto mt-3 max-w-xl text-sm leading-6 text-slate-500">
                  {resource.description ||
                    "Open this resource to continue learning."}
                </p>

                <button
                  type="button"
                  onClick={openResource}
                  className="mt-7 rounded-xl bg-blue-600 px-7 py-4 text-sm font-black text-white shadow-lg shadow-blue-600/20 transition hover:-translate-y-0.5 hover:bg-blue-700"
                >
                  Open {typeLabel} →
                </button>

              </div>

            </div>

            {/* =====================================
                RESOURCE INFORMATION
            ====================================== */}

            <div className="mt-6 grid gap-4 sm:grid-cols-3">

              <div className="rounded-2xl border border-slate-200 bg-white p-5">

                <p className="text-xs font-black uppercase tracking-wider text-slate-400">
                  Course
                </p>

                <p className="mt-2 font-black text-slate-950">
                  {resource.course?.name ?? "—"}
                </p>

              </div>

              <div className="rounded-2xl border border-slate-200 bg-white p-5">

                <p className="text-xs font-black uppercase tracking-wider text-slate-400">
                  Chapter
                </p>

                <p className="mt-2 font-black text-slate-950">
                  {resource.chapter?.name ?? "—"}
                </p>

              </div>

              <div className="rounded-2xl border border-slate-200 bg-white p-5">

                <p className="text-xs font-black uppercase tracking-wider text-slate-400">
                  Access
                </p>

                <p className="mt-2 font-black text-emerald-600">
                  FREE
                </p>

              </div>

            </div>

          </div>

        </div>

      </div>
    </section>
  );
}