import { Search, X } from "lucide-react";
interface SearchSectionProps {
    search: string;
    setSearch: (value: string) => void;
    selectedCategory: string;
    setSelectedCategory: (category: string) => void;
    resultCount: number;
}

const categories = [
    { label: "All", value: "all" },
    { label: "Wounds & Injuries", value: "Wounds & Injuries" },
    { label: "Environmental & Weather Emergencies", value: "Environmental & Weather Emergencies" },
    { label: "Medical Emergencies", value: "Medical Emergencies" },
    { label: "Critical & Life-Threatening Emergencies", value: "Critical & Life-Threatening Emergencies" },
    { label: "Animal & Special Injuries", value: "Animal & Special Injuries" },
];

export default function Searchbar({ search, setSearch, selectedCategory, setSelectedCategory, resultCount }: SearchSectionProps) {
    return (
        <section className="space-y-4 overflow-hidden">
            <div className="bg-[#141817] border border-[#1F2624] rounded-2xl p-4 md:p-6">
                <div className="flex flex-col md:flex-row gap-4 items-center justify-between">
                    <div className="relative w-full md:max-w-md">
                        <Search size={16} className="absolute left-3.5 top-1/2 -translate-y-1/2 text-[#D9A477]"/>
                        <input type="text" value={search} onChange={(e) => setSearch(e.target.value)} placeholder="Search safety guides..." className="w-full bg-[#101612] border border-[#1F2624] text-white text-sm rounded-xl pl-10 pr-10 py-2.5 placeholder-neutral-500 
                        focus:outline-none focus:ring-2 focus:ring-[#D9A477]/50 focus:border-[#D9A477] transition-all"/>
                        {search && (<button type="button" onClick={() => setSearch("")} className="absolute right-3 top-1/2 -translate-y-1/2 text-neutral-500 hover:text-white" aria-label="Clear search"> <X size={16} />
                            </button> )}
                    </div>
                    <div className="flex items-center gap-2 text-xs text-neutral-400 w-full md:w-auto justify-between md:justify-end">
                        <span>Showing:</span>
                        <span className="font-mono font-semibold px-2.5 py-1 bg-[#1A251E] text-[#EBC4A2] rounded-lg border border-[#D9A477]/30">
                            {resultCount} Guides
                        </span>
                    </div>
                </div>
                <div className="flex items-center gap-2 pt-4 mt-2 border-t border-[#1F2624]/60 overflow-x-auto pb-1">
                    {categories.map((category) => {
                        const isActive = selectedCategory === category.value;
                        return (
                            <button
                                key={category.value}
                                type="button"
                                onClick={() => setSelectedCategory(category.value)}
                                className={`whitespace-nowrap px-3.5 py-1.5 rounded-full text-xs font-medium tracking-wide transition-all ${ isActive
                                        ? "bg-[#D9A477] text-[#0A0C0B] font-semibold shadow-sm"
                                        : "bg-[#101612] text-neutral-300 hover:text-white hover:bg-[#19201E] border border-[#1F2624]"
                                }`}>
                                {category.label}
                            </button>
                        );
                    })}
                </div>
            </div>
        </section>
    );
}
