//import { url } from "inspector";
import { MapPin } from 'lucide-react';
import { Link, useLocation } from "react-router-dom";
//change
type DestinationCardProps={
    fromTripCreation?: boolean;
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
    }[];
};

function DestinationCard({ destinations, isAdmin =false, fromTripCreation = false }: DestinationCardProps){
    console.log("isAdmin:", isAdmin);
console.log("Destination link:", isAdmin
  ? `/admin/destinations/${destinations[0]?.id}`
  : `/destinations/${destinations[0]?.id}`);
  const location = useLocation();  
  return(
        <section className="mt-6 mx-8" >
            <div className="flex items-center justify-between mx-3 mb-4">
               <h1 className="font-bold leading-tight md:text-3xl mx-3 mb-4">
                Featured bivouac Destination 
            </h1>
            <Link to="/destinations" 
            state={{fromTripCreation}}
            className="text-[#b9d8b1] hover:text-white text-sm font-semibold">
                View All Destinations →
            </Link>
            </div>
            
        <div className="grid grid-cols-1 md:grid-cols-3 xl:grid-cols-3 gap-6">
            {destinations.map((destination) => (
        <Link key={destination.id}
        //change 
        
        to={`${isAdmin ?"/admin": ""}/destinations/${destination.id}`}
        state={fromTripCreation ? {fromTripCreation: true } : undefined}
        className="block w-full min-w-0 overflow-hidden rounded-3xl bg-[#181c1a] border border-white/5 pb-5"
        >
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
        <h2 className="mx-4 mt-1 text-xl font-semibold leading-tight text-white">
            {destination.name}
        </h2>
        <p className="mx-4 mt-2 mb-4 text-sm leading-6 text-white/90">
        {destination.description}
        </p>
        {destination.activities.map((activity) => (
            <span key={activity} className="rounded-md flex inline-flex   bg-[#202322]/95 px-2 py-2 pt-2 m-1 text-[11px] font-medium tracking-wider whitespace-nowrap text-white">
                {activity}
            </span>
        ))}
        <div>
        <span className="block text-xs mx-4 mt-3 uppercase tracking-wider text-white/50 font-medium"> 
            Duration
        </span>
        
        <span className="text-white mx-4 font-semibold flex inline-flex my-2 text-sm whitespace-nowrap"> 
            {destination.duration}</span>
        <span className="bg-[#1c3024] mx-5 mb-8 font-semibold  text-[#a8d5ba] px-4 py-2.5 rounded-xl font-semibold text-xs tracking-wider uppercase">
            {destination.season}</span>
        </div>
        </Link>
            ))}
            </div>
        </section>
    )

}
export default DestinationCard;
