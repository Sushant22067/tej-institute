const notifications = [
  [
    "Test scheduled",
    "NEET Physics Unit Test is scheduled for tomorrow at 10:00 AM.",
    "Today",
  ],
  [
    "New study material",
    "New Kinematics notes have been added to Physics.",
    "Yesterday",
  ],
  [
    "Result published",
    "Your Biology Chapter Test result is now available.",
    "03 Aug",
  ],
];

export default function NotificationsPage() {
  return (
    <div className="space-y-6">
      <div>
        <p className="text-sm font-bold text-[#075b9f]">
          Updates
        </p>

        <h1 className="mt-1 text-3xl font-black tracking-tight">
          Notifications
        </h1>

        <p className="mt-2 text-sm text-slate-500">
          Important updates from TEJ Institute.
        </p>
      </div>

      <div className="divide-y divide-slate-100 overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm">
        {notifications.map(
          ([title, body, date]) => (
            <div
              key={title}
              className="flex gap-4 p-5 md:p-6"
            >
              <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-[#eaf5fc] font-black text-[#075b9f]">
                !
              </div>

              <div className="min-w-0 flex-1">
                <div className="flex flex-col justify-between gap-1 sm:flex-row">
                  <h2 className="text-sm font-black">
                    {title}
                  </h2>

                  <span className="text-xs font-bold text-slate-400">
                    {date}
                  </span>
                </div>

                <p className="mt-1 text-sm leading-6 text-slate-500">
                  {body}
                </p>
              </div>
            </div>
          )
        )}
      </div>
    </div>
  );
}