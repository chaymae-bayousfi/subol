import { useState } from 'react';
import { safetyGuides } from './FirstAidsData';
import type { SafetyGuide } from './FirstAidsData';
import GuideCard from './SafetyCard';
import GuideDetails from './SafetyDetails';

export default function SafetyGuidesSection() {
    const [selectedGuide, setSelectedGuide] = useState<SafetyGuide | null>(null);
    return (
        <section className="p-4">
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