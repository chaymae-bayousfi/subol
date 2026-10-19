import { ChatMessageGroup } from "./ChatMessageGroup";

export function MessageList() {
  return (
    <div className="flex flex-col gap-4 p-4">
      <ChatMessageGroup
        senderName="Yassine"
        avatar="/avatars/yassine.png"
        isMine={false}
        messages={[
          {
            id: "1",
            text: "Hey! Are we still going camping this weekend?",
            time: "17:30",
          },
          {
            id: "2",
            text: "I found a beautiful bivouac spot!",
            time: "17:31",
          },
        ]}
      />

      <ChatMessageGroup
        senderName="Fatima"
        isMine={true}
        messages={[
          {
            id: "3",
            text: "Yesss! Send me the location 😭",
            time: "17:32",
            status: "Read",
          },
        ]}
      />
    </div>
  );
}

