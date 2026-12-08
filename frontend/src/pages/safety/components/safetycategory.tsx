import { useState } from "react";
import { safetyGuides } from "./FirstAidsData";
import Searchbar from "./searchbar";
import GuideCard from "./SafetyCard";

export default function SafetyGuides() {
    const [search, setSearch] = useState("");
    const [selectedCategory, setSelectedCategory] = useState("all");

    const filteredGuides = safetyGuides.filter((guide) => {
        const matchesSearch =
            guide.title.toLowerCase().includes(search.toLowerCase()) ||
            guide.summary.toLowerCase().includes(search.toLowerCase());

        const matchesCategory =
            selectedCategory === "all" ||
            guide.category === selectedCategory;

        return matchesSearch && matchesCategory;
    });

    return (
        <div>
            <Searchbar
                search={search}
                setSearch={setSearch}
                selectedCategory={selectedCategory}
                setSelectedCategory={setSelectedCategory}
                resultCount={filteredGuides.length}
            />

            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                {filteredGuides.map((guide) => (
                    <GuideCard
                        key={guide.id}
                        guide={guide}
                        onClick={() => console.log(guide.title)}
                    />
                ))}
            </div>
        </div>
    );
}
