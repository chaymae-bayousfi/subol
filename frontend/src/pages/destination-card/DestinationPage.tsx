import DestinationFilters from "../explore/components/DestinationFilters";
import DestinationCard from "./cardsOfDestinations";
import { useEffect, useState, useCallback} from "react";
import { ChevronDown, ChevronLeft, ChevronRight} from "lucide-react"
import CreateDestinationPage from "../create-destination/CreateDestinationPage";
import { useAuth } from "@/context/useAuth";
import DeleteConfirm from "../usermanagementPage/components/deleteconfirm";
import { toast } from "sonner";



function Destinationpage(){
    
    const { accessToken, user }= useAuth();
    const [currentPage, setCurrentPage] = useState(1);
    const itemsPerPage = 6;
    const [totalPages, setTotalPages] = useState(1);
    const[destination, setDestination] = useState("");
    const[activity, setActivity] = useState("");
    const[region, setRegion] = useState("");
    const[season, setSeason] = useState("");
    const[sortBy, setSortBy] = useState("default");
    const isAdmin = user?.role.name === "ADMIN";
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
    const[activitiesList, setActivitiesList] = useState<{id: string; name:string;}[]>([]);
    const [destinationToDelete, setDestinationToDelete] = useState<(typeof apiDestinations)[number] | null>(null)
     const fetchDestinations = useCallback(() => {
        if(!accessToken)
            return;
        const params = new URLSearchParams({
            page: String(currentPage),
            limit: String(itemsPerPage),
        });
        if(destination.trim())
            params.set("search", destination);
        if(activity.trim())
            params.set("activity", activity);
        if(region.trim())
            params.set("region", region);
        if(season.trim())
            params.set("season", season);
        if(sortBy !== "default")
            params.set("sortBy", sortBy);
        fetch(`http://localhost:3000/destinations?${params.toString()}`,{
            headers:{authorization:`Bearer ${accessToken}`,},
        })
        .then((response) => response.json())
        .then((data) =>{
            console.log("Destinations from API:", data.data);
            console.log("First destination:", data.data[0]);
            console.log("Main image URL:", data.data[0]?.mainImageUrl);
            console.log("Description:", data.data[0]?.description);
            console.log("First destination activities:", data.data[0]?.activities);
            console.log("First activity:", data.data[0]?.activities?.[0]);
            setApiDestinations(data.data);
            setTotalPages(data.totalPages);
        })
        .catch((error) => console.error('Error fetcheing destinations', error));
    },[accessToken, currentPage,destination,itemsPerPage,activity, region, season,sortBy]);
    useEffect(() => {
        if(!accessToken)
            return;
        fetch('http://localhost:3000/activities',{
            headers:{authorization:`Bearer ${accessToken}`,},
        })
        .then((response) => response.json())
        .then((data) => {
            console.log("Activities from API: ", data);
            setActivitiesList(data);
        })
        .catch((error) => console.error('Error fetching Activities', error));
    },[accessToken]);
    useEffect(() => {
        fetchDestinations();
    },[fetchDestinations]);
    //useEffect(() => {
    //    setCurrentPage(1);
    //},[destination, activity, region, season, sortBy]);

    const handleDeleteDestination = (id:string) => {
        const destination = apiDestinations.find((item) => item.id === id);
        if(destination){
            setDestinationToDelete(destination);
        }
    };
    const confirmDeleteDestination = async() => {
        if(!destinationToDelete){
            return;
        }
        if(!accessToken){
            toast.error("you must be logged in.");
            setDestinationToDelete(null);
            return;
        }
        try{
            const response = await fetch(
                `http://localhost:3000/destinations/${destinationToDelete.id}`,
                {
                    method:"DELETE",
                    headers:{authorization:`Bearer ${accessToken}`,},
                }
            );
            if(!response.ok){
                const data= await response.json();
                toast.error(data.message || "failed to delete destination.");
                return;
            }
            toast.success("Destination deleted successfully");
            setDestinationToDelete(null);
            await fetchDestinations();
        }catch(error){
            console.error("Delete destination error:", error);
            toast.error("something went wrong while deleting the destination.");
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
            onChange={(e) => {
                setSortBy(e.target.value);
                setCurrentPage(1);
            }}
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
            setDestination={(value) =>{
                setDestination(value);
                setCurrentPage(1);
            }}
            activity={activity}
            setActivity={(value)=>{
                setActivity(value);
                setCurrentPage(1);
            }}
            region={region}
            setRegion={(value) =>{
                setRegion(value);
                setCurrentPage(1);
            }}
            season={season}
            setSeason={(value) => {
                setSeason(value);
                setCurrentPage(1);
            }}
            activities={activitiesList}
        />
        <DestinationCard destinations={destinationsImages}
        onDelete={handleDeleteDestination}
        isAdmin={isAdmin}
        onEdit={(destination) => {
            setSelectedDestination(destination);
            setIsCreateModalOpen(true);
        }}
        />
        {totalPages > 1 && (
            <div className="flex justify-center items-center gap-3 mt-12 mb-8">
                <button onClick={() => setCurrentPage(currentPage-1)}
                disabled={currentPage === 1}
                className="flex items-center gap-2 px-5 py-3 rounded-xl border border-[#344b3a] text-[#b9d8b1] hover:bg-[#1c3024] transition-all duration-200 disabled:opacity-30 disabled:cursor-not-allowed">
                    <ChevronLeft size={18} />
                    previous
                </button>
                <div className="px-5 py-3 rounded-xl bg-[#b9d8b1] text-[#101311] font-bold min-w-[110px] text-center">
                    {currentPage} / {totalPages}
                </div>
                <button onClick={() => setCurrentPage(currentPage+1)}
                disabled={currentPage === totalPages}
                className="flex items-center gap-2 px-5 py-3 rounded-xl border border-[#344b3a] text-[#b9d8b1] hover:bg-[#1c3024] transition-all duration-200 disabled:opacity-30 disabled:cursor-not-allowed">
                    Next
                    <ChevronRight size={18} />
                </button>
            </div>
        )}
        {destinationToDelete && (
            <DeleteConfirm
            title="Delete Destination"
            username={destinationToDelete.name}
            error=""
            onCancel={() => setDestinationToDelete(null)}
            onConfirm={confirmDeleteDestination} />
        )}
        {isCreateModalOpen && (
            <CreateDestinationPage onClose={() => {setIsCreateModalOpen(false); setSelectedDestination(undefined);}}
            onCreated={fetchDestinations}
            destination={selectedDestination} />
        )}
        {apiDestinations.length === 0 && (
            <p className= "text-center text-lg font-semibold"> 
            {destination || activity || region || season
            ? "No destination found. Try changing your search"
            : "No destination available yet"}
            </p>
        )}
    </>
    );
}
export default Destinationpage;