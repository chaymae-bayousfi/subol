

type ProfileAvatarProps = {
    avatarUrl: string;
    fullName: string;
    isOnline: boolean | null;
};

export default function ProfileAvatar({
    avatarUrl,
    fullName,
    isOnline,
}: ProfileAvatarProps) {

    return (
        <div className="flex shrink-0 justify-center lg:w-56">
            <div className="relative h-48 w-48 shrink-0">
                {/* Ring */}
                <div className="flex h-full w-full items-center justify-center rounded-full bg-[conic-gradient(from_45deg,#A8CBB4_0%,#A8CBB4_55%,#D9A477_78%,#A8CBB4_100%)] p-[3px] shadow-[0_0_20px_rgba(168,203,180,0.18)]">
                    <div className="flex h-full w-full items-center justify-center overflow-hidden rounded-full border-[4px] border-[#151A17] bg-[#203B2C]">
                        <img
                            src={avatarUrl}
                            alt={fullName}
                            className="h-full w-full rounded-full object-cover"
                        />
                    </div>
                </div>
                {isOnline !== null && (
                <span
                    title={isOnline ? "Online" : "Offline"}
                    className={`absolute bottom-[14.64%] right-[14.64%] z-20 h-10 w-10 translate-x-1/2 translate-y-1/2 rounded-full border-[4px] border-[#151A17] ${
                        isOnline ? "bg-green-500" : "bg-gray-500"
                    }`}
                />
                )}
            </div>
        </div>
    );
}