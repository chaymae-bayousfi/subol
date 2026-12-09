
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";

interface ChatWindowHeaderProps {
  name: string;
  avatar?: string;
}

export default function ChatWindowHeader({
  name,
  avatar,
}: ChatWindowHeaderProps) {
  return (
    <div className="flex shrink-0 items-center justify-between border-b border-white/10 px-5 py-4">
      {/* User info */}
      <div className="flex items-center gap-3">
        <Avatar className="size-11 ">
          <AvatarImage src={avatar} alt={name} />
          <AvatarFallback>{name.charAt(0).toUpperCase()}</AvatarFallback>
        </Avatar>

        <div>
          <h2 className="text-xl font-serif font-semibold tracking-wide">
            {name}
          </h2>
        </div>
      </div>
    </div>
  );
}
