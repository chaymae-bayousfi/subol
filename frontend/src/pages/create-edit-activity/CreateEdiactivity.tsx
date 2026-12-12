import {useState } from "react"
import { useAuth } from "@/context/useAuth";

type CreateActivityPageProps ={
    onClose: () => void;
    onCreated: () => void;
    activity?: ActivityToEdit;
};

type ActivityToEdit={
    id: string;
    name: string;
    description: string | null;
    category: string | null;
    location: string | null;
    difficulty: string | null;
    imageUrl: string | null;
}

function CreateActivityPage({onClose, onCreated, activity}: CreateActivityPageProps){
    const[name, setName]=useState(activity?.name ?? "");
    const[description, setDescription] = useState(activity?.description ?? "");
    const[difficulty, setDifficulty] = useState(activity?.difficulty ?? "");
    const[category, setCategory] = useState(activity?.category ?? "");
    const[location, setLocation] = useState(activity?.location ??"");
    const[error, setError] = useState("");
    const [image, setImage] = useState<File | null>(null);
    const { accessToken } = useAuth();
async function handleSubmit(){
    console.log("Access token:", accessToken);
    if(!accessToken){
            setError("you must logged in.");
        return;
        }
        
        if(!name.trim() || !description.trim()){
            setError("Name and description are required !");
            return;
        }
        if(!activity && !image){
            setError("please select a image!");
            return;
        }
    const playload={
        name: name.trim(),
        description: description.trim(),
        ...(difficulty.trim() && {difficulty: difficulty.trim() }),
        ...(category.trim() && {category: category.trim()}),
        ...(location.trim() && {location: location.trim()}),
    };
    try{
        const isEditting = Boolean(activity);
        const response = await fetch(isEditting?
            `http://localhost:3000/activities/${activity!.id}`
            : "http://localhost:3000/activities",
            {
                method: isEditting ? "PATCH" : "POST",
                headers:{
                "content-type": "application/json",
                Authorization:`Bearer ${accessToken}`,
            },
            body:JSON.stringify(playload),
        }
    );
    const data = await response.json();
    if(!response.ok){
        setError(data.message || "failed to create activity.");
        return;
    }
    const activityId = isEditting ? activity!.id : data.id;
    if(image){
        const formData = new FormData();
        formData.append("file", image);
        const imageResponse = await fetch(
            `http://localhost:3000/activities/${activityId}/image`,
            {
                method: "POST",
                headers:{
                    Authorization:`Bearer ${accessToken}`,
                },
                body:formData,
            }
        );
        if(!imageResponse.ok){
            setError("activity saved, but image upload failed!");
            return;
        }
    }
    await onCreated();
                onClose();
        }catch(error){ console.error("Create activity error:", error); }
    }
    return(
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/70 backdrop-blur-sm p-4  overflow-hidden">
            <div className="relative w-full max-w-3xl max-h-[90vh] overflow-y-auto overscroll-contain rounded-2xl bg-[#181c1a] p-8 text-white">
                <div className="mb-8 flex items-center justify-between">
                <h1 className="text-2xl font-bold">
                    {activity ? "Edit activity " : "Add New activity"}
                </h1>
                <button type="button"
                onClick={onClose}
                className="text-xl text-gray-400 hover:text-white">
                    X
                </button>
                </div>
                <div className="space-y-6">
            <div>
                <label className="mb-2 block text-sm text-gray-300">
                    Name
                </label>
                <input type="text"
                value={name}
                onChange={(e) => setName(e.target.value)}
                placeholder="the name of activity"
                className="w-full rounded-lg border border-gray-700 bg-[#101311] p-3 text-white outline-none focus:border-[#b9d8b1]"/>
                </div>
                <div>
                <label className="mb-2 block text-sm text-gray-300">
                    Description
                </label>
                <input type="text"
                value={description}
                onChange={(e) => setDescription(e.target.value)}
                placeholder="Descripe this activity ..."
                className="w-full rounded-lg border border-gray-700 g=[#101311] p-3 text-white outline-none focus:border-[#b9d8b1]"
                />
                </div>
            <div>
                <label className="mb-2 block text-sm text-gray-300">
                    Difficulty
                </label>
                <select
                value={difficulty}
                onChange={(e) => setDifficulty(e.target.value)}
                className="w-full rounded-lg border border-gray-700 g=[#101311] p-3 text-white outline-none focus:border-[#b9d8b1]"
                >
                <option value=""> Select </option>
                <option value="BEGINNER">Beginner</option>
                <option value="INTERMEDIATE">Intermediate</option>
                <option value="EXPERT">Expert</option>
            </select>
            </div>
            <div>
                <label className="mb-2 block text-sm text-gray-300">
                    Category
                </label>
                <select
                value={category}
                onChange={(e) => setCategory(e.target.value)}
                className="w-full rounded-lg border border-gray-700 g=[#101311] p-3 text-white outline-none focus:border-[#b9d8b1]"
                >
                    <option value="">Select</option>
                    <option value="WINTER_SPORTS">Winter Sports</option>
                    <option value="WATER_SPORTS">Water Sports</option>
                    <option value="RELAXATION">Relaxation</option>
                    <option value="DESERT_SPORTS">Desert Sports</option>
                    <option value="MOUNTAIN_SPORTS">Mountain Sports</option>
                </select>
            </div>
            <div>
                <label className="mb-2 block text-sm text-gray-300">
                    Location
                </label>
                <input type="text"
                value={location}
                onChange={(e) => setLocation(e.target.value)}
                placeholder="possible location for this activity ex: coastal_escape ..."
                className="w-full rounded-lg border border-gray-700 g=[#101311] p-3 text-white outline-none focus:border-[#b9d8b1]"
                />
            </div>
            <div>
                <label className="mb-2 block text-sm text-gray-300">
                    Main Image
                </label>
                <input type="file"
                accept="image/jpeg, image/png, image/webp"
                onChange={(e) => setImage(e.target.files?.[0] ?? null)}
                className="w-full rounded-lg border border-gray-700 bg-[#101311] p-3 text-white"
                />
            </div>
            {error && (
                <p className="text-red-500 text-sm">
                    {error}
                </p>
            )}
            <button type="button"
            onClick={handleSubmit}
            className="rounded-lg bg-[#b9d8b1] px-6 py-3 font-semibold text-black">
                {activity ? "Save Changes" : "Create activity"}
            </button>
            </div>
            </div>
            </div>
    );
}
export default CreateActivityPage;