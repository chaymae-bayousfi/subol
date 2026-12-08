import { MoreHorizontal } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";

export interface Conversation {
  id: string;
  name: string;
  avatar?: string;
  lastMessage: string;
  lastMessageTime: string;
  unreadCount: number;
  isOnline: boolean;
}

interface ConversationItemProps {
  conversation: Conversation;
  isSelected: boolean;
  onSelect: (id: string) => void;
}

export function ConversationItem({
  conversation,
  isSelected,
  onSelect,
}: ConversationItemProps) {
  return (
    <div
      className={`group flex w-full items-center gap-2 rounded-xl p-2
        transition-colors ${
          isSelected ? "bg-[#1f3d2b]/10" : "hover:bg-muted/70"
        }`}
    >
      {/* Select conversation */}
      <Button
        variant="ghost"
        onClick={() => onSelect(conversation.id)}
        aria-pressed={isSelected}
        className="h-auto min-w-0 flex-1 justify-start gap-3
          rounded-lg p-1.5 text-left hover:bg-transparent"
      >
        {/* Avatar and online status */}
        <div className="relative shrink-0">
          <Avatar className="h-12 w-12">
            <AvatarImage src={conversation.avatar} alt={conversation.name} />
            <AvatarFallback
              className="bg-[#1f3d2b]/10
              font-semibold text-[#1f3d2b]"
            >
              {conversation.name.charAt(0).toUpperCase()}
            </AvatarFallback>
          </Avatar>

          {conversation.isOnline && (
            <span
              className="absolute bottom-0 right-0 h-3.5 w-3.5
                rounded-full border-2 border-background bg-green-500"
              title="Online"
              aria-label="Online"
            />
          )}
        </div>

        {/* Conversation details */}
        <div className="min-w-0 flex-1">
          <div className="flex items-center justify-between gap-2">
            <span
              className={`truncate text-sm ${
                isSelected ? "font-semibold" : "font-medium"
              }`}
            >
              {conversation.name}
            </span>

            <span className="shrink-0 text-xs text-muted-foreground">
              {conversation.lastMessageTime}
            </span>
          </div>

          <div className="mt-1 flex items-center justify-between gap-2">
            <p className="truncate text-sm text-muted-foreground">
              {conversation.lastMessage}
            </p>

            {conversation.unreadCount > 0 && (
              <span
                className="flex h-5 min-w-5 shrink-0 items-center
                  justify-center rounded-full bg-[#1f3d2b]
                  px-1.5 text-xs font-medium text-white"
                aria-label={`${conversation.unreadCount} unread messages`}
              >
                {conversation.unreadCount > 99
                  ? "99+"
                  : conversation.unreadCount}
              </span>
            )}
          </div>
        </div>
      </Button>

      {/* More actions */}
      <Button
        variant="ghost"
        size="icon"
        aria-label={`More options for ${conversation.name}`}
        title="More options"
        onClick={() => {
          // Add dropdown menu actions here later.
        }}
        className="h-8 w-8 shrink-0 text-muted-foreground
          opacity-100 hover:bg-muted
          md:opacity-0 md:group-hover:opacity-100
          md:group-focus-within:opacity-100"
      >
        <MoreHorizontal size={19} />
      </Button>
    </div>
  );
}
