
import ActivitiesCard from "./CardsOfActivities";
import { useEffect, useState } from "react"
import ActivitiesFilters from "./ActivitiesFilters";

function ActivitiesPage(){
    const [search, setSearch] = useState("");
    const[category, setCategory] = useState("");
    const[difficulty, setDifficulty] = useState("");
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
        fetch('http://localhost:3000/activities')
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
        <ActivitiesFilters
            search={search}
            setSearch={setSearch}
            category={category}
            setCategory={setCategory}
            difficulty={difficulty}
            setDifficulty={setDifficulty}
        />
        <ActivitiesCard activities={filterActivities} />
    </>
    );
}
export default ActivitiesPage;