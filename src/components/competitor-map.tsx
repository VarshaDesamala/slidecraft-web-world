import "leaflet/dist/leaflet.css";
import { Circle, CircleMarker, MapContainer, Popup, TileLayer } from "react-leaflet";

import type { Shop } from "@/lib/area-analysis";

type CompetitorMapProps = {
  lat: number;
  lon: number;
  radiusMetres: number;
  shops: Shop[];
};

// Loaded only in the browser (React.lazy behind ClientOnly): Leaflet needs window.
export default function CompetitorMap({ lat, lon, radiusMetres, shops }: CompetitorMapProps) {
  return (
    <MapContainer
      key={`${lat},${lon}`}
      center={[lat, lon]}
      zoom={13}
      scrollWheelZoom={false}
      className="z-0 h-full w-full"
    >
      <TileLayer
        attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors'
        url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
      />
      <Circle center={[lat, lon]} radius={radiusMetres} pathOptions={{ className: "map-area" }} />
      {shops.map((shop) => (
        <CircleMarker
          key={shop.id}
          center={[shop.lat, shop.lon]}
          radius={7}
          pathOptions={{ className: "map-competitor" }}
        >
          <Popup>{shop.name}</Popup>
        </CircleMarker>
      ))}
    </MapContainer>
  );
}
