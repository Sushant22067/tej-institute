import { features } from "@/lib/data";

export default function WhyTej() {
  return (
    <section
      id="why-us"
      className="scroll-mt-24 bg-[#07111f] text-white"
    >
      <div className="mx-auto max-w-7xl px-5 py-24 lg:px-8">

        <div className="grid gap-14 lg:grid-cols-[.75fr_1.25fr]">

          <div>

            <p className="text-xs font-black uppercase tracking-[0.2em] text-cyan-400">
              Why TEJ Institute
            </p>

            <h2 className="mt-5 text-4xl font-black tracking-tight sm:text-5xl">
              Education built around
              <br />
              meaningful progress.
            </h2>

            <p className="mt-6 max-w-lg text-lg leading-8 text-slate-400">
              Strong preparation is not simply about studying more. It is
              about understanding better, practising consistently and knowing
              where you need to improve.
            </p>

            <a
              href="#contact"
              className="mt-8 inline-flex rounded-xl bg-white px-6 py-3.5 font-black text-slate-950 hover:bg-slate-100"
            >
              Talk to TEJ →
            </a>

          </div>

          <div className="grid gap-4 sm:grid-cols-2">

            {features.map((feature) => (
              <div
                key={feature.number}
                className="rounded-3xl border border-white/10 bg-white/[0.04] p-7 hover:bg-white/[0.07]"
              >

                <div className="flex items-center justify-between">

                  <span className="text-sm font-black text-cyan-400">
                    {feature.number}
                  </span>

                  <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-white/10 text-sm font-black">
                    {feature.icon}
                  </span>

                </div>

                <h3 className="mt-7 text-xl font-black">
                  {feature.title}
                </h3>

                <p className="mt-3 text-sm leading-7 text-slate-400">
                  {feature.description}
                </p>

              </div>
            ))}

          </div>

        </div>

      </div>
    </section>
  );
}