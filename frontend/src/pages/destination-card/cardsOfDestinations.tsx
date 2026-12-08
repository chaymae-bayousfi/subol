//import { url } from "inspector";
import { MapPin, Pencil } from 'lucide-react';
import { Link } from 'react-router-dom';
type DestinationCardProps={
    isAdmin?: boolean;
    destinations: {
        id: string;
        name: string;
        description: string;
        season: string;
        activities: string[];
        image: string;
        location: string;
        category: string;
        region: string;
        duration:string;
        difficulty:string | null;
        latitude:number | null;
        longitude:number | null;
        mainImageUrl:string | null;
    }[];
    onEdit?: (destination: DestinationCardProps["destinations"][number]) => void;
};

function DestinationCard({ destinations, isAdmin=false, onEdit }: DestinationCardProps){
    return(
        <section className="mt-6 mx-8" >
               <h1 className="font-bold leading-tight md:text-3xl mx-3 mb-4">
                Featured bivouac Destination
            </h1>

        <div className="grid grid-cols-1 md:grid-cols-3 xl:grid-cols-3 gap-6">
            {destinations.map((destination) => (
        <div
        key={destination.id}
        className="w-full min-w-0 overflow-hidden rounded-3xl bg-[#181c1a] border border-white/5 pb-5"
        >
        <Link
        to={`/destinations/${destination.id}`}
        className="block">
        <div className="relative h-[240px] w-full bg-cover bg-center flex flex-col justify-between p-4"
        style={{backgroundImage:`url(${destination.image})`}}>
        <div className="absolute inset-0 bg-gradient-to-t from-black/60 to-transparent"></div>
        <div className="relative z-10 flex flex-wrap items-center gap-1">
        <span className="rounded-md bg-[#202322]/95 px-3 py-1 text-[11px] font-medium tracking-wider text-white uppercase">
            {destination.category}
        </span>
        {/*<span className="rounded-md bg-orange-500/80 px-3 py-1 text-[10px] font-medium tracking-wider text-orange-100 uppercase"></span>*/}
        <span className="rounded-md bg-orange-500/80 px-3 py-1 text-[10px] font-medium tracking-wider text-orange-100 uppercase">
            {destination.region}
        </span>
        </div>
        </div>
        <div className="mt-3 inline-flex items-center gap-2 px-3 py-1.5 text-xs text-orange-300">
        <MapPin size={14} />
            {destination.location}
        </div>
        </Link>
        <div className="mx-4 mt-1 flex items-center justify-between gap-3">
            <Link to={`/destinations/${destination.id}`}
            className="min-w-0">
        <h2 className="text-xl font-semibold leading-tight text-white">
            {destination.name}
        </h2>
        </Link>
        {isAdmin && (
                <button
                type="button"
                onClick={() => onEdit?.(destination)}
                className="shrink-0 inline-flex items-center gap-1.5 rounded-lg border border-[#b9d8b1]/30 bg-[#b9d8b1] px-3 py-2 text-xs font-semibold text-[#101311] transition hover:bg-[#b9d8b1] hover:text-[#101311]"
                >
                    <Pencil size={14} />
                    Edit Destination
                </button>
)}
                </div>
        <p className="mx-4 mt-2 mb-4 text-sm leading-6 text-white/90">
        {destination.description}
        </p>
        <div className="flex flex-wrap">
        {destination.activities.map((activity) => (
            <span key={activity} className="rounded-md flex inline-flex   bg-[#202322]/95 px-2 py-2 pt-2 m-1 text-[11px] font-medium tracking-wider whitespace-nowrap text-white">
                {activity}
            </span>
        ))}
        </div>
        <div>
        <span className="block text-xs mx-4 mt-3 uppercase tracking-wider text-white/50 font-medium">
            Duration
        </span>

        <span className="text-white mx-4 font-semibold flex inline-flex my-2 text-sm whitespace-nowrap">
            {destination.duration}</span>
        <span className="bg-[#1c3024] mx-5 mb-8 font-semibold  text-[#a8d5ba] px-4 py-2.5 rounded-xl font-semibold text-xs tracking-wider uppercase">
            {destination.season}</span>
        </div>
        </div>
            ))}
            </div>
        </section>
);
}
export default DestinationCard;
