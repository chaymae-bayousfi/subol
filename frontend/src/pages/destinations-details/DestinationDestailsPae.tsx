import { useParams, useNavigate, useLocation } from "react-router-dom";
import { useState, useEffect} from "react"
import { MapPin } from 'lucide-react';
import ActivitiesCard from "../activities-card/CardsOfActivities";
import DestinationMap from "./Map/DestinationMap";
import { useAuth } from "@/context/useAuth";


type Destination={
    name: string;
    description: string;
    id: string;
    mainImageUrl:string | null;
    location: string
    activities: string[];
    images?:{
        id: string;
        imageUrl: string;
    }[] | null;
    latitude: number | null;
    longitude: number | null;
};

type Activity={
        id: string;
        name: string;
        description: string | null;
        imageUrl: string | null;
        category: string | null;
        difficulty: string | null;
        location: string | null;
};

function DestinationDetailsPage(){

    const { id } = useParams();
    const {accessToken } = useAuth();
    const [destination, setDestination] = useState<Destination | null>(null);
    const[loadingDestinationId, setLoadingDestinationId]= useState<string | null >(null);
    const loading = loadingDestinationId != id;
    const[error, setError] = useState("");
    const navigate = useNavigate();
    const location = useLocation();
    console.log("Current URL:", window.location.pathname);
    console.log("Navigation state:", location.state);
    const[allActivities, setAllActivities] = useState<Activity[]>([]);
    useEffect(()=>{
        if(!accessToken)
            return;
        fetch("http://localhost:3000/activities",{
            headers:{authorization:`Bearer ${accessToken}`,},
        })
        .then((response) => response.json())
        .then((data) => {
            if(Array.isArray(data)){
                setAllActivities(data);
            }
            else{
                console.error("Activities API did not return an array:", data);
            }
        })
        .catch((error) => {
            console.error("Error fetching activities:", error);
        });
    }, [accessToken]);
    const destinationActivities = allActivities.filter((activity) =>
        destination?.activities?.some(
            (name) => name.toLocaleLowerCase() === activity.name.toLowerCase()
        )
    );
    console.log(id);
    useEffect(() => {
        if(!accessToken)
            return;
        fetch(`http://localhost:3000/destinations/${id}`,{
            headers:{authorization:`Bearer ${accessToken}`,},
        })
        .then((response) => {
            if(!response.ok){
                if(response.status === 404){
                    throw new Error("Destination not found");
                }
                throw new Error("Something went wrong");
            }
            return response.json();
        })
        .then((data) => {
            if(data && data.id){
                setDestination(data);
                setError("");
            }
            else{
                throw new Error("Invalid destination data");
            }
        })
        .catch((error) => {
            setError(error.message)
        })
        .finally(() => {
            setLoadingDestinationId(id ?? null);
        });
    },[id, accessToken]);
    return(
        <div className="min-h-screen bg-[#101311] px-6 py-8">
            <div className="flex items-center gap-3">
            <button onClick={() => navigate(-1)}
            className="flex items-center gap-3 bg-[#181c1a] border border-white/10 rounded-2xl px-4 py-3 text-[#F0A477] hover:bg-[#202522] transition-colors">
               ←  Back To Destinations
            </button>
            {destination && loadingDestinationId === id && (
                <button
                    onClick={() =>
                        navigate("/trips/create", {
                            state: {
                                selectedDestinationId: destination.id,
                            },
                        })
                    }
                    className="bg-[#1c3024] text-[#a8d5ba] px-6 py-3 rounded-2xl font-semibold hover:bg-[#294a35] transition-colors ml-auto"
                >
                    Add to Trip
                </button>
            )}
            </div>
            {destination && loadingDestinationId === id && (
                <div className="w-full max-w-[1700px] mx-auto mt-8 flex flex-col gap-4">
                <div className="grid grid-cols-[1.1fr_1fr] gap-4 h-[500px] min-h-0 w-full">
                {destination.mainImageUrl ? (
                <img
                src={`http://localhost:3000${destination.mainImageUrl}`}
                alt={destination.name}
                className="block w-full h-full min-h-0 object-cover rounded-3xl"
                />
                ) : (
                    <div className="w-full h-full rounded-3xl bg-[#181c1a] flex items-center justify-center text-gray-400">
                        NO main image available
                    </div>
                )}
                <div className="grid grid-cols-2 grid-rows-2 gap-5 h-full min-h-0 overflow-hidden">
                {destination.images && destination.images.length > 0 ?(
                    destination.images.map((image) => (
                <img
                key={image.id}
                src={`http://localhost:3000${image.imageUrl}`}
                alt={destination.name}
                className="block w-full h-full min-h-0 object-cover rounded-2xl"
                />
                ))
            ) : (
                <div className="col-span-2 row-span-2 flex items-center justify-center rounded-2xl bg-[#181c1a] text-gray-400">
                    No gallery images available
                </div>
            )}
                </div>
                </div>
                <div className="mt-8 bg-[#181c1a] border border-white/5 rounded-3xl p-6 space-y-5">
                <h1 className="text-2xl font-semibold text-white">
                    {destination.name}
                </h1>
                <p className="inline-flex items-center gap-2 text-l text-orange-300">
                <MapPin size={20} />
                    {destination.location}
                </p>
                <div className="border-t border-white/10 pt-5">
                <p className="text-gray-300 leading-8">
                    {destination.description}
                </p>
            </div>
            </div>
                <p className="leading-8 text-orange-300">
                    "EXPLORATION MODALITIES"
                </p>
                <p className="text-2xl font-normal text-white">
                    Activities Available at this Destination
                </p>
                        <ActivitiesCard activities={destinationActivities} />
            {destination.latitude !== null && destination.longitude !== null && (
                <div className="mt-8  bg-[#181c1a] border border-white/5 rounded-3xl p-6 space-y-5">
                    <p className="text-orange-300 tracking-widest text-2xl font-semibold">
                        Destination Location & Interactive Map
                    </p>
                <DestinationMap
                    latitude={destination.latitude}
                    longitude={destination.longitude}
                    name={destination.name}
                    />
                    </div>
            )}
                </div>

            )}
            {loading && <p className="text-white" > Loading destination ...</p>}
            {error && (
                <p className="text-red-400 text-center mt-8">
                    {error}
                </p>
            )}
        </div>

    );
}
export default DestinationDetailsPage;
