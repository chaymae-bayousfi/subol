import {useState, useRef } from "react"
import { useAuth } from "@/context/useAuth";
import { uploadFile } from "@/components/fileUpload/fileUploadTools";
import UploadProgress from "@/components/fileUpload/fileUpload";
import { toast } from "sonner";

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
    const { apiFetch, apiUpload } = useAuth();
    const[name, setName]=useState(activity?.name ?? "");
    const[description, setDescription] = useState(activity?.description ?? "");
    const[difficulty, setDifficulty] = useState(activity?.difficulty ?? "");
    const[category, setCategory] = useState(activity?.category ?? "");
    const[location, setLocation] = useState(activity?.location ??"");
    const[uploadProgress, setUploadProgress] = useState(0);
    const[error, setError] = useState("");
    const [image, setImage] = useState<File | null>(null);
    const { accessToken } = useAuth();
    const savingRef = useRef(false);
    const[isSaving, setIsSaving] = useState(false);
    async function handleSubmit(){
        setError("");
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
        const allowedTypes = ["image/jpeg", "image/png", "image/webp"];
        if(image && !allowedTypes.includes(image.type)){
            setError("Image must be a JPEG, PNG, or WEBP file.");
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
        const response = await apiFetch(isEditting?
            `/activities/${activity!.id}`
            : "/activities",
            {
                method: isEditting ? "PATCH" : "POST",
                headers:{
                "content-type": "application/json",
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
    try{
    if(image){
        await uploadFile({
        url:`/activities/${activityId}/image`,
        file: image,
        apiUpload,
        allowedTypes:["image/jpeg", "image/png", "image/webp"],
        onProgress: setUploadProgress,
        });
    }
    }catch(error){
        const message = error instanceof Error ? error.message : "something went wrong";
        toast.error(`${activity ? "activity updated" : "activity created"}, but image upload failed: ${message}`);
    }
    await onCreated();
    onClose();
        }catch(error){ 
            const message = error instanceof Error ? error.message : "something went wrong";
                setError(message);
        }
}
    async function handleSave(){
        if(savingRef.current)
            return;
        savingRef.current = true;
        setIsSaving(true);
        try{
            await handleSubmit();
        }finally{
            savingRef.current = false;
            setIsSaving(false);
        }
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
                className="w-full rounded-lg border border-gray-700 bg-[#101311] p-3 text-white outline-none focus:border-[#b9d8b1]"
                />
                </div>
            <div>
                <label className="mb-2 block text-sm text-gray-300">
                    Difficulty
                </label>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                    {[
                ["BEGINNER","Beginner"],
                ["INTERMEDIATE","Intermediate"],
                ["EXPERT","Expert"],
            ].map(([value, label]) => (
                        <button key={value}
                        type="button"
                        onClick={() => setDifficulty(value)}
                        className={`rounded-lg border p-3 text-sm text-left ${difficulty === value 
                            ? "border-[#b9d8b1] bg-[#29352b] text-[#b9d8b1]"
                            :"border-gray-700 bg-[#101311] text-white"
                        }`} >
                            {label}
                        </button>
                    ))}
            </div>
            </div>
            <div>
                <label className="mb-2 block text-sm text-gray-300">
                    Category
                </label>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                    {[
                    ["WINTER_SPORTS", "Winter Sports"],
                    ["WATER_SPORTS", "Water Sports"],
                    ["RELAXATION", "Relaxation"],
                    ["DESERT_SPORTS", "Desert Sports"],
                    ["MOUNTAIN_SPORTS", "Mountain Sports"],
                ].map(([value, label]) => (
                    <button key={value}
                    type="button"
                    onClick={() => setCategory(value)}
                    className={`rounded-lg border p-3 text-sm text-left ${category === value 
                        ? "border-[#b9d8b1] bg-[#29352b] text-[#b9d8b1]"
                        :"border-gray-700 bg-[#101311] text-white"
                    }`} >
                        {label}
                    </button>
                ))}
            </div>
            </div>
            <div>
                <label className="mb-2 block text-sm text-gray-300">
                    Location
                </label>
                <input type="text"
                value={location}
                onChange={(e) => setLocation(e.target.value)}
                placeholder="possible location for this activity ex: coastal_escape ..."
                className="w-full rounded-lg border border-gray-700 bg-[#101311] p-3 text-white outline-none focus:border-[#b9d8b1]"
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
            {uploadProgress > 0 && (
            <UploadProgress progress={uploadProgress} />
            )}
            {error && (
                <p className="text-red-500 text-sm">
                    {error}
                </p>
            )}
            <button type="button"
            onClick={handleSave}
            disabled={isSaving }
            className="rounded-lg bg-[#b9d8b1] px-6 py-3 font-semibold text-black">
                {activity ? "Save Changes" : "Create activity"}
            </button>
            </div>
            </div>
            </div>
    );
}
export default CreateActivityPage;