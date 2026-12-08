import { ChatMessageGroup } from "./ChatMessageGroup";

import { formatTime } from "../utils";

export interface ApiMessage {
  id: string;
  content: string;
  senderId: string;
  sentAt: string;
  readAt: string | null;
}

interface MessageListProps {
  messages: ApiMessage[];
  myId: string;
  otherName: string;
  otherAvatar?: string;
}

export function MessageList({
  messages,
  myId,
  otherName,
  otherAvatar,
}: MessageListProps) {
  const groups: {
    senderId: string;
    items: ApiMessage[];
  }[] = [];

  for (const message of messages) {
    const lastGrp = groups[groups.length - 1];

    if (lastGrp && lastGrp.senderId === message.senderId)
      lastGrp.items.push(message);
    else {
      groups.push({
        senderId: message.senderId,
        items: [message],
      });
    }
  }

  if (groups.length === 0) {
    return (
      <p className="p-4 text-center text-sm text-muted-foreground">
        No messages yet. Say hi!
      </p>
    );
  }
  return (
    <div className="flex flex-col gap-4 p-4">
      {groups.map((group) => {
        const isMine = group.senderId === myId;

        return (
          <ChatMessageGroup
            key={group.items[0].id}
            senderName={isMine ? "You" : otherName}
            avatar={isMine ? undefined : otherAvatar}
            isMine={isMine}
            messages={group.items.map((message) => ({
              id: message.id,
              text: message.content,
              time: formatTime(message.sentAt),
              status: isMine && message.readAt ? "Read" : undefined,
            }))}
          />
        );
      })}
    </div>
  );
}
