import {useState, useEffect, useRef } from "react"
import { useAuth } from "@/context/useAuth";
import { uploadFile } from "@/components/fileUpload/fileUploadTools";
import UploadProgress from "@/components/fileUpload/fileUpload";
import { toast } from "sonner";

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
    const[name, setName]=useState(destination?.name ?? "");
    
    const[description, setDescription] = useState(destination?.description ??"");
    const[season, setSeason] = useState(destination?.season ?? "");
    const[location, setLocation] = useState(destination?.location ??"");
    const[region, setRegion] = useState(destination?.region ??"");
    const[category, setCategory] = useState(destination?.category ??"");
    const[duration, setDuration] = useState(destination?.duration ??"");
    const[difficulty, setDifficulty] = useState(destination?.difficulty ??"");
    const[error, setError] = useState("");
    const [latitude, setLatitude]= useState(destination?.latitude?.toString() ??"");
    const [longitude, setLongitude]= useState(destination?.longitude?.toString() ??"");
    const [mainImage, setMainImage] = useState<File | null>(null);
    const[galleryImages, setGalleryImages] = useState<File[]>([]);
    const[uploadProgress, setUploadProgress] = useState(0);
    const { accessToken, apiFetch, apiUpload} = useAuth();
    const [availableActivities, setAvailableActivities]= useState<ActivityOption[]>([]);
    const [selectedActivities, setSelectedActivities] = useState<string[]>(
        destination?.activities ?? []);
    const savingRef = useRef(false);
    const[isSaving, setIsSaving] = useState(false);

    useEffect(() => {
        if(!accessToken)
            return;
        
        apiFetch("/activities")
        .then((response) =>{
            if(!response.ok){
                throw new Error(`failed to fetch activities: ${response.status}`);
            }
                return response.json();
    })
        .then((data) => {
            if(Array.isArray(data)){
                setAvailableActivities(data);
                const destinationActivities = destination?.activities ?? [];
                const activityIds = data
                .filter((activity: ActivityOption) =>
                destinationActivities.includes(activity.id) || 
            destinationActivities.includes(activity.name))
            .map((activity: ActivityOption) => activity.id);
            setSelectedActivities(activityIds);
            }
        })
        .catch(() => {
            setError("could not load activities please try again");
        });
    },[accessToken, apiFetch, destination?.id]);
    
    async function handleSubmit(){
        setError("");
        if(!accessToken){
                setError("you must logged in.");
            return;
            }
        if(availableActivities.length === 0) {
            setError("please add activities first before creating a destination");
            return;
        }
        const activityIds = availableActivities
        
        .filter((activity) =>
        selectedActivities.includes(activity.id) ||
        selectedActivities.includes(activity.name)
        ).map((activity) => activity.id);
        if(activityIds.length === 0){
                setError("please select at least one a valid activity");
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
                ltd < 20 || ltd > 36.2 || 
                lgtd < -17.2 || lgtd > -1) 
            {
            setError("Please enter valid latitude and longitude values cordinates within morocco!");
            return;
            }
        }
        const allowedTypes = ["image/jpeg", "image/png", "image/webp"];
            if(mainImage && !allowedTypes.includes(mainImage.type)){
                setError("Main image must be a JPEG, PNG, or WEBP file.");
                return;
            }
            if(galleryImages.some((image) => !allowedTypes.includes(image.type))){
                setError("Gallery images must be JPEG, PNG, or WEBP files.");
                return;
            }
        const playload={
           
            name: name.trim(),
            description: description.trim(),
            region: region.trim(),
            activities: activityIds,
            ...(season.trim() && {season: season.trim() }),
            ...(latitude.trim() !== "" && {latitude: Number(latitude) }),
            ...(longitude.trim()!== "" && {longitude: Number(longitude) }),
            ...(location.trim() && {location: location.trim() }),
            ...(category.trim() && {category: category.trim() }),
            ...(duration.trim() && {duration: duration.trim() }),
            ...(difficulty.trim() && {difficulty: difficulty.trim() }),
        };
        try{
            const isEditting = Boolean(destination);
            const response = await apiFetch(isEditting?
                `/destinations/${destination!.id}`
                : "/destinations",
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
                    setError(data.message || "failed to save destination.");
                    return;
                }

                const destinationId = isEditting ? destination!.id : data.id;
                try{
                if(mainImage){
                    await uploadFile({
                        url:`/destinations/${destinationId}/main-image`,
                        file: mainImage,
                        apiUpload,
                        allowedTypes:["image/jpeg", "image/png", "image/webp"],
                        onProgress: setUploadProgress,
                    });
                }
                for(const image of galleryImages){
                    await uploadFile({
                        url:`/destinations/${destinationId}/images`,
                        file: image,
                        apiUpload,
                        allowedTypes:["image/jpeg", "image/png", "image/webp"],
                        onProgress: setUploadProgress,
                    });
                }
            }catch(error){
                const message = error instanceof Error ? error.message : "something went wrong";
               toast.error(
                    `${destination ? "Destination updated" : "Destination created"}, but image upload failed: ${message}`);
               }
                    await onCreated();
                onClose();
                }catch(error){const message = error instanceof Error ? error.message : "something went wrong";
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
            <div className="relative w-full max-w-3xl max-h-[85vh] overflow-y-auto overscroll-contain rounded-2xl bg-[#181c1a] p-4 sm:p-8 text-white">
                <div className="mb-8 flex items-center justify-between">
                <h1 className="text-xl sm:text-2xl font-bold">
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
                className="w-full rounded-lg border border-gray-700 bg-[#101311] p-3 text-white outline-none focus:border-[#b9d8b1]"/>
                </div>
                <div>
                <label className="mb-2 block text-sm text-gray-300">
                    Description
                </label>
                <input type="text"
                value={description}
                onChange={(e) => setDescription(e.target.value)}
                placeholder="Descripe this destination ..."
                className="w-full rounded-lg border border-gray-700 bg-[#101311] p-3 text-white outline-none focus:border-[#b9d8b1]"
                />
                </div>
                <div>
                <label className="mb-2 block text-sm text-gray-300">
                    Season
                </label>
                
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                {[
                ["SPRING" ,"Spring"],
                ["SUMMER" ,"Summer"],
                ["AUTUMN" ,"Autumn"],
                ["WINTER" ,"Winter"],

            ].map(([value, label]) => (
                <button key={value}
                type="button"
                onClick={() => setSeason(value)}
                className={`rounded-lg border p-3 text-sm text-left ${season === value 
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
                <input type="text"
                value={category}
                onChange={(e) => setCategory(e.target.value)}
                placeholder="Exemple: Mountain Escape, Desert, Beach..."
                className="w-full rounded-lg border border-gray-700 bg-[#101311] p-3 text-white outline-none focus:border-[#b9d8b1]"
                />
            </div>
             <div>
                <label className="mb-2 block text-sm text-gray-300">
                    Region
                </label>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                    {[
                    ["TANGER_TETOUAN_ALHOCEIMA", "Tanger-Tetouan-Al Hoceima"],
                    ["ORIENTAL", "Oriental"],
                    ["FES_MEKNES", "Fes-Meknes"],
                    ["RABAT_SALE_KENITRA", "Rabat-Sale-Kenitra"],
                    ["BENI_MELLAAL_KHENIFRA", "Beni Mellal-Khenifra"],
                    ["CASABLANCA_SETTAT", "Casablanca-Settat"],
                    ["MARRAKECH_SAFI", "Marrakech-Safi"],
                    ["DRAA_TAFILALET", "Draa Tafilalet"],
                    ["SOUS_MASSA", "Sous Massa"],
                    ["GUELMIM_OUED_NOUN", "Guelmim-Oued Noun"],
                    ["LAAYOUNE_SAKIA_ELHAMRA", "Laayoune-Sakia El Hamra"],
                    ["DAKHLA_OUED_ED_DHAB", "Dakhla-oued Ed Dhab"], 
                    ].map(([value, label]) => (
                        <button key={value}
                        type="button"
                        onClick={() => setRegion(value)}
                        className={`rounded-lg border p-3 text-sm text-left ${region === value 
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
                placeholder="location of the destination"
                className="w-full rounded-lg border border-gray-700 bg-[#101311] p-3 text-white outline-none focus:border-[#b9d8b1]"
                />
            </div>
            <div>
                <label className="mb-2 block text-sm text-gray-300">
                    Difficulty
                </label>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                    {[
                ["BEGINNER", "Beginner"],
                ["INTERMEDIATE", "Intermediate"],
                ["EXPERT", "expert"],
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
                    Available Activities
                </label>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 rounded-lg border border-gray-700 bg-[#101311] p-4">
                    {availableActivities.map((activity) => (
                        <label key={activity.id}
                        className="flex min-w-0 items-center gap-2 text-white">
                            <input type="checkbox"
                            checked={selectedActivities.includes(activity.id)}
                            onChange={(e) => {
                                if(e.target.checked) {
                                    setSelectedActivities((previous) => 
                                        previous.includes(activity.id) ? previous: [...previous, activity.id]
                                    );
                                }else{
                                    setSelectedActivities((previous) =>
                                       previous.filter((id) => id !== activity.id) 
                                    );
                                }
                    }}
                    className="accent-[#b9d8b1]"
                    />
                    <span className="break-words"> {activity.name} </span>
                        </label>
                    ))}
                    {availableActivities.length === 0 && (
                        <p className= "text-gray-400 col-span-2">
                            No Activities available. please add activities first before creating a destination.
                        </p>
                    )}
                </div>
            </div>
            <div>
                <label className="mb-2 block text-sm text-gray-300">
                    Latitude
                </label>
                <input type="number"
                step="any"
                min="20"
                max="36.2"
                value={latitude}
                onChange={(e) => setLatitude(e.target.value)}
                placeholder="The north-south position of the destination. Example: 35.23429"
                className="w-full rounded-lg border border-gray-700 bg-[#101311] p-3 text-white outline-none focus:border-[#b9d8b1]" />
            </div>
             <div>
                <label className="mb-2 block text-sm text-gray-300">
                    longitude
                </label>
                <input type="number"
                step="any"
                min="-17.2"
                max="-1"
                value={longitude}
                onChange={(e) => setLongitude(e.target.value)}
                placeholder="The east-west position of the destination. Example: -3.99099"
                className="w-full rounded-lg border border-gray-700 bg-[#101311] p-3 text-white outline-none focus:border-[#b9d8b1]" />
            </div>
            <div>
                <label className="mb-2 block text-sm text-gray-300">
                    Duration
                </label>
                <input type="text"
                value={duration}
                onChange={(e) => setDuration(e.target.value)}
                placeholder="the time can spent in this destination"
                className="w-full rounded-lg border border-gray-700 bg-[#101311] p-3 text-white outline-none focus:border-[#b9d8b1]"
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
                {uploadProgress > 0 && (
                <UploadProgress progress={uploadProgress} />
                )}
            </div>
            <button type="button"
            onClick={handleSave}
            disabled={isSaving || availableActivities.length === 0}
            className="w-full sm:w-auto rounded-lg bg-[#b9d8b1] px-6 py-3 font-semibold text-black">
                {destination ? "Save Changes" : "Create Destination"}
            </button>
            </div>
            </div>
            </div>
    );
}
export default CreateDestinationPage;