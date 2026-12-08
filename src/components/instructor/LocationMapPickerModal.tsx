"use client";

import { useEffect, useRef, useState } from "react";
import { createPortal } from "react-dom";

interface LeafletMap {
  setView: (center: [number, number], zoom: number) => LeafletMap;
  on: (event: string, cb: (e: { latlng: { lat: number; lng: number } }) => void) => void;
  remove: () => void;
  invalidateSize: () => void;
}

interface LeafletMarker {
  setLatLng: (coords: [number, number]) => LeafletMarker;
  getLatLng: () => { lat: number; lng: number };
  on: (event: string, cb: () => void) => void;
}

interface LeafletGlobal {
  map: (el: HTMLElement, opts?: Record<string, unknown>) => LeafletMap;
  tileLayer: (url: string, opts?: Record<string, unknown>) => { addTo: (m: LeafletMap) => void };
  marker: (coords: [number, number], opts?: Record<string, unknown>) => LeafletMarker & { addTo: (m: LeafletMap) => LeafletMarker };
}

declare global {
  interface Window {
    L?: LeafletGlobal;
  }
}

interface SearchResult {
  place_id: number;
  display_name: string;
  lat: string;
  lon: string;
}

const DEFAULT_COORDS: [number, number] = [-6.200000, 106.816666]; // Jakarta

function parseCoordsFromUrl(url?: string | null): [number, number] | null {
  if (!url) return null;
  const match = url.match(/(?:[?&](?:q|query)=|@)(-?\d+(?:\.\d+)?),(-?\d+(?:\.\d+)?)/);
  if (!match) return null;
  const lat = Number(match[1]);
  const lng = Number(match[2]);
  if (Number.isNaN(lat) || Number.isNaN(lng)) return null;
  if (lat < -90 || lat > 90 || lng < -180 || lng > 180) return null;
  return [lat, lng];
}

function loadLeafletFromCdn(): Promise<LeafletGlobal> {
  if (typeof window === "undefined") {
    return Promise.reject(new Error("Window unavailable"));
  }
  if (window.L) {
    return Promise.resolve(window.L);
  }

  return new Promise((resolve, reject) => {
    if (!document.getElementById("leaflet-cdn-css")) {
      const link = document.createElement("link");
      link.id = "leaflet-cdn-css";
      link.rel = "stylesheet";
      link.href = "https://unpkg.com/leaflet@1.9.4/dist/leaflet.css";
      document.head.appendChild(link);
    }

    const existingScript = document.getElementById("leaflet-cdn-js") as HTMLScriptElement | null;
    if (existingScript) {
      const check = setInterval(() => {
        if (window.L) {
          clearInterval(check);
          resolve(window.L);
        }
      }, 60);
      setTimeout(() => {
        clearInterval(check);
        if (!window.L) reject(new Error("Gagal memuat peta interaktif"));
      }, 10000);
      return;
    }

    const script = document.createElement("script");
    script.id = "leaflet-cdn-js";
    script.src = "https://unpkg.com/leaflet@1.9.4/dist/leaflet.js";
    script.async = true;
    script.onload = () => {
      if (window.L) resolve(window.L);
      else reject(new Error("Leaflet gagal diinisialisasi"));
    };
    script.onerror = () => reject(new Error("Gagal memuat script peta dari CDN"));
    document.body.appendChild(script);
  });
}

