"use client";

import { useEffect, useState } from "react";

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

  course: {
    id: string;
    name: string;
  };

  chapter: {
    id: string;
    name: string;
  };
};

const typeLabels: Record<string, string> = {
  NOTES: "Notes",
  VIDEO: "Video Lecture",
  DPP: "DPP",
  PYQ: "Previous Year Questions",
};

const typeIcons: Record<string, string> = {
  NOTES: "📄",
  VIDEO: "▶",
  DPP: "📝",
  PYQ: "📚",
};

export default function FreeResourceLibrary() {
  const [resources, setResources] = useState<Resource[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    async function loadResources() {
      try {
        const response = await fetch(
          "/api/free-resources/library"
        );

        const data = await response.json();

        if (!response.ok || !data.success) {
          throw new Error(
            data.message || "Unable to load resources."
          );
        }

        setResources(data.resources ?? []);
      } catch (error) {
        console.error(error);

        setError(
          "Unable to load free resources. Please try again."
        );
      } finally {
        setLoading(false);
      }
    }

    loadResources();
  }, []);

  /*
   * IMPORTANT:
   * Clicking a resource now opens the dynamic
   * resource viewer page.
   *
   * Example:
   * /free-resources/library/abc123
   */
  function openResource(resource: Resource) {
    window.location.href =
      `/free-resources/library/${resource.id}`;
  }

  return (
    <main className="min-h-screen bg-slate-50">

      {/* =========================================
          HEADER
      ========================================== */}

      <section className="bg-[#07111f] text-white">
        <div className="mx-auto max-w-7xl px-5 py-16 lg:px-8">

          <span className="inline-flex rounded-full border border-white/10 bg-white/5 px-4 py-2 text-xs font-black uppercase tracking-[0.18em] text-cyan-400">
            TEJ Digital
          </span>

          <h1 className="mt-6 text-4xl font-black tracking-tight sm:text-5xl">
            Free Learning Resources
          </h1>

          <p className="mt-5 max-w-2xl text-base leading-7 text-slate-400">
            Access free study material provided by TEJ Institute.
            Learn concepts, practise questions and strengthen your
            preparation.
          </p>

        </div>
      </section>

      {/* =========================================
          RESOURCE AREA
      ========================================== */}

      <section className="mx-auto max-w-7xl px-5 py-14 lg:px-8">

        {/* LOADING */}

        {loading && (
          <div className="rounded-2xl border border-slate-200 bg-white p-10 text-center">

            <p className="font-bold text-slate-500">
              Loading free resources...
            </p>

          </div>
        )}

        {/* ERROR */}

        {!loading && error && (
          <div className="rounded-2xl border border-red-200 bg-red-50 p-8 text-center">

            <p className="font-bold text-red-600">
              {error}
            </p>

          </div>
        )}

        {/* NO RESOURCES */}

        {!loading &&
          !error &&
          resources.length === 0 && (
            <div className="rounded-2xl border border-slate-200 bg-white p-12 text-center">

              <div className="text-4xl">
                📚
              </div>

              <h2 className="mt-4 text-2xl font-black text-slate-950">
                Free resources coming soon.
              </h2>

              <p className="mx-auto mt-3 max-w-lg text-sm leading-6 text-slate-500">
                Our faculty is preparing learning resources for
                students. Please check back soon.
              </p>

            </div>
          )}

        {/* RESOURCE GRID */}

        {!loading &&
          !error &&
          resources.length > 0 && (

            <div className="grid gap-5 md:grid-cols-2 lg:grid-cols-3">

              {resources.map((resource) => (

                <article
                  key={resource.id}
                  className="group rounded-[24px] border border-slate-200 bg-white p-6 shadow-sm transition hover:-translate-y-1 hover:shadow-xl"
                >

                  {/* TYPE ICON + FREE */}

                  <div className="flex items-center justify-between">

                    <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-blue-50 text-xl">
                      {typeIcons[resource.type] ?? "📘"}
                    </div>

                    <span className="rounded-full bg-emerald-50 px-3 py-1.5 text-[11px] font-black uppercase tracking-wider text-emerald-600">
                      FREE
                    </span>

                  </div>

                  {/* COURSE / CHAPTER */}

                  <div className="mt-5 flex flex-wrap gap-2">

                    <span className="rounded-full bg-slate-100 px-3 py-1 text-[11px] font-bold text-slate-600">
                      {resource.course.name}
                    </span>

                    <span className="rounded-full bg-slate-100 px-3 py-1 text-[11px] font-bold text-slate-600">
                      {resource.chapter.name}
                    </span>

                  </div>

                  {/* TITLE */}

                  <h2 className="mt-4 text-xl font-black text-slate-950">
                    {resource.title}
                  </h2>

                  {/* DESCRIPTION */}

                  <p className="mt-3 min-h-[48px] text-sm leading-6 text-slate-500">
                    {resource.description ||
                      "Free learning resource from TEJ Institute."}
                  </p>

                  {/* RESOURCE TYPE */}

                  <p className="mt-5 text-xs font-black uppercase tracking-wider text-blue-600">
                    {typeLabels[resource.type] ||
                      resource.type}
                  </p>

                  {/* OPEN BUTTON */}

                  <button
                    type="button"
                    onClick={() => openResource(resource)}
                    className="mt-5 w-full rounded-xl bg-blue-600 px-5 py-3.5 text-sm font-black text-white transition hover:bg-blue-700"
                  >
                    Open Resource →
                  </button>

                </article>

              ))}

            </div>

          )}

      </section>

    </main>
  );
}