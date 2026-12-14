import { MapPin } from 'lucide-react';
import { Link } from "react-router-dom";


type ActivityCardProps={
    canEdit?: boolean;
    canDelete?: boolean;
    activities: {
        id: string;
        name: string;
        description: string;
        image: string | null;
        category: string;
        difficulty: string;
        location: string;
    }[];
    onEdit?:(activity:ActivityCardProps["activities"][number]) => void;
    onDelete?: (activityID: string) => void;
};

function ActivitiesCard({activities, canEdit=false,canDelete = false, onEdit, onDelete}:ActivityCardProps){
    return(
        <section className="mt-6 mx-8" >
            <div className="flex items-center justify-between mx-3 mb-4">
            <h1 className="font-bold leading-tight md:text-3xl mx-3 mb-4">
                Curated Expedition Activities 
            </h1>
             <Link to="/activities" className="text-[#b9d8b1] hover:text-white text-sm font-semibold">
                View All Activities →
            </Link>
            </div>
            <div className="grid grid-cols-1 md:grid-cols-3 xl:grid-cols-3 gap-6">
                {activities.map((activity) => (
                <div key={activity.name} className="w-full min-w-0 overflow-hidden rounded-3xl bg-[#181c1a] border border-white/5 pb-5">
                <div className="relative h-[240px] w-full bg-cover bg-center flex flex-col justify-between p-4"
            style={{backgroundImage:`url(${activity.image})`}}>
        <div className="absolute inset-0 bg-gradient-to-t from-black/60 to-transparent"></div>
        <div className="relative z-10 flex flex-wrap items-center gap-1">
        <span className="rounded-md bg-[#202322]/95 px-3 py-1 text-[11px] font-medium tracking-wider text-white uppercase">
            {activity.category}
        </span>

        {/*<span className="rounded-md bg-orange-500/80 px-3 py-1 text-[10px] font-medium tracking-wider text-orange-100 uppercase"></span>*/}
        <span className="rounded-md bg-orange-500/80 px-3 py-1 text-[10px] font-medium tracking-wider text-orange-100 uppercase">
        {activity.difficulty}
        </span>
        </div>
        </div>
        <div className="mt-3 inline-flex items-center gap-2 px-3 py-1.5 text-xs text-orange-300">
        <MapPin size={14} />
        {activity.location}
        </div>
        <h2 className="mx-4 mt-1 text-xl font-semibold leading-tight text-white">
        {activity.name}
        </h2>
        {(canEdit || canDelete) && (
            <div className="mx-4 mt-3">
                {canEdit && (
                <button onClick={() => onEdit?.(activity)}
                className="rounded-lg bg-[#b9d8b1] px-4 py-2 text-sm font-semibold text-[#101311] hover:bg-[#a5c99b]">
                    Edit
                </button>
                )}
                {canDelete && (
                    <button onClick={() => onDelete?.(activity.id)}
                    className="rounded-lg bg-red-500/20 px-4 py-2 text-sm font-semibold text-red-300 hover:bg-red-500/30">
                        Delete
                    </button> 
                )}   
                    </div>
        )}
        <p className="mx-4 mt-2 mb-4 text-sm leading-6 text-white/90">
        {activity.description}
        </p>
        </div>
            ))}
            </div>
        </section>
    )

}
export default ActivitiesCard;

