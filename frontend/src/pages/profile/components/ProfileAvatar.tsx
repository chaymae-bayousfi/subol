import { UserRound } from "lucide-react";
type ProfileAvatarProps = {
    avatarUrl: string | null;
    fullName: string;
};

export default function ProfileAvatar({avatarUrl, fullName}: ProfileAvatarProps)
{
    const imageUrl = avatarUrl 
        ? avatarUrl.startsWith("http")
            ? avatarUrl
            : `http://localhost:3000${avatarUrl}`
        : null;
    return (
        <div className="flex shrink-0 justify-center lg:w-56">
            <div className="flex h-48 w-48 items-center justify-center rounded-full bg-[conic-gradient(from_45deg,#A8CBB4_0%,#A8CBB4_55%,#D9A477_78%,#A8CBB4_100%)] p-[3px] shadow-[0_0_20px_rgba(168,203,180,0.18)]">
                <div className="flex h-full w-full items-center justify-center overflow-hidden rounded-full border-[4px] border-[#151A17] bg-[#203B2C]">
                    {imageUrl ? (
                        <img
                            src={imageUrl}
                            alt={fullName}
                            className="h-full w-full rounded-full object-cover"
                        />
                    ) : (
                        <UserRound
                            size={70}
                            className="text-[#A8CBB4]"
                        />
                    )}
                </div>
            </div>
         </div>
    )
}