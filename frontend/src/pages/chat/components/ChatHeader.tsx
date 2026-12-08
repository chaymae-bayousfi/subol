// src/components/chat/ChatWindowHeader.tsx

import { Info } from "lucide-react";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Button } from "@/components/ui/button";

interface ChatWindowHeaderProps {
  name: string;
  avatar?: string;
  status: string;
  isOnline?: boolean;
  onAboutClick?: () => void;
}

export default function ChatWindowHeader({
  name,
  avatar,
  status,
  isOnline = true,
  onAboutClick,
}: ChatWindowHeaderProps) {
  return (
    <div className="flex items-center justify-between rounded-t-xl border border-white/10 bg-white/5 p-4">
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

          <div className="flex items-center gap-2 text-sm text-muted-foreground">
            <span
              className={`size-2 rounded-full ${
                isOnline ? "bg-green-500" : "bg-muted-foreground"
              }`}
            />
            <span>{status}</span>
          </div>
        </div>
      </div>

      {/* About button */}
      <Button
        variant="ghost"
        size="icon"
        onClick={onAboutClick}
        aria-label="About this conversation"
      >
        <Info className="size-5" />
      </Button>
    </div>
  );
}
