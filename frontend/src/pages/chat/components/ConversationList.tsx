import { ConversationItem, type Conversation } from "./ConversationItem";

interface ConversationsListProps {
  conversations: Conversation[];
  selectedId: string | null;
  onSelect: (id: string) => void;
  onLoadMore: () => void;
  isLoadingMore: boolean;
}

export function ConversationsList({
  conversations,
  selectedId,
  onSelect, 
  onLoadMore,
  isLoadingMore,
}: ConversationsListProps) {
  return (
    <div className="min-h-0 flex-1 overflow-y-auto overscroll-contain"
         onScroll={(e) => {
        const el = e.currentTarget;
        if (el.scrollTop + el.clientHeight >= el.scrollHeight - 50) onLoadMore();
      }}>
      <div className="flex flex-col gap-1 p-2">
        {conversations.map((conversation) => (
          <ConversationItem
            key={conversation.id}
            conversation={conversation}
            isSelected={selectedId === conversation.id}
            onSelect={onSelect}
          />
        ))}

        {isLoadingMore && (
          <p className="p-3 text-center text-sm text-white/50">Loading...</p>
        )}

         {conversations.length === 0 && (
          <p className="px-3 py-8 text-center text-sm text-muted-foreground">
            No conversations yet.
          </p>
        )}
      </div>
    </div>
  );
}

