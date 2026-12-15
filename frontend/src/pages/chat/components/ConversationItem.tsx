import { Button } from "@/components/ui/button";
import { getAvatarUrl } from "@/utils/getAvatarUrl";

export interface Conversation {
  id: string;
  name: string;
  avatar?: string;
  lastMessage: string;
  lastMessageTime: string;
  hasUnread: boolean;
  userId?: string;
  tripId?: string;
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
          isSelected ? "bg-[#1f3d2b] ring-1 ring-[#D9A477]" : "hover:bg-white/5"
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
            <img
            src={getAvatarUrl(conversation.avatar)}
            alt={conversation.name}
            className="h-12 w-12 rounded-full object-cover"
          />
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

            {conversation.hasUnread && (
          <span className="h-2.5 w-2.5 shrink-0 rounded-full bg-[#D9A477]" aria-label="Unread messages" />
        )}
          </div>
        </div>
      </Button>

      
    </div>
  );
}
