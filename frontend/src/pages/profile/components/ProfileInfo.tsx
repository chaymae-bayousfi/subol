import { MapPin } from "lucide-react";

type ProfileInfoProps = {
    firstName: string;
    lastName: string;
    bio: string | null;
    location: string | null;
};

export default function ProfileInfo({firstName, lastName, bio, location}: ProfileInfoProps){

    const fullName = `${firstName} ${lastName}`.trim();
    
    return (
        <div className="space-y-2">
            <div className="flex items-center gap-3">
                <span className="h-4 w-1 rounded-full bg-[#D9A477]" />

                <h2 className="text-base font-semibold text-white">
                    {fullName}
                </h2>
            </div>

            {bio && (
               <p className="min-w-0 max-w-full line-clamp-3 whitespace-pre-wrap break-words [overflow-wrap:anywhere] text-sm leading-relaxed text-white/60">
                    {bio}
                </p>
            )}

            {location && (
                <div className="flex items-center gap-2 text-sm text-white/65">
                    <MapPin size={17}className="text-[#D9A477]"/>
                    <span>{location}</span>
                </div>
            )}
        </div>
    )
}