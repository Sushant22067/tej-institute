"use client";

import { useEffect, useRef, useState } from "react";
import type { Map, Marker } from "leaflet";

type Centre = {
  name: string;
  shortName: string;
  address: string;
  lat: number;
  lng: number;
};

const centres: Centre[] = [
  {
    name: "TEJ Institute — Virar",
    shortName: "Virar",
    address:
      "003, Shakti Sadan CHSL, Below Post Office, Near Railway Station, Virar West – 401303",
    lat: 19.45723147647956,
    lng: 72.81112189705782,
  },
  {
    name: "TEJ Institute — Vasai",
    shortName: "Vasai",
    address:
      "TEJ Institute,123,Shubhlaxmi shopping centre, Near vasant nagari ground, Vasai east, Maharashtra",
    lat: 19.403244,
    lng: 72.833117,
  },
];

export default function Centres() {
  const mapContainerRef =
    useRef<HTMLDivElement | null>(null);

  const mapRef =
    useRef<Map | null>(null);

  const markersRef =
    useRef<Marker[]>([]);

  /*
   * Leaflet module is stored here after
   * it is loaded in the browser.
   *
   * IMPORTANT:
   * We do NOT import Leaflet at the top
   * of the file because Next.js also
   * evaluates components on the server.
   */
  const leafletRef =
    useRef<typeof import("leaflet") | null>(null);

  const [activeCentre, setActiveCentre] =
    useState(0);

  /*
   * Initialise map once.
   */

  useEffect(() => {
    let cancelled = false;

    const initialiseMap = async () => {
      if (!mapContainerRef.current) return;

      if (mapRef.current) return;

      /*
       * Load Leaflet ONLY inside the browser.
       *
       * This fixes:
       *
       * ReferenceError:
       * window is not defined
       */

      const L = await import("leaflet");

      /*
       * If the component was unmounted
       * while Leaflet was loading, stop here.
       */

      if (cancelled) return;

      leafletRef.current = L;

      if (!mapContainerRef.current) return;

      if (mapRef.current) return;

      const map = L.map(
        mapContainerRef.current,
        {
          zoomControl: false,
          attributionControl: true,
        }
      );

      mapRef.current = map;

      /*
       * OpenStreetMap tiles.
       * No API key required.
       */

      L.tileLayer(
        "https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png",
        {
          maxZoom: 19,
          attribution:
            '&copy; <a href="https://www.openstreetmap.org/copyright" target="_blank" rel="noopener noreferrer">OpenStreetMap</a>',
        }
      ).addTo(map);

      /*
       * Add custom professional pin.
       *
       * We are intentionally NOT using
       * the TEJ logo yet.
       */

      centres.forEach((centre, index) => {
        const pin = L.divIcon({
          className:
            "tej-map-marker-wrapper",

          html: `
            <div class="tej-map-marker ${
              index === activeCentre
                ? "tej-map-marker-active"
                : ""
            }">
              <div class="tej-map-marker-dot"></div>
            </div>
          `,

          iconSize: [34, 46],

          iconAnchor: [17, 46],

          popupAnchor: [0, -42],
        });

        const marker = L.marker(
          [centre.lat, centre.lng],
          {
            icon: pin,
          }
        ).addTo(map);

        marker.bindPopup(`
          <div class="tej-map-popup">

            <div class="tej-map-popup-label">
              TEJ INSTITUTE
            </div>

            <div class="tej-map-popup-title">
              ${centre.shortName} Centre
            </div>

            <div class="tej-map-popup-address">
              ${centre.address}
            </div>

            <a
              href="https://www.google.com/maps/dir/?api=1&destination=${centre.lat},${centre.lng}"
              target="_blank"
              rel="noopener noreferrer"
              class="tej-map-popup-button"
            >
              Get Directions →
            </a>

          </div>
        `);

        marker.on("click", () => {
          setActiveCentre(index);

          map.flyTo(
            [centre.lat, centre.lng],
            15,
            {
              duration: 0.8,
            }
          );

          marker.openPopup();
        });

        markersRef.current.push(marker);
      });

      /*
       * Show both centres initially.
       */

      const bounds = L.latLngBounds(
        centres.map((centre) => [
          centre.lat,
          centre.lng,
        ])
      );

      map.fitBounds(bounds, {
        padding: [70, 70],
        maxZoom: 12,
      });

      /*
       * Custom zoom controls.
       */

      L.control
        .zoom({
          position: "bottomright",
        })
        .addTo(map);
    };

    initialiseMap();

    /*
     * Cleanup.
     */

    return () => {
      cancelled = true;

      if (mapRef.current) {
        mapRef.current.remove();
        mapRef.current = null;
      }

      markersRef.current = [];

      leafletRef.current = null;
    };
  }, []);

  /*
   * Update marker styling when
   * selected centre changes.
   */

  useEffect(() => {
    const L = leafletRef.current;

    if (!L) return;

    markersRef.current.forEach(
      (marker, index) => {
        const pin =
          L.divIcon({
            className:
              "tej-map-marker-wrapper",

            html: `
              <div class="tej-map-marker ${
                index === activeCentre
                  ? "tej-map-marker-active"
                  : ""
              }">
                <div class="tej-map-marker-dot"></div>
              </div>
            `,

            iconSize: [34, 46],

            iconAnchor: [17, 46],

            popupAnchor: [0, -42],
          });

        marker.setIcon(pin);
      }
    );
  }, [activeCentre]);

  /*
   * Select centre from card.
   */

  function selectCentre(index: number) {
    setActiveCentre(index);

    const map = mapRef.current;

    if (!map) return;

    const centre = centres[index];

    map.flyTo(
      [centre.lat, centre.lng],
      15,
      {
        duration: 0.8,
      }
    );

    markersRef.current[index]?.openPopup();
  }

  const selectedCentre =
    centres[activeCentre];

  const directionsUrl =
    `https://www.google.com/maps/dir/?api=1&destination=` +
    `${selectedCentre.lat},${selectedCentre.lng}`;

  return (
    <section
      id="centres"
      className="relative overflow-hidden bg-slate-50 px-5 py-24 sm:px-8 lg:px-12 lg:py-28"
    >

      {/* Decorative background */}

      <div className="pointer-events-none absolute inset-0">

        <div className="absolute left-[-180px] top-20 h-[360px] w-[360px] rounded-full bg-blue-100/50 blur-3xl" />

        <div className="absolute bottom-[-200px] right-[-150px] h-[420px] w-[420px] rounded-full bg-cyan-100/40 blur-3xl" />

      </div>

      <div className="relative mx-auto max-w-7xl">

        {/* ==================================================
            SECTION HEADER
        ================================================== */}

        <div className="max-w-3xl">

          <div className="flex items-center gap-3">

            <span className="h-1 w-8 rounded-full bg-blue-600" />

            <p className="text-xs font-black uppercase tracking-[0.22em] text-blue-600">
              Our Presence
            </p>

          </div>

          <h2 className="mt-5 text-4xl font-black leading-[1.03] tracking-tight text-slate-950 sm:text-5xl lg:text-[58px]">
            Find your nearest
            <br />

            <span className="text-slate-400">
              TEJ Institute centre.
            </span>
          </h2>

          <p className="mt-6 max-w-2xl text-base leading-7 text-slate-500">
            Connect with TEJ Institute at our learning
            centres in Virar and Vasai.
          </p>

        </div>

        {/* ==================================================
            MAIN GRID
        ================================================== */}

        <div className="mt-12 grid gap-8 lg:grid-cols-[380px_1fr] lg:items-stretch">

          {/* =================================================
              CENTRE LIST
          ================================================= */}

          <div className="flex flex-col">

            <div className="mb-4 flex items-center justify-between">

              <p className="text-xs font-black uppercase tracking-[0.16em] text-slate-400">
                Learning Centres
              </p>

              <span className="rounded-full bg-white px-3 py-1.5 text-[11px] font-bold text-slate-500 shadow-sm ring-1 ring-slate-200">
                2 Locations
              </span>

            </div>

            <div className="space-y-4">

              {centres.map(
                (centre, index) => {
                  const active =
                    activeCentre === index;

                  return (
                    <button
                      key={centre.shortName}
                      type="button"
                      onClick={() =>
                        selectCentre(index)
                      }
                      className={`group relative w-full overflow-hidden rounded-2xl border p-5 text-left transition-all duration-300 ${
                        active
                          ? "border-blue-200 bg-white shadow-xl shadow-blue-600/10"
                          : "border-slate-200/80 bg-white/70 hover:-translate-y-0.5 hover:border-blue-200 hover:bg-white hover:shadow-lg"
                      }`}
                    >

                      {/* Active indicator */}

                      <div
                        className={`absolute left-0 top-0 h-full w-1 transition ${
                          active
                            ? "bg-blue-600"
                            : "bg-transparent"
                        }`}
                      />

                      <div className="flex items-start justify-between gap-5">

                        <div className="min-w-0">

                          <div className="flex items-center gap-2">

                            <span
                              className={`h-2 w-2 rounded-full ${
                                active
                                  ? "bg-blue-600"
                                  : "bg-slate-300"
                              }`}
                            />

                            <p className="text-[10px] font-black uppercase tracking-[0.16em] text-slate-400">
                              TEJ Institute
                            </p>

                          </div>

                          <h3 className="mt-2 text-2xl font-black tracking-tight text-slate-950">
                            {centre.shortName}
                          </h3>

                        </div>

                        {/* Location icon */}

                        <div
                          className={`flex h-11 w-11 shrink-0 items-center justify-center rounded-xl transition ${
                            active
                              ? "bg-blue-600 text-white shadow-lg shadow-blue-600/20"
                              : "bg-slate-100 text-slate-500 group-hover:bg-blue-50 group-hover:text-blue-600"
                          }`}
                        >

                          <svg
                            viewBox="0 0 24 24"
                            className="h-5 w-5"
                            fill="none"
                            stroke="currentColor"
                            strokeWidth="2"
                          >
                            <path
                              strokeLinecap="round"
                              strokeLinejoin="round"
                              d="M12 21s7-5.25 7-11a7 7 0 10-14 0c0 5.75 7 11 7 11z"
                            />

                            <circle
                              cx="12"
                              cy="10"
                              r="2.5"
                            />

                          </svg>

                        </div>

                      </div>

                      <p className="mt-4 text-sm leading-6 text-slate-500">
                        {centre.address}
                      </p>

                      <div className="mt-5 flex items-center justify-between">

                        <span
                          className={`text-sm font-black ${
                            active
                              ? "text-blue-600"
                              : "text-slate-600 group-hover:text-blue-600"
                          }`}
                        >
                          View location
                        </span>

                        <span
                          className={`transition-transform duration-300 ${
                            active
                              ? "translate-x-1 text-blue-600"
                              : "text-slate-400 group-hover:translate-x-1 group-hover:text-blue-600"
                          }`}
                        >
                          →
                        </span>

                      </div>

                    </button>
                  );
                }
              )}

            </div>

            {/* Directions card */}

            <div className="mt-5 rounded-2xl bg-slate-950 p-5 text-white">

              <p className="text-[10px] font-black uppercase tracking-[0.18em] text-slate-400">
                Selected Centre
              </p>

              <div className="mt-2 flex items-center justify-between gap-4">

                <div>

                  <p className="text-xl font-black">
                    {selectedCentre.shortName}
                  </p>

                  <p className="mt-1 text-xs text-slate-400">
                    Open the exact location in Google Maps.
                  </p>

                </div>

                <a
                  href={directionsUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="flex h-11 shrink-0 items-center rounded-xl bg-white px-4 text-xs font-black text-slate-950 transition hover:bg-blue-50"
                >
                  Directions →
                </a>

              </div>

            </div>

          </div>

          {/* =================================================
              MAP PANEL
          ================================================= */}

          <div className="relative overflow-hidden rounded-[28px] border border-slate-200 bg-white shadow-[0_25px_70px_rgba(15,23,42,0.10)]">

            {/* Map top bar */}

            <div className="absolute left-5 right-5 top-5 z-[500] flex items-center justify-between">

              <div className="rounded-2xl border border-white/70 bg-white/90 px-4 py-3 shadow-lg backdrop-blur-xl">

                <p className="text-[10px] font-black uppercase tracking-[0.16em] text-slate-400">
                  TEJ Institute
                </p>

                <p className="mt-0.5 text-sm font-black text-slate-950">
                  Learning Centres
                </p>

              </div>

              <div className="rounded-full border border-white/70 bg-white/90 px-3.5 py-2 shadow-lg backdrop-blur-xl">

                <div className="flex items-center gap-2">

                  <span className="relative flex h-2.5 w-2.5">

                    <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-blue-400 opacity-50" />

                    <span className="relative inline-flex h-2.5 w-2.5 rounded-full bg-blue-600" />

                  </span>

                  <span className="text-[11px] font-black text-slate-600">
                    2 Centres
                  </span>

                </div>

              </div>

            </div>

            {/* Actual map */}

            <div
              ref={mapContainerRef}
              className="h-[500px] w-full lg:h-[560px]"
            />

            {/* Bottom overlay */}

            <div className="absolute bottom-5 left-5 right-5 z-[500]">

              <div className="flex flex-col gap-4 rounded-2xl border border-white/70 bg-white/95 p-4 shadow-xl backdrop-blur-xl sm:flex-row sm:items-center sm:justify-between">

                <div className="flex items-center gap-3">

                  <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-blue-50 text-blue-600">

                    <svg
                      viewBox="0 0 24 24"
                      className="h-5 w-5"
                      fill="none"
                      stroke="currentColor"
                      strokeWidth="2"
                    >
                      <path
                        strokeLinecap="round"
                        strokeLinejoin="round"
                        d="M12 21s7-5.25 7-11a7 7 0 10-14 0c0 5.75 7 11 7 11z"
                      />

                      <circle
                        cx="12"
                        cy="10"
                        r="2.5"
                      />

                    </svg>

                  </div>

                  <div>

                    <p className="text-[10px] font-black uppercase tracking-[0.15em] text-slate-400">
                      Selected Centre
                    </p>

                    <p className="mt-0.5 text-sm font-black text-slate-950">
                      TEJ Institute — {selectedCentre.shortName}
                    </p>

                  </div>

                </div>

                <a
                  href={directionsUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center justify-center rounded-xl bg-blue-600 px-5 py-3 text-xs font-black text-white shadow-lg shadow-blue-600/20 transition hover:-translate-y-0.5 hover:bg-blue-700"
                >
                  Get Directions →
                </a>

              </div>

            </div>

          </div>

        </div>

      </div>
    </section>
  );
}