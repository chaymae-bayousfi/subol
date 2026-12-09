import { Search, ChevronDown, X } from "lucide-react"


type ActivitiesFiltersProps={
    search: string;
    setSearch: (value: string) => void;
    category: string;
    setCategory: (value: string) => void;
    difficulty: string;
    setDifficulty: (value: string) => void;
};



function ActivitiesFilters({
    search,
    setSearch,
    category,
    setCategory,
    difficulty,
    setDifficulty
    }:ActivitiesFiltersProps) {
    return(

        <section className="mt-6 mx-6">
        <div className="flex items-center gap-4 rounded-2xl bg-[#191e1b] p-4">
            <Search size={26} className="shrink-0 text-[#aeb8b0]" />
            <input
                type="text"
                placeholder="search activity ..."
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                className="min-w-0 flex-1 bg-transparent text-lg text-white  placeholder:text-[#aeb8b0]" />
            
            <button 
                type="button"
                //onClick={()=> console.log(destination)}
                onClick={()=> setSearch("")}
                className="shrink-0 rounded-3xl bg-[#b9d8b1] px-3 py-3 font-medium text-[#19251d]">
                    <X size={18} />
                </button>
        </div>
        <div className ="mt-6 flex  w-full items-center gap-4">

        <div className="relative flex flex-1 items-center">
            <select
            value={category}
            onChange={(e) => setCategory(e.target.value)}
            className="appearance-none w-full rounded-xl outline-none bg-[#191e1b] px-8 py-4 pr-12 text-white"> 
                    <option value="">All Categories</option>
                    <option value="WINTER_SPORTS">Coastal Escape</option>
                    <option value="WATER_SPORTS">Mountain Trek</option>
                    <option value="RELAXATION">Desert Sport</option>
                    <option value="DESERT_SPORTS">Desert Sport</option>
                    <option value="MOUNTAIN_SPORTS">Desert Sport</option>
            </select>
            <ChevronDown size={18} 
            className="pointer-events-none absolute right-3 top-1/2 -translate-y-1/2 text-white" />
            </div>
        <div className="relative flex flex-1 items-center">
            <select 
                value={difficulty}
                onChange={(e) => setDifficulty(e.target.value)}
                className="appearance-none w-full pr-12 rounded-xl outline-none bg-[#191e1b] px-8 py-4 text-white">    
                    <option value=""> All Difficulty</option>
                    <option value="BEGINNER">Beginner</option>
                    <option value="INTERMEDIATE">Intermediate</option>
                    <option value="EXPERT">Expert</option>
            </select>
            <ChevronDown size={18} 
            className="pointer-events-none absolute right-3 top-1/2 -translate-y-1/2 text-white" />
            </div>
            </div>
    </section>
            );
}
export default ActivitiesFilters;

