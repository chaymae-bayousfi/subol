import { MapPin, Pencil,Trash2 } from 'lucide-react';
import {getImageUrl} from "@/utils/getAvatarUrl";

type ActivityCardProps={
    canEdit?:boolean;
    canDelete?:boolean;
    activities: {
        id:string;
        name: string;
        description: string | null;
        imageUrl: string | null;
        category: string | null;
        difficulty: string | null;
        location: string | null;
    }[];
    onEdit?: (activity: ActivityCardProps["activities"][number]) => void;
    onDelete?: (activityID: string) => void;
};

function ActivitiesCard({activities, canEdit= false, canDelete= false, onEdit, onDelete}:ActivityCardProps){
    const showActions = canEdit || canDelete;
    return(
        <section className="mt-6 mx-8" >

            <h1 className="font-bold leading-tight md:text-3xl mx-3 mb-4">
                Curated Expedition Activities 
            </h1>
            <div className={showActions 
            ?"grid grid-cols-1 md:grid-cols-2 2xl:grid-cols-3 gap-6"
            : "grid grid-cols-1 md:grid-cols-3 gap-6"}>
                {activities.map((activity) => (
                <div key={activity.id} className="w-full min-w-0 overflow-hidden rounded-3xl bg-[#181c1a] border border-white/5 pb-5">
                <div className="relative h-[240px] w-full bg-cover bg-center flex flex-col justify-between p-4"
            style={{backgroundImage:getImageUrl(activity.imageUrl) ? `url(${getImageUrl(activity.imageUrl)})` : undefined}}>
        <div className="absolute inset-0 bg-gradient-to-t from-black/60 to-transparent"></div>
        <div className="relative z-10 flex flex-wrap items-center gap-1">
        <span className="rounded-md bg-[#202322]/95 px-3 py-1 text-[11px] font-medium tracking-wider text-white uppercase">
            {activity.category ?? "Activity"}
        </span>

        {/*<span className="rounded-md bg-orange-500/80 px-3 py-1 text-[10px] font-medium tracking-wider text-orange-100 uppercase"></span>*/}
        <span className="rounded-md bg-orange-500/80 px-3 py-1 text-[10px] font-medium tracking-wider text-orange-100 uppercase">
        {activity.difficulty ?? "Not specified"}
        </span>
        </div>
        </div>
        <div className="mt-3 inline-flex items-center gap-2 px-3 py-1.5 text-xs text-orange-300">
        <MapPin size={14} />
        {activity.location ?? "Location not specified"}
        </div>
                <div className="mx-4 mt-1 flex flex-wrap  items-center justify-between gap-3">
        <h2 className="min-w-40 flex-1 text-xl font-semibold leading-tight text-white [overflow-wrap:anywhere]">
        {activity.name}
        </h2>
        {(canEdit || canDelete) && (
            <div className="flex shrink-0 items-center gap-2">
                {canEdit && (
                <button 
                type="button"
                onClick={() => onEdit?.(activity)}
                className="shrink-0 inline-flex items-center gap-1.5 rounded-lg border border-[#b9d8b1]/30 bg-[#b9d8b1] px-3 py-2 text-xs font-semibold text-[#101311] transition hover:bg-[#b9d8b1] hover:text-[#101311]"
                >
                    <Pencil size={14} />
                    Edit
                </button>
                )}
                {canDelete && (
                <button type="button"
                onClick={() => onDelete?.(activity.id)}
                className="inline-flex shrink-0 items-center gap-2 rounded-lg border border-red-400/30 bg-red-400/10 px-3 py-2 text-xs font-semibold text-red-300"
                >
                    <Trash2 size={14} />
                    Delete
                </button>
                )}
                </div>
        )}
                </div>
        <p className="mx-4 mt-2 mb-4 text-sm leading-6 text-white/90">
        {activity.description ?? "No description available."}
        </p>
        </div>
            ))}
            </div>
        </section>
    )

}
export default ActivitiesCard;

