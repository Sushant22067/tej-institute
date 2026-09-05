export default function LearningProcess() {
  const steps = [
    ["01", "Learn", "Build strong conceptual understanding."],
    ["02", "Practise", "Apply concepts through focused questions."],
    ["03", "Test", "Measure your preparation regularly."],
    ["04", "Improve", "Analyse mistakes and strengthen weak areas."],
  ];

  return (
    <section className="mx-auto max-w-7xl px-5 py-24 lg:px-8">

      <div className="text-center">

        <p className="text-xs font-black uppercase tracking-[0.2em] text-blue-600">
          Our Learning Approach
        </p>

        <h2 className="mt-4 text-4xl font-black tracking-tight sm:text-5xl">
          A better way to prepare.
        </h2>

        <p className="mx-auto mt-5 max-w-2xl text-lg leading-8 text-slate-600">
          Understand the concept. Practise it. Test yourself. Improve.
        </p>

      </div>

      <div className="relative mt-16 grid gap-10 md:grid-cols-4">

        <div className="absolute left-[12%] right-[12%] top-9 hidden h-px bg-slate-200 md:block" />

        {steps.map(([number, title, description]) => (
          <div
            key={number}
            className="relative text-center"
          >

            <div className="relative mx-auto flex h-[72px] w-[72px] items-center justify-center rounded-full border-8 border-white bg-blue-600 text-sm font-black text-white shadow-xl shadow-blue-600/20">
              {number}
            </div>

            <h3 className="mt-7 text-xl font-black">
              {title}
            </h3>

            <p className="mx-auto mt-3 max-w-[220px] text-sm leading-6 text-slate-500">
              {description}
            </p>

          </div>
        ))}

      </div>

    </section>
  );
}