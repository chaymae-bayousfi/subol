import { Search, ChevronDown, X } from "lucide-react"
type DestinationFiltersProps={
    destination:string;
    setDestination:(value: string) => void;
    activity:string;
    setActivity:(value: string) => void;
    direction:string;
    setDirection:(value: string) => void;
    season:string;
    setSeason:(value: string) => void;
};



function DestinationFilters({
    destination,
    setDestination,
    activity,
    setActivity,
    direction,
    setDirection,
    season,
    setSeason
    }:DestinationFiltersProps) {
    return(

        <section className="mt-6 mx-6">
        <div className="flex items-center gap-4 rounded-2xl bg-[#191e1b] p-4">
            <Search size={26} className="shrink-0 text-[#aeb8b0]" />
            <input
                type="text"
                placeholder="search destination ..."
                value={destination}
                onChange={(e) => setDestination(e.target.value)}
                className="min-w-0 flex-1 bg-transparent text-lg text-white  placeholder:text-[#aeb8b0]" />
            
            <button 
                type="button"
                //onClick={()=> console.log(destination)}
                onClick={()=> setDestination("")}
                className="shrink-0 rounded-3xl bg-[#b9d8b1] px-3 py-3 font-medium text-[#19251d]">
                    <X size={18} />
                </button>
        </div>
        <div className ="mt-6 flex  w-full items-center gap-4">

        <div className="relative flex flex-1 items-center">
            <select
            value={direction}
            onChange={(e) => setDirection(e.target.value)}
            className="appearance-none w-full rounded-xl outline-none bg-[#191e1b] px-8 py-4 pr-12 text-white"> 
                    <option value="">Direction</option>
                    <option value="North">North</option>
                    <option value="South">South</option>
                    <option value="East">East</option>
                    <option value="West">West</option>
                    <option value="South-East">South-East</option>
            </select>
            <ChevronDown size={18} 
            className="pointer-events-none absolute right-3 top-1/2 -translate-y-1/2 text-white" />
            </div>
        <div className="relative flex flex-1 items-center">
            <select 
                value={activity}
                onChange={(e) => setActivity(e.target.value)}
                className="appearance-none w-full pr-12 rounded-xl outline-none bg-[#191e1b] px-8 py-4 text-white">    
                    <option value="">Activity Type</option>
                    <option value="bivouac">bivouac</option>
                    <option value="hiking">hiking</option>
                    <option value="swimming">swimming</option>
                    <option value="fishing">fishing</option>
            </select>
            <ChevronDown size={18} 
            className="pointer-events-none absolute right-3 top-1/2 -translate-y-1/2 text-white" />
            </div>
            <div className="relative flex flex-1 items-center">
            <select 
            value={season}
            onChange={(e) => setSeason(e.target.value)}
            className="appearance-none w-full rounded-xl outline-none bg-[#191e1b] px-8 py-4 pr-12 text-white"> 
                    <option value="">Season</option>
                    <option value="Spring">Spring</option>
                    <option value="Summer" >Summer</option>
                    <option value="Autumn" >Autumn</option>
                    <option value="Winter" >Winter</option>
            </select>
            <ChevronDown size={18} 
            className="pointer-events-none absolute right-3 top-1/2 -translate-y-1/2 text-white" />
            </div>
            </div>
    </section>
            );
}
export default DestinationFilters;

