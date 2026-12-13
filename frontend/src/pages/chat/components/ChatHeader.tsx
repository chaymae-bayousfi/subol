
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Link } from "react-router-dom";
import { ArrowLeft } from "lucide-react";

interface ChatWindowHeaderProps {
  name: string;
  avatar?: string;
  userId?: string;
  tripId?: string;
  onBack?: () => void;
}

export default function ChatWindowHeader({
  name,
  avatar,
  userId,
  tripId,
  onBack
}: ChatWindowHeaderProps) {
  const to = tripId ? `/trips/${tripId}` : `/users/${userId}`;
  return (
    <div className="flex shrink-0 items-center gap-2 border-b border-white/10 px-3 py-3 sm:px-5 sm:py-4">
      {onBack && (
        <button
          type="button"
          onClick={onBack}
          aria-label="Back to conversations"
          className="inline-flex h-9 w-9 shrink-0 items-center justify-center rounded-full text-gray-300 hover:bg-white/10 md:hidden"
        >
          <ArrowLeft size={20} />
        </button>
      )}
      {/* User info */}
      <div className="flex min-w-0 items-center gap-3">
        <Avatar className="size-9 shrink-0 sm:size-11 ">
          <AvatarImage src={avatar} alt={name} />
          <AvatarFallback>{name.charAt(0).toUpperCase()}</AvatarFallback>
        </Avatar>

        <div className="min-w-0">
          <Link to={to} className="block truncate font-serif text-lg font-semibold tracking-wide hover:text-[#accfb6] sm:text-xl">
            {name}
          </Link>
        </div>
      </div>
    </div>
  );
}
