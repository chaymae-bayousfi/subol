
import ActivitiesCard from "./CardsOfActivities";
import { useCallback, useEffect, useState } from "react"
import ActivitiesFilters from "./ActivitiesFilters";
import { useAuth} from "@/context/useAuth";
import { ChevronDown, ChevronLeft, ChevronRight } from "lucide-react";
import CreateActivityPage from "../create-edit-activity/CreateEdiactivity";
import { toast } from "sonner";
import DeleteConfirm from "../usermanagementPage/components/deleteconfirm";


function ActivitiesPage(){
    const [search, setSearch] = useState("");
    const {accessToken, user } = useAuth();
    const [currentPage, setCurrentPage] = useState(1);
    const itemsPerPage = 9;
    const[category, setCategory] = useState("");
    const[sortBy, setSortBy] = useState("default");
    const[difficulty, setDifficulty] = useState("");
    const [isCreateModalOpen, setIsCreateModalOpen] = useState(false);
    const isAdmin = user?.role.name === "ADMIN";
    const[apiActivities, setApiActivities] = useState<{
        id: string;
        name: string;
        description: string | null;
        location: string | null;
        category: string | null;
        imageUrl: string | null;
        difficulty: string | null;
    }[]>([]);
    const [selectedActivity, setSelectedActivity] = useState<
         (typeof apiActivities)[number] | undefined > (undefined);
    const [activityToDelete, setActivityToDelete] = useState<(typeof apiActivities)[number] | null>(null)
    const fetchActivities= useCallback(() => {
        if(!accessToken)
            return;
        fetch('http://localhost:3000/activities',{
            headers:{authorization:`Bearer ${accessToken}`,},
        })
        .then((response) => response.json())
        .then((data) =>{
            console.log("Activities from API:", data); 
            setApiActivities(data);
        })
        .catch((error) => console.error('Error fetcheing activities', error));
    },[accessToken]);
    useEffect(() => {
        fetchActivities();
    },[fetchActivities]);

    const handleDeleteActivity = (id:string) => {
        const activity = apiActivities.find((item) => item.id === id);
        if(activity){
            setActivityToDelete(activity);
        }
    };

    const confirmDeleteActivity = async() => {
        if(!activityToDelete){
            return;
        }
        if(!accessToken){
            toast.error("you must be logged in.");
            setActivityToDelete(null);
            return;
        }
        try{
            const response = await fetch(
                `http://localhost:3000/activities/${activityToDelete.id}`,
                {
                    method:"DELETE",
                    headers:{authorization:`Bearer ${accessToken}`,},
                }
            );
            if(!response.ok){
                const data= await response.json();
                toast.error(data.message || "failed to delete this activity.");
                return;
            }
            toast.success("Activity deleted successfully.");
            setActivityToDelete(null);
            await fetchActivities();
        }catch(error){
            console.error("Delete activity error:", error);
            toast.error("something went wrong while deleting this activity.");
        }
    };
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
    const filterActivities = activitiesImages.filter((item) =>
    (
        item.name.toLowerCase().includes(search.toLowerCase()) ||
        item.location?.toLowerCase().includes(search.toLowerCase()) ||
        item.category?.toLowerCase().includes(search.toLowerCase()) ||
        item.description?.toLowerCase().includes(search.toLowerCase())
    )
    &&
    (
        category === "" ||
        item.category.toLowerCase() === category.toLowerCase()
    )
    &&
    (
        difficulty === "" ||
        item.difficulty.toLowerCase() === difficulty.toLowerCase()
    )
);
    const sortedActivity = [...filterActivities].sort((a,b) =>{
        if(sortBy === "name-asc"){
            return a.name.localeCompare(b.name);
        }
        if(sortBy == "name-desc"){
            return b.name.localeCompare(a.name);
        }
        return 0;
    });
    const totalPages = Math.ceil(sortedActivity.length/itemsPerPage);
    const startIndex = (currentPage -1)*itemsPerPage;
    const currentActivities = sortedActivity.slice(startIndex,startIndex+itemsPerPage);
    
    return (
    <>
        {isAdmin && ( 
            <div className="mb-6 flex justify-end">
                <button onClick={() => setIsCreateModalOpen(true)}
                className="rounded-2xl bg-[#b9d8b1] px-5 py-3 rounded-2xl font-semibold text-[#101311] hover:bg-[#a5c99b]"
                >
                + Add Activity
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
        <ActivitiesFilters
            search={search}
            setSearch={setSearch}
            category={category}
            setCategory={setCategory}
            difficulty={difficulty}
            setDifficulty={setDifficulty}
        />
        <ActivitiesCard activities={currentActivities}
        onDelete={handleDeleteActivity} 
        isAdmin={isAdmin}
        onEdit={(activity) => {
            setSelectedActivity({
                ...activity, description: activity.description ?? "",});
            setIsCreateModalOpen(true);
        }}
        />
        {totalPages > 1 && (
            <div className="flex justify-center items-center gap-3 mt-12 mb-8">
                <button onClick={() => setCurrentPage(currentPage-1)}
                disabled={currentPage === 1}
                className="flex items-center gap-2 px-5 py-3 rounded-xl BORDER BORDER-[#344b3a] text-[#b9d8b1] hover:bg-[#1c3024] transition-all duration-200 disabled:opacity-30 disabled:cursor-not allowed">
                    <ChevronLeft size={18} />
                    previous
                </button>
                <div className="px-5 py-3 rounded-xl bg-[#b9d8b1] text-[#101311] font-bold min-w-[110px] text-center">
                    {currentPage} / {totalPages}
                </div>
                <button onClick={() => setCurrentPage(currentPage+1)}
                disabled={currentPage === totalPages}
                className="flex items-center gap-2 px-5 py-3 rounded-xl border border-[#344b3a] text-[#b9d8b1] hover:bg-[#1c3024] transition-all duration-200 disabled:opacity-30 disabled:cursor-not allowed">
                    Next
                    <ChevronRight size={18} />
                </button>
            </div>
        )}
        {activityToDelete && (
            <DeleteConfirm
            title="Delete Activity"
            username={activityToDelete.name}
            error=""
            onCancel={() => setActivityToDelete(null)}
            onConfirm={confirmDeleteActivity}
            />
        )}
        {isCreateModalOpen && (
            <CreateActivityPage key={selectedActivity?.id ?? "new"} onClose={() => {setIsCreateModalOpen(false); setSelectedActivity(undefined);}}
            onCreated={fetchActivities}
            activity={selectedActivity} />
        )}
    </>
    );
}
export default ActivitiesPage;