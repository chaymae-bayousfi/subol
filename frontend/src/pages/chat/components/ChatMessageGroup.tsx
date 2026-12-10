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
import Linkify from "linkify-react"

interface ChatMessage {
  id: string;
  text: string;
  time: string;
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
                <p className="break-words">
                  <Linkify options={{target: "_blank",rel:"noopener noreferrer",className :"underline text-sky-300 break-all"}}>
                  {message.text}
                  </Linkify>
                </p>
              </BubbleContent>
            </Bubble>

            <MessageFooter className={`gap-1.5 text-xs text-muted-foreground ${isMine ? "self-end" : "self-start"}`}>

              <span className="text-[10px] leading-none">{message.time}</span>
            </MessageFooter>
          </MessageContent>
        </Message>
      ))}
    </MessageGroup>
  );
}
