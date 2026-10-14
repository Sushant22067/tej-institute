import type { Metadata } from "next";
import Link from "next/link";

export const metadata: Metadata = {
  title: "Privacy Policy | TEJ Institute",
  description:
    "Learn how TEJ Institute collects, uses, stores, and protects personal information and Google Drive data.",
  robots: {
    index: true,
    follow: true,
  },
};

const sections = [
  {
    title: "1. Introduction",
    content: (
      <p>
        TEJ Institute ("we", "our", or "us") operates{" "}
        <a
          href="https://www.tejinstitute.in"
          className="text-blue-600 underline underline-offset-4"
        >
          www.tejinstitute.in
        </a>
        . This Privacy Policy explains how we collect, use, store, and protect
        information when you use our website, student and staff dashboards,
        educational resources, and related services.
      </p>
    ),
  },
  {
    title: "2. Information We Collect",
    content: (
      <>
        <p>Depending on how you use our services, we may collect:</p>
        <ul className="list-disc space-y-2 pl-6">
          <li>
            <strong>Account information:</strong> Name, mobile number, email
            address, and account credentials.
          </li>
          <li>
            <strong>Educational information:</strong> Course enrolments, student
            profiles, assignments, educational resources, and academic records.
          </li>
          <li>
            <strong>Technical information:</strong> Browser type, device
            information, IP address, and login or security activity.
          </li>
          <li>
            <strong>Uploaded content:</strong> Files and educational materials
            uploaded or shared through our website.
          </li>
        </ul>
      </>
    ),
  },
  {
    title: "3. Google Drive Access",
    content: (
      <>
        <p>
          Authorized staff members may choose files from their Google Drive
          accounts using Google Picker. Google may ask for permission before
          access is granted.
        </p>
        <ul className="list-disc space-y-2 pl-6">
          <li>
            We access Google Drive data only as permitted by the authorization
            and functionality used by our application.
          </li>
          <li>
            Files selected by staff may be uploaded to TEJ Institute&apos;s
            storage for educational and administrative purposes.
          </li>
          <li>We do not ask for or collect your Google account password.</li>
          <li>
            We do not sell Google user data or use it for advertising.
          </li>
          <li>
            We do not use Google user data for purposes unrelated to the
            features you authorize.
          </li>
          <li>
            You can revoke Google account access through your Google Account
            security settings.
          </li>
        </ul>
      </>
    ),
  },
  {
    title: "4. How We Use Information",
    content: (
      <>
        <p>We use information to:</p>
        <ul className="list-disc space-y-2 pl-6">
          <li>Create and manage student and staff accounts.</li>
          <li>Provide courses, educational content, and institute services.</li>
          <li>Manage assignments, student records, and learning resources.</li>
          <li>Process file uploads and organize educational materials.</li>
          <li>Maintain website security and prevent unauthorized access.</li>
          <li>Troubleshoot technical problems and improve our services.</li>
          <li>Send important account and service-related communications.</li>
        </ul>
      </>
    ),
  },
  {
    title: "5. Storage and Security",
    content: (
      <p>
        We use technical and organizational measures intended to protect
        information against unauthorized access, alteration, disclosure, or
        loss. Information may be stored in our application database, hosting
        infrastructure, and file-storage services used to operate TEJ Institute.
        No internet-based system can guarantee absolute security.
      </p>
    ),
  },
  {
    title: "6. Sharing of Information",
    content: (
      <p>
        We do not sell personal information. Information may be processed by
        service providers that support our operations, including website
        hosting, database hosting, email delivery, and Google services. We may
        also disclose information where required by law or reasonably necessary
        to protect our users, institute, or systems.
      </p>
    ),
  },
  {
    title: "7. Data Retention and Deletion",
    content: (
      <p>
        We retain information for as long as reasonably necessary to provide
        our services, maintain educational and administrative records, meet
        legal obligations, and protect our systems. You may contact us to
        request access to, correction of, or deletion of personal information,
        subject to applicable legal and record-retention requirements.
      </p>
    ),
  },
  {
    title: "8. Cookies and Authentication",
    content: (
      <p>
        Our website may use cookies or similar technologies to maintain login
        sessions, authenticate users, protect accounts, and support essential
        website functionality. Disabling essential cookies may prevent some
        features from working correctly.
      </p>
    ),
  },
  {
    title: "9. Children&apos;s Privacy",
    content: (
      <p>
        Our services may be used by students under the age of 18. We handle
        their personal information in accordance with applicable privacy laws
        and any required parental or guardian consent. Parents or legal
        guardians may contact us with questions or requests concerning a
        student&apos;s personal information.
      </p>
    ),
  },
  {
    title: "10. Third-Party Services",
    content: (
      <p>
        Our website may use third-party services such as Google, Vercel,
        database providers, and email-delivery services. Their processing of
        information may also be governed by their respective privacy policies
        and terms.
      </p>
    ),
  },
  {
    title: "11. Changes to This Policy",
    content: (
      <p>
        We may update this Privacy Policy when our services, technology, or
        legal requirements change. Any revised policy will be published on this
        page with an updated revision date.
      </p>
    ),
  },
  {
    title: "12. Contact Us",
    content: (
      <>
        <p>
          For privacy questions, requests, or concerns, contact TEJ Institute
          using the official contact details published on our website.
        </p>
        <p>
          Website:{" "}
          <a
            href="https://www.tejinstitute.in"
            className="text-blue-600 underline underline-offset-4"
          >
            www.tejinstitute.in
          </a>
        </p>
        <p>
          Email: tejsciencecareerinstitute@gmail.com
        </p>
      </>
    ),
  },
];

