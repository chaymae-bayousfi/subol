import ExploreHero from "./components/ExploreHero";
import DestinationFilters from "./components/DestinationFilters";
import DestinationCard from "./components/DestinationCard";
import ActivitiesCard from "./components/ActivitiesCard";
import { useEffect, useState } from "react";
import { useLocation } from "react-router-dom";
import { useAuth } from "@/context/useAuth";


function ExplorePage(){
    
    const location = useLocation();
    const {accessToken } = useAuth();
    const fromTripCreation = location.state?.fromTripCreation === true;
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
        mainImageUrl: string | null;
        activities: string[];
    }[]>([]);
    const[apiActivities, setApiActivities] = useState<{
        id: string;
        name: string;
        description: string | null;
        location: string | null;
        category: string | null;
        imageUrl: string | null;
        difficulty: string | null;
    }[]>([]);
    useEffect(() => {
        if(!accessToken)
            return;
        fetch('http://localhost:3000/destinations',{
            headers:{authorization:`Bearer ${accessToken}`,},
        })
        .then((response) => response.json())
        .then((data) =>{
            console.log("Destinationd from API:", data); 
            console.log("First destination activities:", data[0]?.activities);
            setApiDestinations(data);
        })
        .catch((error) => console.error('Error fetcheing destinations', error));
    },[]);
    useEffect(() => {
        if(!accessToken)
            return;
        fetch('http://localhost:3000/activities',{
            headers:{authorization:`Bearer ${accessToken}`,},
        })
        .then((response) => response.json())
        .then((data) =>{
            console.log("Activities from API:", data); 
            console.log("Is array?", Array.isArray(data)); 
            setApiActivities(data);
        })
        .catch((error) => console.error('Error fetcheing activities', error));
    },[]);
      const activitiesImages = apiActivities.map((item) => ({
        ...item,
        image: item.imageUrl
        ? `http://localhost:3000${item.imageUrl}`
        : "",
        difficulty: item.difficulty ?? "",
        location: item.location ?? "",
        category: item.category ?? "",
        description: item.description ?? "",
    }));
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
    const displayedDestinations = filterDestinations.slice(0, 3);
    const displayedActivitiess = activitiesImages.slice(0, 3);
    return (
    <>
        <ExploreHero />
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
        <DestinationCard destinations={displayedDestinations}
        fromTripCreation={fromTripCreation} />
        {displayedDestinations.length === 0 && (
            <p className= "text-center text-lg font-semibold"> No destination found. Try another name</p>
        )}
        <ActivitiesCard activities={displayedActivitiess}/>
    </>
    );
}
export default ExplorePage;