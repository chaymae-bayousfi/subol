
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Link } from "react-router-dom";

interface ChatWindowHeaderProps {
  name: string;
  avatar?: string;
  userId?: string;
  tripId?: string;
}

export default function ChatWindowHeader({
  name,
  avatar,
  userId,
  tripId
}: ChatWindowHeaderProps) {
  const to = tripId ? `/trips/${tripId}` : `/users/${userId}`;
  return (
    <div className="flex shrink-0 items-center justify-between border-b border-white/10 px-5 py-4">
      {/* User info */}
      <div className="flex items-center gap-3">
        <Avatar className="size-11 ">
          <AvatarImage src={avatar} alt={name} />
          <AvatarFallback>{name.charAt(0).toUpperCase()}</AvatarFallback>
        </Avatar>

        <div>
          <Link to={to} className="text-xl font-serif font-semibold tracking-wide hover:text-[#accfb6]">
            {name}
          </Link>
        </div>
      </div>
    </div>
  );
}
