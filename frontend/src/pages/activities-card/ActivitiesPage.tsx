
import ActivitiesCard from "./CardsOfActivities";
import { useEffect, useState } from "react"
import ActivitiesFilters from "./ActivitiesFilters";
import { useLocation } from "react-router-dom";
import { useAuth } from "@/context/useAuth";
import CreateActivityPage from "../create-edit-activity/CreateEdiactivity";



function ActivitiesPage(){
    const [search, setSearch] = useState("");
    const {accessToken } = useAuth();
    const[category, setCategory] = useState("");
    const location = useLocation();
    const[difficulty, setDifficulty] = useState("");
    const [isCreateModalOpen, setIsCreateModalOpen] = useState(false);
    const isAdmin = location.pathname.startsWith("/admin");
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
    const fetchActivities=() => {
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
    }
    useEffect(() => {
        fetchActivities();
    },[accessToken]);

    const handleDeleteActivity = async(id:string) => {
        if(!window.confirm("are you sure you want to delete this activity??")){
            return;
        }
        if(!accessToken){
            alert("you must be logged in.");
            return;
        }
        try{
            const response = await fetch(
                `http://localhost:3000/activities/${id}`,
                {
                    method:"DELETE",
                    headers:{authorization:`Bearer ${accessToken}`,},
                }
            );
            if(!response.ok){
                const data= await response.json();
                alert(data.message || "failed to delete this activity.");
                return;
            }
            await fetchActivities();
        }catch(error){
            console.error("Delete activity error:", error);
            alert("something went wrong while deleting this activity.");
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
        <ActivitiesFilters
            search={search}
            setSearch={setSearch}
            category={category}
            setCategory={setCategory}
            difficulty={difficulty}
            setDifficulty={setDifficulty}
        />
        <ActivitiesCard activities={filterActivities}
        onDelete={handleDeleteActivity} 
        isAdmin={isAdmin}
        onEdit={(activity) => {
            setSelectedActivity(activity);
            setIsCreateModalOpen(true);
        }}
        />
        {isCreateModalOpen && (
            <CreateActivityPage onClose={() => {setIsCreateModalOpen(false); setSelectedActivity(undefined);}}
            onCreated={fetchActivities}
            activity={selectedActivity} />
        )}
    </>
    );
}
export default ActivitiesPage;