export function LocationMapPickerModal({
  open,
  initialUrl,
  onClose,
  onSelectLocation,
}: {
  open: boolean;
  initialUrl?: string;
  onClose: () => void;
  onSelectLocation: (payload: { mapsUrl: string; address: string; lat: number; lng: number }) => void;
}) {
  const mapContainerRef = useRef<HTMLDivElement | null>(null);
  const mapInstanceRef = useRef<LeafletMap | null>(null);
  const markerRef = useRef<LeafletMarker | null>(null);

  const [coords, setCoords] = useState<[number, number]>(
    () => parseCoordsFromUrl(initialUrl) ?? DEFAULT_COORDS
  );
  const [address, setAddress] = useState("");
  const [searchQuery, setSearchQuery] = useState("");
  const [searchResults, setSearchResults] = useState<SearchResult[]>([]);
  const [searching, setSearching] = useState(false);
  const [loadingAddress, setLoadingAddress] = useState(false);
  const [mapReady, setMapReady] = useState(false);
  const [mapError, setMapError] = useState("");
  const [locating, setLocating] = useState(false);

  async function reverseGeocode(lat: number, lng: number) {
    setLoadingAddress(true);
    try {
      const res = await fetch(
        `https://nominatim.openstreetmap.org/reverse?format=jsonv2&lat=${lat}&lon=${lng}&accept-language=id`,
        { headers: { Accept: "application/json" } }
      );
      if (res.ok) {
        const json = (await res.json()) as { display_name?: string };
        if (json.display_name) {
          setAddress(json.display_name);
        }
      }
    } catch {
      // Abaikan jika reverse geocode gagal, koordinat tetap valid
    } finally {
      setLoadingAddress(false);
    }
  }

  function updatePin(lat: number, lng: number, shouldPan = false, skipReverse = false) {
    const fixedLat = Number(lat.toFixed(6));
    const fixedLng = Number(lng.toFixed(6));
    setCoords([fixedLat, fixedLng]);
    if (markerRef.current) {
      markerRef.current.setLatLng([fixedLat, fixedLng]);
    }
    if (shouldPan && mapInstanceRef.current) {
      mapInstanceRef.current.setView([fixedLat, fixedLng], 16);
    }
    if (!skipReverse) {
      void reverseGeocode(fixedLat, fixedLng);
    }
  }

  useEffect(() => {
    if (!open) return;
    const initial = parseCoordsFromUrl(initialUrl) ?? DEFAULT_COORDS;
    setCoords(initial);
    setAddress("");
    setSearchResults([]);
    setMapError("");
    setMapReady(false);

    let cancelled = false;

    loadLeafletFromCdn()
      .then((L) => {
        if (cancelled || !mapContainerRef.current) return;

        if (mapInstanceRef.current) {
          mapInstanceRef.current.remove();
          mapInstanceRef.current = null;
        }

        const map = L.map(mapContainerRef.current, {
          center: initial,
          zoom: 15,
        });

        L.tileLayer("https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png", {
          attribution: "&copy; OpenStreetMap contributors",
          maxZoom: 19,
        }).addTo(map);

        const marker = L.marker(initial, { draggable: true }).addTo(map);

        marker.on("dragend", () => {
          const pos = marker.getLatLng();
          updatePin(pos.lat, pos.lng, false);
        });

        map.on("click", (e) => {
          updatePin(e.latlng.lat, e.latlng.lng, false);
        });

        mapInstanceRef.current = map;
        markerRef.current = marker;
        setMapReady(true);

        setTimeout(() => {
          map.invalidateSize();
        }, 120);

        if (parseCoordsFromUrl(initialUrl)) {
          void reverseGeocode(initial[0], initial[1]);
        }
      })
      .catch((err) => {
        if (!cancelled) {
          setMapError(err instanceof Error ? err.message : "Gagal membuka peta");
        }
      });

    return () => {
      cancelled = true;
      if (mapInstanceRef.current) {
        mapInstanceRef.current.remove();
        mapInstanceRef.current = null;
        markerRef.current = null;
      }
    };
  }, [open, initialUrl]);

  async function handleSearch() {
    const q = searchQuery.trim();
    if (!q) return;
    setSearching(true);
    setSearchResults([]);
    try {
      const res = await fetch(
        `https://nominatim.openstreetmap.org/search?format=json&q=${encodeURIComponent(q)}&countrycodes=id&limit=5&accept-language=id`,
        { headers: { Accept: "application/json" } }
      );
      if (res.ok) {
        const list = (await res.json()) as SearchResult[];
        setSearchResults(list);
        if (list.length > 0) {
          const first = list[0];
          const lat = Number(first.lat);
          const lng = Number(first.lon);
          setAddress(first.display_name);
          updatePin(lat, lng, true, true);
        }
      }
    } catch {
      setMapError("Gagal mencari lokasi. Coba klik langsung pada peta.");
    } finally {
      setSearching(false);
    }
  }

  function handleUseMyLocation() {
    if (!navigator.geolocation) {
      setMapError("Browser tidak mendukung deteksi lokasi GPS.");
      return;
    }
    setLocating(true);
    navigator.geolocation.getCurrentPosition(
      (pos) => {
        setLocating(false);
        updatePin(pos.coords.latitude, pos.coords.longitude, true);
      },
      () => {
        setLocating(false);
        setMapError("Tidak dapat mengakses lokasi GPS. Pastikan izin lokasi diaktifkan.");
      },
      { enableHighAccuracy: true, timeout: 8000 }
    );
  }

  if (!open || typeof document === "undefined") return null;

  const generatedMapsUrl = `https://www.google.com/maps?q=${coords[0]},${coords[1]}`;

  return createPortal(
    <div
      className="fixed inset-0 z-[10050] flex items-center justify-center bg-black/60 p-3 backdrop-blur-xs sm:p-4"
      onClick={onClose}
      role="presentation"
    >
      <div
        className="flex max-h-[92vh] w-full max-w-2xl flex-col overflow-hidden rounded-2xl border border-[#E6DED4] bg-white shadow-2xl"
        onClick={(e) => e.stopPropagation()}
        role="dialog"
        aria-modal="true"
        aria-label="Pilih Lokasi Pertemuan di Peta"
      >
        {/* Header */}
        <div className="flex items-center justify-between border-b border-zinc-100 px-5 py-3.5">
          <div>
            <h3 className="m-0 text-base font-extrabold text-[#0B2559]">
              Pilih Lokasi di Peta
            </h3>
            <p className="m-0 text-[11px] text-zinc-500">
              Cari nama tempat, klik langsung di peta, atau geser pin merah. Link Google Maps otomatis dibuat.
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="flex h-8 w-8 items-center justify-center rounded-lg text-zinc-400 hover:bg-zinc-100 hover:text-zinc-700 cursor-pointer"
            aria-label="Tutup peta"
          >
            ✕
          </button>
        </div>

        {/* Search & GPS Bar */}
        <div className="border-b border-zinc-100 bg-[#FBF6F1]/70 px-5 py-3 space-y-2">
          <div className="flex flex-col sm:flex-row gap-2">
            <div className="flex flex-1 gap-2">
              <input
                type="text"
                className="input flex-1 bg-white text-xs"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                onKeyDown={(e) => {
                  if (e.key === "Enter") {
                    e.preventDefault();
                    void handleSearch();
                  }
                }}
                placeholder="Cari lokasi (cth: Senopati Jakarta, Menteng, Dago Bandung)..."
              />
              <button
                type="button"
                onClick={() => void handleSearch()}
                disabled={searching}
                className="rounded-xl bg-[#0B2559] hover:bg-[#133882] px-3.5 py-2 text-xs font-bold text-white transition cursor-pointer shrink-0 disabled:opacity-60"
              >
                {searching ? "Mencari..." : "Cari"}
              </button>
            </div>
            <button
              type="button"
              onClick={handleUseMyLocation}
              disabled={locating}
              className="rounded-xl border border-[#E6DED4] bg-white hover:bg-[#FFF4EC] px-3 py-2 text-xs font-bold text-[#C2530A] transition cursor-pointer shrink-0"
            >
              {locating ? "Mendeteksi..." : "📍 Lokasi Saya"}
            </button>
          </div>

          {searchResults.length > 0 && (
            <div className="max-h-32 overflow-y-auto rounded-xl border border-[#E6DED4] bg-white divide-y divide-zinc-100">
              {searchResults.map((item) => (
                <button
                  key={item.place_id}
                  type="button"
                  onClick={() => {
                    const lat = Number(item.lat);
                    const lng = Number(item.lon);
                    setAddress(item.display_name);
                    updatePin(lat, lng, true, true);
                    setSearchResults([]);
                  }}
                  className="w-full px-3 py-2 text-left text-[11.5px] font-medium text-zinc-700 hover:bg-[#FBF6F1] hover:text-[#0B2559] transition cursor-pointer"
                >
                  📍 {item.display_name}
                </button>
              ))}
            </div>
          )}
        </div>

        {/* Map Canvas */}
        <div className="relative h-[300px] sm:h-[340px] w-full bg-zinc-100">
          {!mapReady && !mapError && (
            <div className="absolute inset-0 z-10 flex items-center justify-center bg-[#FBF6F1] text-xs font-bold text-[#0B2559]">
              Memuat peta interaktif...
            </div>
          )}
          {mapError && (
            <div className="absolute inset-0 z-10 flex flex-col items-center justify-center gap-2 bg-rose-50 p-4 text-center text-xs font-semibold text-rose-700">
              <span>{mapError}</span>
            </div>
          )}
          <div ref={mapContainerRef} className="h-full w-full" />
        </div>

        {/* Selected Location Info + Footer */}
        <div className="border-t border-zinc-100 bg-white px-5 py-3.5 space-y-3">
          <div className="rounded-xl border border-[#E6DED4] bg-[#FBF6F1]/70 p-3 text-xs space-y-1">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <span className="font-extrabold text-[#0B2559]">
                Titik Terpilih: {coords[0]}, {coords[1]}
              </span>
              <a
                href={generatedMapsUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="font-bold text-[#C2530A] hover:underline"
              >
                Pratinjau di Google Maps &rarr;
              </a>
            </div>
            <p className="m-0 text-[11.5px] text-zinc-600 leading-snug">
              {loadingAddress
                ? "Mengambil alamat lokasi..."
                : address || "Klik pada peta atau geser pin untuk mengambil alamat otomatis."}
            </p>
          </div>

          <div className="flex justify-end gap-2">
            <button
              type="button"
              onClick={onClose}
              className="btn btn-secondary btn-default"
            >
              Batal
            </button>
            <button
              type="button"
              onClick={() => {
                onSelectLocation({
                  mapsUrl: generatedMapsUrl,
                  address,
                  lat: coords[0],
                  lng: coords[1],
                });
                onClose();
              }}
              className="btn btn-primary btn-default"
            >
              ✓ Gunakan Lokasi Ini
            </button>
          </div>
        </div>
      </div>
    </div>,
    document.body
  );
}
