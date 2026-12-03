import { MapPin } from 'lucide-react';

type ActivityCardProps={
    idAdmin?:boolean;
    activities: {
        id:string;
        name: string;
        description: string | null;
        imageUrl: string | null;
        category: string | null;
        difficulty: string | null;
        location: string | null;
    }[];
    onEdit: (activity: ActivityCardProps["activities"][number]) => void;
};

function ActivitiesCard({activities}:ActivityCardProps){
    return(
        <section className="mt-6 mx-8" >

            <h1 className="font-bold leading-tight md:text-3xl mx-3 mb-4">
                Curated Expedition Activities 
            </h1>
            <div className="grid grid-cols-1 md:grid-cols-3 xl:grid-cols-3 gap-6">
                {activities.map((activity) => (
                <div key={activity.name} className="w-full min-w-0 overflow-hidden rounded-3xl bg-[#181c1a] border border-white/5 pb-5">
                <div className="relative h-[240px] w-full bg-cover bg-center flex flex-col justify-between p-4"
            style={{backgroundImage:`url(http://localhost:3000${activity.imageUrl})`}}>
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
        <h2 className="mx-4 mt-1 text-xl font-semibold leading-tight text-white">
        {activity.name}
        </h2>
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

