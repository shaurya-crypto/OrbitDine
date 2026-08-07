"use client";

import { useState, useEffect, useCallback } from "react";
import { MapPin, Crosshair, Loader2, Check, RefreshCw } from "lucide-react";
import { cn } from "@/lib/utils";
import toast from "react-hot-toast";

type LocationResult = {
  street: string;
  city: string;
  state: string;
  country: string;
  postalCode: string;
  fullAddress: string;
};

type LocationFetcherProps = {
  onConfirm: (data: { address: string; city: string; latitude: number; longitude: number }) => void;
  className?: string;
};

export function LocationFetcher({ onConfirm, className }: LocationFetcherProps) {
  const [coords, setCoords] = useState<{ lat: number; lng: number } | null>(null);
  const [accuracy, setAccuracy] = useState<number | null>(null);
  const [location, setLocation] = useState<LocationResult | null>(null);
  const [fetching, setFetching] = useState(false);
  const [confirmed, setConfirmed] = useState(false);
  const [manualAddress, setManualAddress] = useState("");
  const [manualCity, setManualCity] = useState("");

  const reverseGeocode = useCallback(async (lat: number, lng: number): Promise<LocationResult | null> => {
    try {
      const res = await fetch(
        `https://nominatim.openstreetmap.org/reverse?format=jsonv2&lat=${lat}&lon=${lng}&addressdetails=1&zoom=18`,
        { headers: { "Accept-Language": "en" } }
      );
      if (!res.ok) return null;
      const data = await res.json();
      const addr = data.address || {};

      const streetParts = [
        addr.house_number,
        addr.road || addr.pedestrian || addr.residential,
        addr.suburb || addr.neighbourhood || addr.quarter || addr.hamlet,
      ].filter(Boolean);
      const street = streetParts.join(" ") || data.display_name?.split(",")[0] || "";
      const city = addr.city || addr.town || addr.village || addr.municipality || addr.county || "";
      const state = addr.state || "";
      const country = addr.country || "";
      const postalCode = addr.postcode || "";

      return {
        street,
        city,
        state,
        country,
        postalCode,
        fullAddress: [street, city, state, postalCode, country].filter(Boolean).join(", "),
      };
    } catch {
      return null;
    }
  }, []);

  const fetchLocation = useCallback(async () => {
    if (!navigator.geolocation) {
      toast.error("Geolocation not supported by your browser");
      return;
    }

    setFetching(true);
    navigator.geolocation.getCurrentPosition(
      async (position) => {
        const { latitude, longitude, accuracy: acc } = position.coords;
        setCoords({ lat: latitude, lng: longitude });
        setAccuracy(acc);

        const result = await reverseGeocode(latitude, longitude);
        if (result) {
          setLocation(result);
          toast.success("Location detected!");
        } else {
          toast.success("Coordinates found. Please enter address manually.");
        }
        setFetching(false);
      },
      (error) => {
        setFetching(false);
        if (error.code === 1) {
          toast.error("Location access denied. Please enable location permissions.");
        } else if (error.code === 2) {
          toast.error("Location unavailable. Try again.");
        } else {
          toast.error("Location request timed out. Try again.");
        }
      },
      { enableHighAccuracy: true, timeout: 15000, maximumAge: 0 }
    );
  }, [reverseGeocode]);

  // Auto-fetch on mount
  useEffect(() => {
    fetchLocation();
  }, [fetchLocation]);

  const handleConfirm = () => {
    if (confirmed) return;

    if (coords && location) {
      setConfirmed(true);
      onConfirm({
        address: location.street || manualAddress,
        city: location.city || manualCity,
        latitude: coords.lat,
        longitude: coords.lng,
      });
      toast.success("Location confirmed!");
    } else if (manualAddress && manualCity) {
      setConfirmed(true);
      onConfirm({
        address: manualAddress,
        city: manualCity,
        latitude: 0,
        longitude: 0,
      });
      toast.success("Address saved!");
    } else {
      toast.error("Please fetch location or enter address manually");
    }
  };

  return (
    <div className={cn("rounded-2xl border border-border bg-card overflow-hidden", className)}>
      {/* Status Header */}
      <div className="px-4 py-3 border-b border-border flex items-center justify-between">
        <div className="flex items-center gap-2">
          <div className={cn(
            "w-8 h-8 rounded-xl flex items-center justify-center",
            confirmed ? "bg-success-muted" : fetching ? "bg-accent-muted" : "bg-white/[0.06]"
          )}>
            {confirmed ? (
              <Check className="w-4 h-4 text-success" />
            ) : fetching ? (
              <Loader2 className="w-4 h-4 animate-spin text-accent" />
            ) : (
              <MapPin className="w-4 h-4 text-muted-foreground" />
            )}
          </div>
          <div>
            <p className="text-sm font-semibold">
              {confirmed ? "Location Confirmed" : fetching ? "Detecting Location..." : "Restaurant Location"}
            </p>
            <p className="text-[11px] text-muted-foreground">
              {confirmed
                ? "Your restaurant location has been set"
                : fetching
                ? "Using GPS to find your location"
                : coords
                ? "Location detected — review below"
                : "Auto-detecting your location..."}
            </p>
          </div>
        </div>
        {!confirmed && !fetching && (
          <button
            onClick={fetchLocation}
            className="w-8 h-8 rounded-xl bg-white/[0.06] flex items-center justify-center hover:bg-white/[0.1] transition-colors"
            title="Refresh location"
          >
            <RefreshCw className="w-4 h-4 text-muted-foreground" />
          </button>
        )}
      </div>

      {/* Location Details */}
      <div className="p-4 space-y-3">
        {fetching && !coords && (
          <div className="flex flex-col items-center py-8 gap-3">
            <div className="w-16 h-16 rounded-2xl bg-accent-muted flex items-center justify-center">
              <Crosshair className="w-8 h-8 text-accent animate-pulse" />
            </div>
            <p className="text-sm text-muted-foreground text-center">
              Requesting location access...
              <br />
              <span className="text-[11px]">Please allow location when prompted</span>
            </p>
          </div>
        )}

        {coords && location && !confirmed && (
          <div className="space-y-3">
            <div className="flex items-start gap-3">
              <div className="w-9 h-9 rounded-xl bg-accent-muted flex items-center justify-center flex-shrink-0 mt-0.5">
                <MapPin className="w-4 h-4 text-accent" />
              </div>
              <div className="flex-1 min-w-0">
                <p className="text-sm font-semibold leading-snug">
                  {location.street || "Unnamed location"}
                </p>
                <p className="text-xs text-muted-foreground mt-0.5">
                  {[location.city, location.state, location.postalCode].filter(Boolean).join(", ")}
                </p>
                {location.country && (
                  <p className="text-xs text-muted-foreground">{location.country}</p>
                )}
              </div>
            </div>

            <div className="flex items-center gap-3 text-[10px] text-muted-foreground">
              <span className="flex items-center gap-1">
                <span className="w-1.5 h-1.5 rounded-full bg-accent" />
                {coords.lat.toFixed(4)}, {coords.lng.toFixed(4)}
              </span>
              {accuracy !== null && (
                <span className={cn(
                  "flex items-center gap-1 px-2 py-0.5 rounded-full font-medium",
                  accuracy < 50 ? "bg-success-muted text-success" : "bg-warning-muted text-warning"
                )}>
                  {accuracy < 50 ? "🟢" : "🟡"} ~{Math.round(accuracy)}m accuracy
                </span>
              )}
            </div>
          </div>
        )}

        {/* Manual fallback when GPS fails */}
        {!coords && !fetching && (
          <div className="space-y-3">
            <p className="text-xs text-muted-foreground">
              Could not detect location. Enter your address manually:
            </p>
            <div>
              <label className="text-xs font-medium text-muted-foreground/80 mb-1.5 block uppercase tracking-wider">
                Street Address
              </label>
              <input
                value={manualAddress}
                onChange={(e) => setManualAddress(e.target.value)}
                placeholder="123 Main Street"
                className="w-full px-4 py-2.5 rounded-xl bg-background border border-border text-sm outline-none focus:border-accent transition-colors"
              />
            </div>
            <div>
              <label className="text-xs font-medium text-muted-foreground/80 mb-1.5 block uppercase tracking-wider">
                City
              </label>
              <input
                value={manualCity}
                onChange={(e) => setManualCity(e.target.value)}
                placeholder="Mumbai"
                className="w-full px-4 py-2.5 rounded-xl bg-background border border-border text-sm outline-none focus:border-accent transition-colors"
              />
            </div>
          </div>
        )}

        {/* Confirm Button */}
        {!confirmed && (coords || manualAddress) && (
          <button
            onClick={handleConfirm}
            className="w-full py-3 rounded-xl gradient-accent text-white text-sm font-semibold hover:opacity-90 transition-all flex items-center justify-center gap-2 active:scale-[0.98]"
          >
            <Check className="w-4 h-4" /> Confirm Location
          </button>
        )}

        {confirmed && (
          <div className="w-full py-3 rounded-xl bg-success-muted text-success text-sm font-semibold flex items-center justify-center gap-2">
            <Check className="w-4 h-4" /> Location Confirmed
          </div>
        )}
      </div>
    </div>
  );
}
