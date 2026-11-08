import { useState } from 'react';
import { safetyGuides } from './FirstAidsData';
import type { SafetyGuide } from './FirstAidsData';
import GuideCard from './SafetyCard';
import GuideDetails from './SafetyDetails';

export default function SafetyGuidesSection() {
    const [selectedGuide, setSelectedGuide] = useState<SafetyGuide | null>(null);
    return (
        <section className="relative overflow-hidden border-y border-[#35483a]/60  from-[#17221a] via-[#131b15] to-[#101612] px-6 py-20 text-[#e5e7e3] sm:px-10 lg:px-[4.3%] lg:py-24">
        <div className="pointer-events-none absolute -top-32 left-1/3 h-80 w-80 rounded-full bg-[#344d39]/15 blur-3xl"/>
            <h2 className="text-xl font-bold mb-4">
                First Aid Guides
            </h2>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {safetyGuides.map((guide) => (
                    <GuideCard key={guide.id}
                        guide={guide}
                        onClick={() => setSelectedGuide(guide)}/>
                ))}
            </div>
            {selectedGuide && (
                <GuideDetails guide={selectedGuide}
                    onClose={() => setSelectedGuide(null)}/>
            )}
        </section>
    );
}