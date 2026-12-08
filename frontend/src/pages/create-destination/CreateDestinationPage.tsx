import {useState, useEffect } from "react"
import { useAuth } from "@/context/useAuth";

type CreateDestinationPageProps ={
    onClose: () => void;
    onCreated: () => void;
    destination?: DestinationToEdit;
};
type ActivityOption={
        id:string;
        name:string;
    };
    type DestinationToEdit={
        id: string;
        name: string;
        description: string;
        region: string | null;
        location: string | null;
        category: string | null;
        season: string | null;
        duration: string | null;
        difficulty: string | null;
        latitude: number | null;
        longitude: number | null;
        mainImageUrl: string | null;
        activities: string [];
    }

function CreateDestinationPage({onClose, onCreated, destination}: CreateDestinationPageProps){
    const[name, setName]=useState("");
    const[description, setDescription] = useState("");
    const[season, setSeason] = useState("");
    const[location, setLocation] = useState("");
    const[region, setRegion] = useState("");
    const[category, setCategory] = useState("");
    const[duration, setDuration] = useState("");
    const[difficulty, setDifficulty] = useState("");
    const[error, setError] = useState("");
    const [latitude, setLatitude]= useState("");
    const [longitude, setLongitude]= useState("");
    const [mainImage, setMainImage] = useState<File | null>(null);
    const[galleryImages, setGalleryImages] = useState<File[]>([]);
    const { accessToken } = useAuth();
    const [availableActivities, setAvailableActivities]= useState<ActivityOption[]>([]);
    const [selectedActivities, setSelectActivities] = useState<string[]>([]);
    useEffect(() => {
        if(destination){
            setName(destination.name);
            setDescription(destination.description);
            setSeason(destination.season ?? "");
            setLocation(destination.location ?? "");
            setRegion(destination.region ?? "");
            setCategory(destination.category ?? "");
            setDuration(destination.duration ?? "");
            setDifficulty(destination.difficulty ?? "");
            setLatitude(destination.latitude?.toString() ?? "");
            setLongitude(destination.longitude?.toString() ?? "");
            setSelectActivities(destination.activities ?? []);
        }
    },[destination]);
    
    useEffect(() => {
        fetch("http://localhost:3000/activities")
        .then((response) => response.json())
        .then((data) => {
            if(Array.isArray(data)){
                setAvailableActivities(data);
            }
        })
        .catch((error) => console.error("Error fetching activivties:", error));
    },[]);
    async function handleSubmit(){
        console.log("Access token:", accessToken);
        console.log("User:", useAuth);
        if(!accessToken){
                setError("you must logged in.");
            return;
            }
            
            if(!name.trim() || !description.trim() || !region.trim()){
                setError("Name, description and region are required !");
                return;
            }
            if(!destination && !mainImage){
                setError("please select a main image!");
                return;
            }
            if(latitude.trim() !== "" || longitude.trim() !== ""){
                if(latitude.trim() === "" || longitude.trim() === ""){
                    setError("please enter both latitude and longitude.")
                    return;
                }
                const ltd= Number(latitude);
                const lgtd= Number(longitude);
                if(!Number.isFinite(ltd) ||
                !Number.isFinite(lgtd) || 
                ltd < -90 || lgtd > 90 || 
                lgtd < -180 || lgtd > 180) 
            {
            setError("Please enter valid latitude and longitude values !");
            return;
            }
        }
        const playload={
            name: name.trim(),
            description: description.trim(),
            region: region.trim(),
            activities: selectedActivities,
            ...(season.trim() && {season: season.trim() }),
            ...(latitude.trim() !== "" && {latitude: Number(latitude) }),
            ...(longitude.trim()!== "" && {longitude: Number(longitude) }),
            ...(location.trim() && {location: location.trim() }),
            ...(category.trim() && {category: category.trim() }),
            ...(duration.trim() && {duration: duration.trim() }),
            ...(difficulty.trim() && {difficulty: difficulty.trim().toUpperCase() }),
        };
        try{
            const isEditting = Boolean(destination);
            const response = await fetch(isEditting?
                `http://localhost:3000/destinations/${destination!.id}`
                : "http://localhost:3000/destinations",
                {
                    method: isEditting ? "Patch" : "Post",
                    headers:{
                    "content-type": "application/json",
                    Authorization:`Bearer ${accessToken}`,
                },
                body:JSON.stringify(playload),
            }
        );

                const data = await response.json();
                if(!response.ok){
                    setError(data.message || "failed to create destination.");
                    return;
                }
                const destinationId = isEditting ? destination!.id : data.id;
                if(mainImage){
                    const formData = new FormData();
                    formData.append("file", mainImage);
                    const imageResponse = await fetch(
                        `http://localhost:3000/destinations/${destinationId}/main-image`,
                        {
                            method: "Post",
                            headers:{
                                Authorization:`Bearer ${accessToken}`,
                            },
                            body:formData,
                        }
                    );
                    if(!imageResponse.ok){
                        setError("Destination saved, but image upload failed!");
                        return;
                    }
                }
                for(const image of galleryImages){
                    const formData = new FormData();
                    formData.append("file", image);
                    const imageResponse = await fetch(
                        `http://localhost:3000/destinations/${destinationId}/images`,
                        {
                            method: "Post",
                            headers:{
                                Authorization:`Bearer ${accessToken}`,
                            },
                            body: formData,
                        }
                    );
                    if(!imageResponse.ok){
                        setError(`Destination Created, but uploading ${image.name} failed!`);
                        return;
                    }
                }
                await onCreated();
                onClose();
        }catch(error){ console.error("Create destination error:", error); }
    }
    return(
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/70 backdrop-blur-sm p-4  overflow-hidden">
            <div className="relative w-full max-w-3xl max-h-[90vh] overflow-y-auto overscroll-contain rounded-2xl bg-[#181c1a] p-8 text-white">
                <div className="mb-8 flex items-center justify-between">
                <h1 className="text-2xl font-bold">
                    {destination ? "Edit Destination " : "Add New Destination"}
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
                placeholder="the name of destination"
                className="w-full rounded-lg border border-gray-700 g=[#101311] p-3 text-white online-none focus:border-[#b9d8b1]"/>
                </div>
                <div>
                <label className="mb-2 block text-sm text-gray-300">
                    Description
                </label>
                <input type="text"
                value={description}
                onChange={(e) => setDescription(e.target.value)}
                placeholder="Descripe this destination ..."
                className="w-full rounded-lg border border-gray-700 g=[#101311] p-3 text-white online-none focus:border-[#b9d8b1]"
                />
                </div>
                <div>
                <label className="mb-2 block text-sm text-gray-300">
                    Season
                </label>
                <input type="text"
                value={season}
                onChange={(e) => setSeason(e.target.value)}
                placeholder="the best season to visite this destination"
                className="w-full rounded-lg border border-gray-700 g=[#101311] p-3 text-white online-none focus:border-[#b9d8b1]"
                />
                </div>
                  <div>
                <label className="mb-2 block text-sm text-gray-300">
                    Category
                </label>
                <input type="text"
                value={category}
                onChange={(e) => setCategory(e.target.value)}
                placeholder="Exemple: Mountain Escape, Desert, Beach..."
                className="w-full rounded-lg border border-gray-700 g=[#101311] p-3 text-white online-none focus:border-[#b9d8b1]"
                />
            </div>
             <div>
                <label className="mb-2 block text-sm text-gray-300">
                    Region
                </label>
                <input type="text"
                value={region}
                onChange={(e) => setRegion(e.target.value)}
                placeholder="which region this destination"
                className="w-full rounded-lg border border-gray-700 g=[#101311] p-3 text-white online-none focus:border-[#b9d8b1]"
                />
            </div>
             <div>
                <label className="mb-2 block text-sm text-gray-300">
                    Location
                </label>
                <input type="text"
                value={location}
                onChange={(e) => setLocation(e.target.value)}
                placeholder="location of the destination"
                className="w-full rounded-lg border border-gray-700 g=[#101311] p-3 text-white online-none focus:border-[#b9d8b1]"
                />
            </div>
            <div>
                <label className="mb-2 block text-sm text-gray-300">
                    Difficulty
                </label>
                <input type="text"
                value={difficulty}
                onChange={(e) => setDifficulty(e.target.value)}
                placeholder="Exemple: Begginner, Intermediate, Expert"
                className="w-full rounded-lg border border-gray-700 g=[#101311] p-3 text-white online-none focus:border-[#b9d8b1]"
                />
            </div>
            <div>
                <label className="mb-2 block text-sm text-gray-300">
                    Available Activities
                </label>
                <div className="grid grid-cols-2 gap-3 rounded-lg border border-gray-700 bg-[#101311] p-4">
                    {availableActivities.map((activity) => (
                        <label key={activity.id}
                        className="flex items-center gap-2 text-white">
                            <input type="checkbox"
                            checked={selectedActivities.includes(activity.name)}
                            onChange={(e) => {
                                if(e.target.checked) {
                                    setSelectActivities((previous) => [
                                        ...previous,
                                        activity.name
                                    ]);
                            }else{
                                setSelectActivities((previous) => 
                                    previous.filter((name) => name !== activity.name)
                            );
                        }
                    }}
                    className="accent-[#b9d8b1]"
                    />
                    {activity.name}
                        </label>
                    ))}
                    {availableActivities.length === 0 && (
                        <p className= "text-gray-400 col-span-2">
                            No Activities available.
                        </p>
                    )}
                </div>
            </div>
            <div>
                <label className="mb-2 block text-sm text-gray-300">
                    Latitude
                </label>
                <input type="number"
                step="0.000001"
                min="-90"
                max="90"
                value={latitude}
                onChange={(e) => setLatitude(e.target.value)}
                placeholder="The north-south position of the destination. Example: 35.23429"
                className="w-full rounded-lg border border-gray-700 bg-[#101311] p-3 text-2hite outline-none focus:border-[#b9d8b1]" />
            </div>
             <div>
                <label className="mb-2 block text-sm text-gray-300">
                    longitude
                </label>
                <input type="number"
                step="0.00001"
                min="-180"
                max="180"
                value={longitude}
                onChange={(e) => setLongitude(e.target.value)}
                placeholder="The east-west position of the destination. Example: -3.99099"
                className="w-full rounded-lg border border-gray-700 bg-[#101311] p-3 text-2hite outline-none focus:border-[#b9d8b1]" />
            </div>
            <div>
                <label className="mb-2 block text-sm text-gray-300">
                    Duration
                </label>
                <input type="text"
                value={duration}
                onChange={(e) => setDuration(e.target.value)}
                placeholder="the time can spent in this destination"
                className="w-full rounded-lg border border-gray-700 g=[#101311] p-3 text-white online-none focus:border-[#b9d8b1]"
                />
            </div>
            <div>
                <label className="mb-2 block text-sm text-gray-300">
                    Main Image
                </label>
                <input type="file"
                accept="image/jpeg, image/png, image/webp"
                onChange={(e) => setMainImage(e.target.files?.[0] ?? null)}
                className="w-full rounded-lg border border-gray-700 bg-[#101311] p-3 text-white"
                />
            </div>
            {error && (
                <p className="text-red-500 text-sm">
                    {error}
                </p>
            )}
              <div>
                <label className="mb-2 block text-sm text-gray-300">
                    Photo Album
                </label>
                <input type="file"
                accept="image/jpeg, image/png, image/webp"
                multiple
                onChange={(e) => setGalleryImages(Array.from(e.target.files ?? []))}
                className="w-full rounded-lg border border-gray-700 bg-[#101311] p-3 text-white"
                />
            </div>
            <button type="button"
            onClick={handleSubmit}
            className="rounded-lg bg-[#b9d8b1] px-6 py-3 font-semibold text-black">
                {destination ? "Save Changes" : "Create Destination"}
            </button>
            </div>
            </div>
            </div>
    );
}
export default CreateDestinationPage;