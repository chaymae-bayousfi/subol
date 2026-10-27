


//import { url } from "inspector";
import swiming from "../../../assets/swiming.jpg"
import hiking from "../../../assets/hiking.jpg"
import sandboarding from "../../../assets/sandboarding.jpg"
import { MapPin } from 'lucide-react';


function DestinationCard(){
    return(
        <section className="mt-6 mx-8" >

            <h1 className="font-bold leading-tight md:text-3xl mx-3 mb-4">
                Curated Expedition Activities 
            </h1>
            <div className="grid grid-cols-1 md:grid-cols-3 xl:grid-cols-3 gap-6">
        <div className="w-full min-w-0 overflow-hidden rounded-3xl bg-[#181c1a] border border-white/5 pb-5">
        <div className="relative h-[240px] w-full bg-cover bg-center flex flex-col justify-between p-4"
        style={{backgroundImage:`url(${swiming})`}}>
        <div className="absolute inset-0 bg-gradient-to-t from-black/60 to-transparent"></div>
        <div className="relative z-10 flex flex-wrap items-center gap-1">
        <span className="rounded-md bg-[#202322]/95 px-3 py-1 text-[11px] font-medium tracking-wider text-white uppercase">
            COASTAL ESCAPE
        </span>
        {/*<span className="rounded-md bg-orange-500/80 px-3 py-1 text-[10px] font-medium tracking-wider text-orange-100 uppercase"></span>*/}
        <span className="rounded-md bg-orange-500/80 px-3 py-1 text-[10px] font-medium tracking-wider text-orange-100 uppercase">
            EASY
        </span>
        </div>
        </div>
        <div className="mt-3 inline-flex items-center gap-2 px-3 py-1.5 text-xs text-orange-300">
        <MapPin size={14} />
            OCEAN DIPPING
        </div>
        <h2 className="mx-4 mt-1 text-xl font-semibold leading-tight text-white">
            Mediterranean Sea Swimming
        </h2>
        <p className="mx-4 mt-2 mb-4 text-sm leading-6 text-white/90">
        Enjoy the refreshing water, cool off on warm days,
        and relax while surrounded by beautiful natural 
        scenery. Always choose a safe swimming area.
        </p>
        </div>
        <div className="w-full min-w-0  overflow-hidden rounded-3xl bg-[#181c1a] border border-white/5 pb-5">
        <div className="relative h-[240px] w-full bg-cover bg-center flex flex-col justify-between p-4"
        style={{backgroundImage:`url(${hiking})`}}>
        <div className="absolute inset-0 bg-gradient-to-t from-black/60 to-transparent"></div>
        <div className="relative z-10 flex flex-wrap items-center gap-1">
        <span className="rounded-md bg-[#202322]/95 px-3 py-1 text-[11px] font-medium tracking-wider text-white uppercase">
            MOUNTAIN TREK
        </span>
        {/*<span className="rounded-md bg-orange-500/80 px-3 py-1 text-[10px] font-medium tracking-wider text-orange-100 uppercase"></span>*/}
        <span className="rounded-md bg-orange-500/80 px-3 py-1 text-[10px] font-medium tracking-wider text-orange-100 uppercase">
            MODERATE
        </span>
        </div>
        </div>
        <div className="mt-3 inline-flex items-center gap-2 px-3 py-1.5 text-xs text-orange-300">
        <MapPin size={14} />
            TRAIL EXPLORATION
        </div>
        <h2 className="mx-4 mt-1 text-xl font-semibold leading-tight text-white">
            Hiking
        </h2>
        <p className="mx-4 mt-2 mb-4 text-sm leading-6 text-white/90">
        Explore scenic trails, discover hidden natural 
        landscapes, and enjoy breathtaking views while 
        connecting with nature.
        </p>
        </div>
        <div className="w-full min-w-0  overflow-hidden rounded-3xl bg-[#181c1a] border border-white/5 pb-5">
        <div className="relative h-[240px] w-full bg-cover bg-center flex flex-col justify-between p-4"
        style={{backgroundImage:`url(${sandboarding})`}}>
        <div className="absolute inset-0 bg-gradient-to-t from-black/60 to-transparent"></div>
        <div className="relative z-10 flex flex-wrap items-center gap-1">
        <span className="rounded-md bg-[#202322]/95 px-3 py-1 text-[11px] font-medium tracking-wider text-white uppercase">
            Desert SPORT
        </span>
        {/*<span className="rounded-md bg-orange-500/80 px-3 py-1 text-[10px] font-medium tracking-wider text-orange-100 uppercase"></span>*/}
        <span className="rounded-md bg-orange-500/80 px-3 py-1 text-[10px] font-medium tracking-wider text-orange-100 uppercase">
            ALL LEVELS
        </span>
        </div>
        </div>
        <div className="mt-3 inline-flex items-center gap-2 px-3 py-1.5 text-xs text-orange-300">
        <MapPin size={14} />
            DUNE RIDING
        </div>
        <h2 className="mx-4 mt-1 text-xl font-semibold leading-tight text-white">
            Sandboarding
        </h2>
        <p className="mx-4 mt-2 mb-4 text-sm leading-6 text-white/90">
        Experience the thrill of sliding down golden 
        sand dunes on a board. It's a fun desert adventure.
        </p>
        </div>
            </div>
        </section>
    )

}
export default DestinationCard;