export default function PrivacyPage() {
  return (
    <main className="min-h-screen bg-slate-50 px-4 py-12 text-slate-800 sm:px-6 lg:px-8">
      <div className="mx-auto max-w-4xl">
        <header className="mb-10 rounded-2xl bg-white p-7 shadow-sm ring-1 ring-slate-200 sm:p-10">
          <Link
            href="/"
            className="text-sm font-semibold text-blue-600 hover:text-blue-800"
          >
            ← Back to TEJ Institute
          </Link>

          <p className="mt-8 text-sm font-semibold uppercase tracking-[0.2em] text-blue-600">
            TEJ Institute
          </p>

          <h1 className="mt-3 text-3xl font-bold tracking-tight text-slate-950 sm:text-4xl">
            Privacy Policy
          </h1>

          <p className="mt-4 text-sm text-slate-500">
            Last updated: October 14, 2026
          </p>

          <p className="mt-5 leading-7 text-slate-600">
            Your privacy matters to us. This policy explains how we handle
            personal information when you use TEJ Institute&apos;s website and
            educational services.
          </p>
        </header>

        <div className="rounded-2xl bg-white p-6 shadow-sm ring-1 ring-slate-200 sm:p-10">
          <nav
            aria-label="Privacy policy contents"
            className="mb-10 rounded-xl bg-slate-50 p-5"
          >
            <h2 className="mb-3 font-semibold text-slate-900">
              Contents
            </h2>
            <ol className="grid gap-2 text-sm sm:grid-cols-2">
              {sections.map((section, index) => (
                <li key={section.title}>
                  <a
                    href={`#section-${index + 1}`}
                    className="text-blue-600 hover:underline"
                  >
                    {section.title}
                  </a>
                </li>
              ))}
            </ol>
          </nav>

          <div className="space-y-9">
            {sections.map((section, index) => (
              <section
                key={section.title}
                id={`section-${index + 1}`}
                className="scroll-mt-8"
              >
                <h2 className="mb-3 text-xl font-semibold text-slate-950">
                  {section.title}
                </h2>
                <div className="space-y-3 leading-7 text-slate-600">
                  {section.content}
                </div>
              </section>
            ))}
          </div>
        </div>

        <footer className="mt-8 text-center text-sm text-slate-500">
          © {new Date().getFullYear()} TEJ Institute. All rights reserved.
        </footer>
      </div>
    </main>
  );
}