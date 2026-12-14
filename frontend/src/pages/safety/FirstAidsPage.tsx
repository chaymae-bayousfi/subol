import { PhoneCall } from 'lucide-react';
import SafetyGuidesSection from './components/SafetySection';
import Headsection from './components/headsection';

const emergencyContacts = [
    {
        number: "15",
        service: "Protection Civile",
        description: "Ambulance, medical emergencies, and fire rescue",
    },
    {
        number: "19",
        service: "Police",
        description: "Urban law enforcement and city emergencies",
    },
    {
        number: "177",
        service: "Gendarmerie Royale",
        description: "Rural, mountain trails, and highway emergencies",
    },
];

function FirstAidsPage() {
    return (
        <>
            <main>
                <Headsection />
                <section
                    aria-label="Morocco Emergency Contacts"
                    className="mt-6 rounded-2xl border border-[#D9A477]/25 bg-[#0c100e]/90 p-5"
                >
                    <div className="flex items-center gap-2 text-xs font-semibold uppercase tracking-widest text-[#D9A477]">
                        <PhoneCall size={15} className="shrink-0" />
                        <span>Morocco Emergency Numbers (Info Only)</span>
                    </div>
                    <div className="mt-4 grid grid-cols-1 gap-3 sm:grid-cols-3">
                        {emergencyContacts.map((contact) => (
                            <div
                                key={contact.number}
                                className="flex items-center gap-4 rounded-xl border border-white/10 bg-white/[0.03] px-4 py-3"
                            >
                                <span className="font-serif text-2xl font-bold text-[#D9A477]">
                                    {contact.number}
                                </span>
                                <div className="min-w-0">
                                    <p className="text-sm font-semibold text-white">
                                        {contact.service}
                                    </p>
                                    <p className="text-xs text-stone-400">
                                        {contact.description}
                                    </p>
                                </div>
                            </div>
                        ))}
                    </div>
                </section>
                <SafetyGuidesSection />
            </main>
        </>
    );
}

export default FirstAidsPage;