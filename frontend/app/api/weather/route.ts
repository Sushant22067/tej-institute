import { NextResponse } from "next/server";

type Condition = "clear" | "partly-cloudy" | "cloudy" | "mist" | "rain" | "storm";

function mapWmoCode(code: number): { condition: Condition; label: string } {
  if (code === 0) return { condition: "clear", label: "Clear sky" };
  if (code === 1 || code === 2) {
    return { condition: "partly-cloudy", label: "Soft clouds" };
  }
  if (code === 3) return { condition: "cloudy", label: "Overcast" };
  if (code === 45 || code === 48) return { condition: "mist", label: "Hazy mist" };
  if (code >= 95) return { condition: "storm", label: "Thunderstorm" };
  if (
    (code >= 51 && code <= 67) ||
    (code >= 80 && code <= 82)
  ) {
    return { condition: "rain", label: "Light rain" };
  }
  return { condition: "partly-cloudy", label: "Calm breeze" };
}

function parseCoord(raw: string | null, fallback: number, min: number, max: number) {
  if (!raw) return fallback;
  const value = Number(raw);
  if (!Number.isFinite(value) || value < min || value > max) return fallback;
  return value;
}

export async function GET(request: Request) {
  const { searchParams } = new URL(request.url);
  const lat = parseCoord(searchParams.get("lat"), 19.076, -90, 90);
  const lon = parseCoord(searchParams.get("lon"), 72.8777, -180, 180);

  const url =
    `https://api.open-meteo.com/v1/forecast?latitude=${lat}&longitude=${lon}` +
    `&current=temperature_2m,weather_code,is_day,cloud_cover&timezone=auto`;

  try {
    const response = await fetch(url, { next: { revalidate: 900 } });
    if (!response.ok) {
      throw new Error(`Open-Meteo status ${response.status}`);
    }

    const payload = await response.json();
    const current = payload?.current;
    const code = Number(current?.weather_code ?? 1);
    const mapped = mapWmoCode(code);

    return NextResponse.json({
      ok: true,
      tempC:
        typeof current?.temperature_2m === "number"
          ? Math.round(current.temperature_2m)
          : null,
      cloudCover:
        typeof current?.cloud_cover === "number"
          ? Math.min(100, Math.max(0, Math.round(current.cloud_cover)))
          : 40,
      isDay: current?.is_day === 1,
      condition: mapped.condition,
      label: mapped.label,
    });
  } catch (error) {
    console.error("WEATHER API ERROR:", error);

    return NextResponse.json({
      ok: false,
      tempC: null,
      cloudCover: 45,
      isDay: true,
      condition: "partly-cloudy" as Condition,
      label: "Calm sky",
    });
  }
}