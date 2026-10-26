"use client";

import { useEffect, useState } from "react";
import Link from "next/link";

const announcements = [
  {
    id: 2 ,
    label: "SCHOLARSHIP EXAM",
    message: "Registration is now open for the TEJ Scholarship Examination!",
    buttonText: "Register Now",
    href: "https://www.tejinstitute.in/tsts/register",
  },
  {
    id: 3,
    label: "NEW BATCH",
    message: "Admissions are open for our upcoming batches.",
    buttonText: "Explore Courses",
    href: "/courses",
  },
  {
    id: 4 ,
    label: "TEST SERIES",
    message: "Stay prepared with our upcoming test series.",
    buttonText: "Learn More",
    href: "https://test.tejinstitute.in",
  },
  {
    id: 1,
    label: "TSTS Results Out",
    message: "Check out the latest TSTS results!",
    buttonText: "View Results",
    href: "https://www.tejinstitute.in/tsts/result",
  },
];

const ROTATION_INTERVAL = 5000;

export default function AnnouncementBar() {
  const [activeIndex, setActiveIndex] = useState(0);
  const [paused, setPaused] = useState(false);

  const announcement = announcements[activeIndex];

  function nextAnnouncement() {
    setActiveIndex((current) => (current + 1) % announcements.length);
  }

  function previousAnnouncement() {
    setActiveIndex(
      (current) =>
        (current - 1 + announcements.length) % announcements.length
    );
  }

  useEffect(() => {
    if (paused || announcements.length < 2) return;

    const timer = window.setInterval(() => {
      setActiveIndex((current) => (current + 1) % announcements.length);
    }, ROTATION_INTERVAL);

    return () => window.clearInterval(timer);
  }, [paused]);

  return (
    <section
      className="tej-announcement"
      aria-label="Institute announcements"
      onMouseEnter={() => setPaused(true)}
      onMouseLeave={() => setPaused(false)}
      onFocus={() => setPaused(true)}
      onBlur={(event) => {
        if (!event.currentTarget.contains(event.relatedTarget as Node | null)) {
          setPaused(false);
        }
      }}
    >
      <div className="tej-announcement-inner">
        <div className="tej-announcement-label">
          <span className="tej-announcement-live-dot" />
          <span>ANNOUNCEMENT</span>
        </div>

        <div
          className="tej-announcement-content"
          aria-live="polite"
          aria-atomic="true"
        >
          <span className="tej-announcement-category">
            {announcement.label}
          </span>

          <p key={announcement.id} className="tej-announcement-message">
            {announcement.message}
          </p>
        </div>

        <div className="tej-announcement-actions">
          <Link
            href={announcement.href}
            className="tej-announcement-link"
          >
            {announcement.buttonText}
            <span aria-hidden="true"> →</span>
          </Link>

          <div className="tej-announcement-controls">
            <button
              type="button"
              onClick={previousAnnouncement}
              aria-label="Previous announcement"
              className="tej-announcement-control"
            >
              ‹
            </button>

            <span className="tej-announcement-count">
              {activeIndex + 1}/{announcements.length}
            </span>

            <button
              type="button"
              onClick={nextAnnouncement}
              aria-label="Next announcement"
              className="tej-announcement-control"
            >
              ›
            </button>
          </div>
        </div>
      </div>
    </section>
  );
}
