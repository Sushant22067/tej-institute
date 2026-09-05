export default function CourseFinder() {
  return (
    <section className="relative z-10 mx-auto -mt-7 max-w-6xl px-5 lg:px-8">
      <div className="rounded-[28px] border border-slate-200 bg-white p-6 shadow-2xl shadow-slate-900/10 lg:p-8">

        <div className="mb-7 flex flex-col justify-between gap-4 md:flex-row md:items-end">

          <div>
            <p className="text-xs font-black uppercase tracking-[0.2em] text-blue-600">
              Course Finder
            </p>

            <h2 className="mt-2 text-2xl font-black tracking-tight">
              Find the right program for you
            </h2>
          </div>

          <p className="text-sm text-slate-500">
            Choose your academic goal.
          </p>

        </div>

        <div className="grid gap-3 md:grid-cols-4">

          <select
            defaultValue=""
            className="rounded-xl border border-slate-200 bg-slate-50 px-4 py-4 font-semibold text-slate-700 outline-none focus:border-blue-500 focus:bg-white"
          >
            <option value="" disabled>
              Select Class
            </option>

            <option>Class 8</option>
            <option>Class 9</option>
            <option>Class 10</option>
            <option>Class 11</option>
            <option>Class 12</option>
            <option>Dropper</option>
          </select>

          <select
            defaultValue=""
            className="rounded-xl border border-slate-200 bg-slate-50 px-4 py-4 font-semibold text-slate-700 outline-none focus:border-blue-500 focus:bg-white"
          >
            <option value="" disabled>
              Select Goal
            </option>

            <option>NEET</option>
            <option>JEE</option>
            <option>Foundation</option>
          </select>

          <select
            defaultValue=""
            className="rounded-xl border border-slate-200 bg-slate-50 px-4 py-4 font-semibold text-slate-700 outline-none focus:border-blue-500 focus:bg-white"
          >
            <option value="" disabled>
              Select Centre
            </option>

            <option>Virar</option>
            <option>Vasai</option>
          </select>

          <a
            href="#contact"
            className="flex items-center justify-center rounded-xl bg-blue-600 px-5 py-4 font-black text-white hover:bg-blue-700"
          >
            Find My Course →
          </a>

        </div>

      </div>
    </section>
  );
}