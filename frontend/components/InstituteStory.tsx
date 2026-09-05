export default function InstituteStory() {
  return (
    <section className="px-5 py-24 lg:px-8">

      <div className="mx-auto max-w-7xl overflow-hidden rounded-[32px] bg-blue-600">

        <div className="grid gap-10 px-7 py-14 sm:px-12 lg:grid-cols-[1fr_auto] lg:items-center lg:px-16 lg:py-20">

          <div>

            <span className="rounded-full bg-white/10 px-4 py-2 text-xs font-black uppercase tracking-widest text-blue-100">
              TEJ Institute
            </span>

            <h2 className="mt-6 max-w-3xl text-4xl font-black tracking-tight text-white sm:text-5xl">
              A focused academic environment
              <br />
              built for serious learners.
            </h2>

            <p className="mt-5 max-w-2xl text-lg leading-8 text-blue-100">
              Established in 2022, TEJ Institute is focused on creating a
              strong academic environment where students can learn with
              clarity, prepare with discipline and work towards meaningful
              academic goals.
            </p>

          </div>

          <a
            href="#contact"
            className="rounded-xl bg-white px-7 py-4 text-center font-black text-blue-700 shadow-2xl hover:bg-blue-50"
          >
            Learn More About TEJ →
          </a>

        </div>

      </div>

    </section>
  );
}