import {
  Message,
  MessageAvatar,
  MessageContent,
  MessageHeader,
  MessageFooter,
  MessageGroup,
} from "@/components/ui/message";

import { Bubble, BubbleContent } from "@/components/ui/bubble";

import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";

interface ChatMessage {
  id: string;
  text: string;
  time: string;
  status?: "Sent" | "Delivered" | "Read";
}

interface MessageBubbleProps {
  senderName: string;
  avatar?: string;
  messages: ChatMessage[];
  isMine: boolean;
}

export function ChatMessageGroup({
  senderName,
  avatar,
  messages,
  isMine,
}: MessageBubbleProps) {
  return (
    <MessageGroup>
      {messages.map((message, index) => (
        <Message key={message.id} align={isMine ? "end" : "start"}>
          <MessageAvatar>
            {index === 0 ? (
              <Avatar className="h-8 w-8">
                <AvatarImage src={avatar} alt={senderName} />
                <AvatarFallback>
                  {senderName.charAt(0).toUpperCase()}
                </AvatarFallback>
              </Avatar>
            ) : null}
          </MessageAvatar>

          <MessageContent>
            {index === 0 && (
              <MessageHeader
                className={`gap-2 ${
                  isMine ? "flex-row-reverse self-end" : "self-start"
                }`}
              >
                <span className="font-semibold">
                  {isMine ? "You" : senderName}
                </span>

                <span className="font-normal text-muted-foreground">
                  {message.time}
                </span>
              </MessageHeader>
            )}

            <Bubble
              variant="default"
              className={
                isMine
                  ? "bg-[#1f3d2b] text-white border border-[#496653] rounded-2xl shadow-sm"
                  : "bg-white/5 text-white border border-white/10 rounded-2xl shadow-sm"
              }
            >
              <BubbleContent>
                <p className="break-words">{message.text}</p>
              </BubbleContent>
            </Bubble>

            <MessageFooter>
              {isMine && message.status && <span>{message.status}</span>}
            </MessageFooter>
          </MessageContent>
        </Message>
      ))}
    </MessageGroup>
  );
}
