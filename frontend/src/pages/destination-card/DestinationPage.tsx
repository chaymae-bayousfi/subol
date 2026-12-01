import DestinationFilters from "../explore/components/DestinationFilters";
import DestinationCard from "./cardsOfDestinations";
import { useEffect, useState } from "react"


function Destinationpage(){
    
    const[destination, setDestination] = useState("");
    const[activity, setActivity] = useState("");
    const[direction, setDirection] = useState("");
    const[season, setSeason] = useState("");
    const[apiDestinations, setApiDestinations] = useState<{
        id: string;
        name: string;
        description: string;
        region: string | null;
        location: string | null;
        category: string | null;
        season: string | null;
        duration: string | null;
        difficulty: string | null;
        mainImageUrl: string | null;
        latitude: number | null;
        longitude: number | null;
        activities: string[];
    }[]>([]);
    const fetchDestinations =() => {
        fetch('http://localhost:3000/destinations')
        .then((response) => response.json())
        .then((data) =>{
            console.log("Destinationd from API:", data); 
            console.log("First destination activities:", data[0]?.activities);
            console.log("First activity:",data[0]?.activities?.[0]
);
            setApiDestinations(data);
        })
        .catch((error) => console.error('Error fetcheing destinations', error));
    }
    useEffect(() => {
        fetchDestinations();
    },[]);

    const destinationsImages = apiDestinations.map((item) => ({
        ...item,
        image: item.mainImageUrl
        ? `http://localhost:3000${item.mainImageUrl}`
        : "",
        region: item.region ?? "",
        location: item.location ?? "",
        category: item.category ?? "",
        season: item.season ?? "",
        duration: item.duration ?? "",
    }));
    const filterDestinations = destinationsImages.filter((item) => {
        console.log("ID sent to DestinationCard:", apiDestinations[0]?.id);
        return (
            (
            item.name.toLowerCase().includes(destination.toLowerCase()) ||
            (item.region ?? "").toLowerCase().includes(destination.toLowerCase()) ||
            (item.location ?? "").toLowerCase().includes(destination.toLowerCase()) ||
            (item.category ?? "").toLowerCase().includes(destination.toLowerCase()) || 
            item.activities.some((activity) =>
                activity.toLowerCase().includes(destination.toLowerCase())
                )
            )
            &&
            (
                activity === "" ||
                 item.activities.some((itemActivity) =>
                    itemActivity.toLowerCase() === activity.toLowerCase()
                )
            )
            &&
            (
                direction === "" ||
                (item.region ??"").toLowerCase() === direction.toLowerCase()
                
            )
            &&
            (
                season === "" ||
                (item.season ?? "").toLowerCase().includes(season.toLowerCase())
            )
        );
    });
    return (
    <>
        <DestinationFilters 
            destination={destination}
            setDestination={setDestination}
            activity={activity}
            setActivity={setActivity}
            direction={direction}
            setDirection={setDirection}
            season={season}
            setSeason={setSeason}
        />
        <DestinationCard destinations={filterDestinations}/>
        {filterDestinations.length === 0 && (
            <p className= "text-center text-lg font-semibold"> No destination found. Try another name</p>
        )}
    </>
    );
}
export default Destinationpage;