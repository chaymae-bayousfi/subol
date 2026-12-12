import { MapPin, ArrowUpRight } from "lucide-react";
import {Link} from "react-router-dom";
import type { DestinationPreview } from "../DashboardPage";
import { getImageUrl  } from "@/utils/getAvatarUrl";

type DestinationCardProps = {
    destination: DestinationPreview;
};

export default function DestinationCard({destination}: DestinationCardProps) {

    const imageUrl = getImageUrl(destination.image);
    return (
        <article className="flex h-full flex-col overflow-hidden rounded-2xl border border-white/5 bg-[#1D2220] transition-all duration-300 ease-out hover:-translate-y-1  hover:border-[#50775A] ">
            <div
                className="relative h-52 bg-cover bg-center  transition-transform"
                style={{backgroundImage: imageUrl ? `url(${imageUrl})` : undefined}}
            >
                <div className="absolute inset-0 bg-gradient-to-t from-black/60 to-transparent"/>
                <span className="absolute left-4 top-4 rounder-lg bg-[#202322]/90 px-3 py-1.5 text-xs font-semibold uppercase tracking-wide text-[#D9A477]">
                    {destination.category}
                </span>
            </div>

            <div className="flex flex-1 flex-col p-5">
                <div className="flex items-center gap-2 text-xs uppercase tracking-wide text-white/65">
                    <MapPin size={15} className="shrink-0 text-[#D9A477]"/>
                    {destination.location}
                </div>

                <h3 className="mt-3 text-2xl font-semibold text-white">
                    {destination.name}
                </h3>

                <p className="mt-2 line-clamp-2 text-sm leading-6 text-white/65">
                    {destination.description}
                </p>

                <div className="mt-auto flex justify-end pt-6">
                    <Link to={`/destinations/${destination.id}`}
                        className="inline-flex items-center gap-2 rounded-lg bg-[#214532] px-4 py-2 text-sm font-medium text-[#B8D5C1] transition hover:bg-[#2D6045]"
                    >
                        Explor
                        <ArrowUpRight size={16} />
                    </Link>
                </div>
            </div>
        </article>
    );
}