import { ArrowRight } from "lucide-react";
import { Link } from "react-router-dom";

import DestinationCard from "./DestinationCard";

import type { DestinationPreview } from "../DashboardPage";


type FeatureDestinationProps = {
    destinations: DestinationPreview[];
    status: "loading" | "success" | "error";
    onRetry: () => void;
};

export default function FeatureDestination({destinations, status, onRetry}: FeatureDestinationProps){
    return (
        <section className="space-y-6">
            <div className="flex flex-wrap items-end justify-between gap-4">
                <div>
                    <p className="text-xs font-semibold uppercase  tracking-widest text-[#A8B89A]">
                        Curated Routes
                    </p>

                    <h2 className="mt-2 font-serif text-3xl text-white">
                        Discover your next destination
                    </h2>
                </div>

                <Link to="/explore"
                    className="inline-flex items-center gap-2 text-sm font-semibold uppercase tracking-wide text-[#D9A477] transition hover:text-[#EBC4A2]"
                >
                    View all destinations
                    <ArrowRight size={18} />  
                </Link>
            </div>

            {status === "loading" ? (
                <p className="text-sm text-white/60" aria-live="polite">
                    Loading destinations...
                </p>
            ) : status === "error" ? (
                <div className="rounded-xl border border-red-400/20 bg-red-400/5 p-5 text-sm text-red-200" role="alert">
                    <p>Featured destinations could not be loaded.</p>
                    <button className="mt-2 font-semibold underline" onClick={onRetry}>
                        Try again
                    </button>
                </div>
            ) : destinations.length === 0 ? (
                <p className="text-sm text-white/60">No featured destinations are available right now.</p>
            ) : (
                <div className="grid grid-cols-1 gap-5 md:grid-cols-2 xl:grid-cols-3">
                    {destinations.map((destination) =>(
                        <DestinationCard
                            key={destination.id}
                            destination={destination}
                        />
                    ))}
                </div>
            )}
        </section>
    );
}