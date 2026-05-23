import { useEffect, useState } from "react";
import type { Incident } from "@/types/domain";
import { ANTANANARIVO_CENTER } from "@/services/seed";
import { TYPE_COLOR, TYPE_LABEL, SEVERITY_LABEL, STATUS_LABEL } from "@/lib/incidents";

/**
 * Leaflet must run client-side only — `window` is undefined during SSR.
 * We dynamically import everything in a useEffect and render a placeholder
 * during hydration.
 */
interface Props {
  incidents: Incident[];
  height?: string;
  onIncidentClick?: (id: string) => void;
}

export function IncidentsMap({ incidents, height = "70vh", onIncidentClick }: Props) {
  const [mounted, setMounted] = useState(false);
  const [Comps, setComps] = useState<any>(null);
  const [L, setL] = useState<any>(null);

  useEffect(() => {
    let cancelled = false;
    (async () => {
      const leaflet = await import("leaflet");
      const rl = await import("react-leaflet");
      if (cancelled) return;
      setL(leaflet);
      setComps(rl);
      setMounted(true);
    })();
    return () => { cancelled = true; };
  }, []);

  if (!mounted || !Comps || !L) {
    return (
      <div
        className="flex items-center justify-center rounded-xl border border-border bg-muted/40 text-sm text-muted-foreground"
        style={{ height }}
      >
        Chargement de la carte…
      </div>
    );
  }

  const { MapContainer, TileLayer, CircleMarker, Popup } = Comps;

  return (
    <div className="overflow-hidden rounded-xl border border-border shadow-sm" style={{ height }}>
      <MapContainer
        center={ANTANANARIVO_CENTER}
        zoom={12}
        scrollWheelZoom
        style={{ height: "100%", width: "100%" }}
      >
        <TileLayer
          attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a>'
          url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
        />
        {incidents.map((inc) => {
          const radius =
            inc.severity === "critique" ? 14 :
            inc.severity === "elevee" ? 11 :
            inc.severity === "moyenne" ? 9 : 7;
          return (
            <CircleMarker
              key={inc.id}
              center={[inc.lat, inc.lng]}
              radius={radius}
              pathOptions={{
                color: TYPE_COLOR[inc.type],
                fillColor: TYPE_COLOR[inc.type],
                fillOpacity: 0.7,
                weight: 2,
              }}
              eventHandlers={{
                click: () => onIncidentClick?.(inc.id),
              }}
            >
              <Popup>
                <div className="space-y-1">
                  <div className="font-semibold text-sm">{inc.title}</div>
                  <div className="text-xs text-muted-foreground">{inc.description}</div>
                  <div className="flex flex-wrap gap-1 pt-1 text-[10px] font-medium uppercase tracking-wide">
                    <span className="rounded bg-muted px-1.5 py-0.5">{TYPE_LABEL[inc.type]}</span>
                    <span className="rounded bg-muted px-1.5 py-0.5">{SEVERITY_LABEL[inc.severity]}</span>
                    <span className="rounded bg-muted px-1.5 py-0.5">{STATUS_LABEL[inc.status]}</span>
                  </div>
                  {inc.address && <div className="text-[11px] pt-1">📍 {inc.address}</div>}
                </div>
              </Popup>
            </CircleMarker>
          );
        })}
      </MapContainer>
    </div>
  );
}
