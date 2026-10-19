"use client";

const WHATSAPP_NUMBER = "919270730055";
const PHONE_NUMBER = "919594533429";
const INSTAGRAM_USERNAME = "tej_institute";

export default function FloatingContact() {
  const whatsappUrl =
    `https://wa.me/${WHATSAPP_NUMBER}` +
    `?text=${encodeURIComponent(
      "Hello TEJ Institute, I would like to know more about your courses."
    )}`;

  const phoneUrl = `tel:+${PHONE_NUMBER}`;

  const instagramUrl =
    `https://www.instagram.com/${INSTAGRAM_USERNAME}/`;

  return (
    <div className="fixed right-0 top-1/2 z-[999] -translate-y-1/2">
      <div className="flex flex-col overflow-hidden rounded-l-2xl border border-r-0 border-slate-200 bg-white shadow-[0_10px_40px_rgba(15,23,42,0.15)]">

        {/* WhatsApp */}

        <a
          href={whatsappUrl}
          target="_blank"
          rel="noopener noreferrer"
          aria-label="Chat with TEJ Institute on WhatsApp"
          className="group relative flex h-[58px] w-[58px] items-center justify-center border-b border-slate-100 bg-white transition-all duration-300 hover:w-[155px] hover:bg-[#25D366]"
        >
          <svg
            viewBox="0 0 24 24"
            className="h-6 w-6 shrink-0 text-[#25D366] transition-colors duration-300 group-hover:text-white"
            fill="currentColor"
          >
            <path d="M20.52 3.48A11.83 11.83 0 0012.04 0C5.52 0 .22 5.3.22 11.82c0 2.08.54 4.11 1.56 5.9L.12 24l6.43-1.64a11.82 11.82 0 005.49 1.39h.01c6.52 0 11.82-5.3 11.82-11.82 0-3.16-1.23-6.13-3.35-8.45zM12.05 21.7h-.01a9.85 9.85 0 01-5.02-1.37l-.36-.21-3.82.97 1.02-3.72-.23-.38a9.86 9.86 0 01-1.51-5.17C2.12 6.38 6.57 1.94 12.04 1.94c2.65 0 5.14 1.03 7.03 2.92a9.88 9.88 0 012.91 7.03c0 5.47-4.45 9.91-9.93 9.91zm5.43-7.42c-.3-.15-1.77-.87-2.05-.97-.27-.1-.47-.15-.67.15-.2.3-.77.97-.94 1.17-.17.2-.35.22-.65.07-.3-.15-1.28-.47-2.44-1.5-.9-.8-1.5-1.78-1.67-2.08-.17-.3-.02-.46.13-.61.13-.13.3-.35.45-.52.15-.17.2-.3.3-.5.1-.2.05-.37-.02-.52-.07-.15-.67-1.62-.92-2.22-.24-.58-.49-.5-.67-.51h-.57c-.2 0-.52.07-.79.37-.27.3-1.04 1.02-1.04 2.49s1.07 2.89 1.22 3.09c.15.2 2.1 3.2 5.09 4.49.71.31 1.27.49 1.7.63.71.23 1.35.2 1.86.12.57-.08 1.77-.72 2.02-1.42.25-.7.25-1.3.17-1.42-.07-.12-.27-.2-.57-.35z" />
          </svg>

          <span className="absolute left-[58px] whitespace-nowrap text-sm font-black text-white opacity-0 transition-all duration-300 group-hover:left-[48px] group-hover:opacity-100">
            WhatsApp Us
          </span>
        </a>

        {/* Phone */}

        <a
          href={phoneUrl}
          aria-label="Call TEJ Institute"
          className="group relative flex h-[58px] w-[58px] items-center justify-center border-b border-slate-100 bg-white transition-all duration-300 hover:w-[155px] hover:bg-blue-600"
        >
          <svg
            viewBox="0 0 24 24"
            className="h-6 w-6 shrink-0 text-blue-600 transition-colors duration-300 group-hover:text-white"
            fill="none"
            stroke="currentColor"
            strokeWidth="2"
          >
            <path
              strokeLinecap="round"
              strokeLinejoin="round"
              d="M22 16.92v3a2 2 0 01-2.18 2A19.79 19.79 0 013.08 5.18 2 2 0 015.06 3h3a2 2 0 012 1.72c.12.9.33 1.78.62 2.63a2 2 0 01-.45 2.11L9 10.73a16 16 0 006.27 6.27l1.27-1.27a2 2 0 012.11-.45c.85.29 1.73.5 2.63.62A2 2 0 0122 16.92z"
            />
          </svg>

          <span className="absolute left-[58px] whitespace-nowrap text-sm font-black text-white opacity-0 transition-all duration-300 group-hover:left-[48px] group-hover:opacity-100">
            Call Us
          </span>
        </a>

        {/* Instagram */}

        <a
          href={instagramUrl}
          target="_blank"
          rel="noopener noreferrer"
          aria-label="Follow TEJ Institute on Instagram"
          className="group relative flex h-[58px] w-[58px] items-center justify-center bg-white transition-all duration-300 hover:w-[155px] hover:bg-slate-950"
        >
          <svg
            viewBox="0 0 24 24"
            className="h-6 w-6 shrink-0 text-slate-800 transition-colors duration-300 group-hover:text-white"
            fill="none"
            stroke="currentColor"
            strokeWidth="1.8"
          >
            <rect
              x="3"
              y="3"
              width="18"
              height="18"
              rx="5"
            />

            <circle
              cx="12"
              cy="12"
              r="4"
            />

            <circle
              cx="17.5"
              cy="6.5"
              r="1"
              fill="currentColor"
              stroke="none"
            />
          </svg>

          <span className="absolute left-[58px] whitespace-nowrap text-sm font-black text-white opacity-0 transition-all duration-300 group-hover:left-[48px] group-hover:opacity-100">
            Follow Instagram
          </span>
        </a>

      </div>
    </div>
  );
}