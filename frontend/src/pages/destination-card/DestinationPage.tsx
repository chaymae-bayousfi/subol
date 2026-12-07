import DestinationFilters from "../explore/components/DestinationFilters";
import DestinationCard from "./cardsOfDestinations";
import { useEffect, useState } from "react"
import { useLocation } from "react-router-dom";
import { ChevronDown} from "lucide-react"
import CreateDestinationPage from "../create-destination/CreateDestinationPage";
import { useAuth } from "@/context/useAuth"

function Destinationpage(){
    
    const { accessToken }= useAuth();
    const [currentPage, setCurrentPage] = useState(1);
    const itemsPerPage = 6;
    const[destination, setDestination] = useState("");
    const[activity, setActivity] = useState("");
    const[direction, setDirection] = useState("");
    const[season, setSeason] = useState("");
    const[sortBy, setSortBy] = useState("default");
    const location = useLocation();
    const isAdmin = location.pathname.startsWith("/admin");
    const [isCreateModalOpen, setIsCreateModalOpen] = useState(false);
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
     const [selectedDestination, setSelectedDestination] = useState<
     (typeof apiDestinations)[number] | undefined > (undefined);
    const fetchDestinations =() => {
        if(!accessToken)
            return;
        fetch('http://localhost:3000/destinations',{
            headers:{authorization:`Bearer ${accessToken}`,},
        })
        .then((response) => response.json())
        .then((data) =>{
            console.log("Destinations from API:", data);
            console.log("First destination:", data[0]);
            console.log("Main image URL:", data[0]?.mainImageUrl);
            console.log("Description:", data[0]?.description);
            console.log("First destination activities:", data[0]?.activities);
            console.log("First activity:", data[0]?.activities?.[0]);
            setApiDestinations(data);
        })
        .catch((error) => console.error('Error fetcheing destinations', error));
    }
    useEffect(() => {
        fetchDestinations();
    },[accessToken]);

    const handleDeleteDestination = async(id:string) => {
        if(!window.confirm("are you sure you want to delete this destination??")){
            return;
        }
        if(!accessToken){
            alert("you must be logged in.");
            return;
        }
        try{
            const response = await fetch(
                `http://localhost:3000/destinations/${id}`,
                {
                    method:"DELETE",
                    headers:{authorization:`Bearer ${accessToken}`,},
                }
            );
            if(!response.ok){
                const data= await response.json();
                alert(data.message || "failed to delete destination.");
                return;
            }
            await fetchDestinations();
        }catch(error){
            console.error("Delete destination error:", error);
            alert("something went wrong while deleting the destination.");
        }
    };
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
    const sortedDestination = [...filterDestinations].sort((a,b) =>{
        if(sortBy === "name-asc"){
            return a.name.localeCompare(b.name);
        }
        if(sortBy == "name-desc"){
            return b.name.localeCompare(a.name);
        }
        return 0;
    });
    return (
    <>
        {isAdmin && ( 
            <div className="mb-6 flex justify-end">
                <button onClick={() => setIsCreateModalOpen(true)}
                className="rounded-2xl bg-[#b9d8b1] px-5 py-3 rounded-2xl font-semibold text-[#101311] hover:bg-[#a5c99b]"
                >
                + Add Destination
                </button>
            </div>
        )}
        <div className="relative flex justify-end mx-8 mt-6 items-center">
        <select value={sortBy}
            onChange={(e) => setSortBy(e.target.value)}
            className="appearance-none rounded-xl outline-none bg-[#191e1b] px-4 py-3 pr-12 text-whitecursor-pointer"> 
                    <option value="default"> Default order</option>
                    <option value="name-asc">Name : A - Z</option>
                    <option value="name-desc">Name : Z - A</option>
                    </select>
            <ChevronDown size={18} 
            className="pointer-events-none absolute right-3 top-1/2 -translate-y-1/2 text-white" />
            </div>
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
        <DestinationCard destinations={sortedDestination}
        onDelete={handleDeleteDestination}
        isAdmin={isAdmin}
        onEdit={(destination) => {
            setSelectedDestination(destination);
            setIsCreateModalOpen(true);
        }}
        />
        {isCreateModalOpen && (
            <CreateDestinationPage onClose={() => {setIsCreateModalOpen(false); setSelectedDestination(undefined);}}
            onCreated={fetchDestinations}
            destination={selectedDestination} />
        )}
        {filterDestinations.length === 0 && (
            <p className= "text-center text-lg font-semibold"> No destination found. Try another name</p>
        )}
    </>
    );
}
export default Destinationpage;