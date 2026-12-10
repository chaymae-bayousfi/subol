import { useState } from 'react';
import { safetyGuides } from './FirstAidsData';
import type { SafetyGuide } from './FirstAidsData';
import GuideCard from './SafetyCard';
import GuideDetails from './SafetyDetails';
import Searchbar from './searchbar';

export default function SafetyGuidesSection() {
    const [selectedGuide, setSelectedGuide] = useState<SafetyGuide | null>(null);
    const [search, setSearch] = useState("");
    const [selectedCategory, setSelectedCategory] = useState("all");
    const filteredGuides = safetyGuides.filter((guide) => {
        const matchesSearch = guide.title.toLowerCase().includes(search.toLowerCase()) ||
            guide.summary.toLowerCase().includes(search.toLowerCase());
        const matchesCategory = selectedCategory === "all" ||
            guide.category === selectedCategory;
        return matchesSearch && matchesCategory;
    });
    return (
        <section>
            <div className="pointer-events-none absolute -top-32 left-1/3 h-80 w-80 rounded-full bg-[#344d39]/15 blur-3xl mb-9" />
            <div className="mt-8">
                <Searchbar search={search} setSearch={setSearch} selectedCategory={selectedCategory} setSelectedCategory={setSelectedCategory} resultCount={filteredGuides.length} />
            </div>
            <div className="mt-6 ">
                <h2 className="text-2xl font-semibold font-serif mb-">
                    First Aid Guides
                </h2>
                <p className="text-stone-300 mb-2">
                    Step-by-step wilderness response manual for expeditions and trail teams
                </p>
            </div>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4 ">
                {filteredGuides.length > 0 ? ( filteredGuides.map((guide) => ( <GuideCard key={guide.id} guide={guide} onClick={() => setSelectedGuide(guide)} /> ))
                ) : (
                    <p className="col-span-full text-center text-neutral-400 py-10">
                        No guides found. Try another search or category.
                    </p>
                )}
            </div>
            {selectedGuide && (<GuideDetails guide={selectedGuide} onClose={() => setSelectedGuide(null)}/>)}
        </section>
    );
}
