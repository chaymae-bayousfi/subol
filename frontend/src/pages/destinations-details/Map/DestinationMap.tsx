import { MapContainer, TileLayer, Marker, Popup } from "react-leaflet";
import "leaflet/dist/leaflet.css"
import L from "leaflet"
import markerIcon from "leaflet/dist/images/marker-icon.png"
import markerIcon2x from "leaflet/dist/images/marker-icon-2x.png"
import markerShadow from "leaflet/dist/images/marker-shadow.png"

const destinationMarker = L.icon({
    iconUrl: markerIcon,
    iconRetinaUrl: markerIcon2x,
    shadowUrl: markerShadow,
    iconSize: [25, 41],
    iconAnchor:[12, 41],
    popupAnchor: [1, -34],
    shadowSize: [41, 41],
})

type DestinationMapProps = {
    latitude: number;
    longitude: number;
    name: string;
};

function DestinationMap({ latitude, longitude, name}: DestinationMapProps){
    return(
        <div className="w-full h-[500px] rounded-3xl overflow-hidden">
        <MapContainer
            center={[latitude, longitude]}
            zoom={8}
            scrollWheelZoom={false}
            style={{ height:"100%", width:"100%" }}
        >
            <TileLayer 
            url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
            />
            <Marker position={[latitude, longitude]}
            icon={destinationMarker}>
                <Popup> {name} </Popup>
            </Marker>
            </MapContainer>
            </div>
    );
}
export default DestinationMap;