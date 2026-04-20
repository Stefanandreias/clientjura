// lib/geo/detect-city.ts
const FALLBACK_CITY = "Wien";

export async function detectCityClient(): Promise<string> {
  try {
    // Folosim ipapi.co (HTTPS) - stabil și sigur pentru browser
    const response = await fetch("https://ipapi.co/json/");
    if (response.ok) {
      const data = await response.json();
      if (data.city) return data.city;
    }
  } catch (error) {
    console.warn("[detectCity] Geolocația a eșuat, fallback la Wien:", error);
  }
  return FALLBACK_CITY;
}