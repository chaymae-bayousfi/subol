
import Navbar from "./components/navbar";
import ChatHeader from "./components/ChatHeader";
import {MessageList} from "./components/MessageList";
import {InputBasic} from "./components/MessageInput";
import { InputSearch } from "./components/SearchInput";
import { ButtonsD } from "./components/SearchInput";
import { useState } from "react";
import { ConversationsList} from "./components/ConversationList";
import type { Conversation } from "./components/ConversationItem";


const conversations: Conversation[] = [
  {
    id: "1",
    name: "Sarah",
    lastMessage: "Are we still going camping?",
    lastMessageTime: "14:32",
    unreadCount: 2,
    isOnline: true,
  },
  {
    id: "2",
    name: "Adam",
    lastMessage: "Don't forget your tent!",
    lastMessageTime: "Yesterday",
    unreadCount: 0,
    isOnline: false,
  },
  {
    id: "3",
    name: "Youssef",
    lastMessage: "See you all Saturday!",
    lastMessageTime: "10:15",
    unreadCount: 3,
    isOnline: false,
  },
];

function Left_side() {
  const [selectedId, setSelectedId] = useState<string | null>(null);

  return (
    <aside className="flex h-full w-1/4 min-w-0 flex-col overflow-hidden rounded-xl border border-white/10">
      {/* Search and filters */}
      <div className="shrink-0 border-b border-white/10 pb-2">
        <InputSearch />
        <ButtonsD />
      </div>

      {/* Scrollable conversations */}
      <ConversationsList
        conversations={conversations}
        selectedId={selectedId}
        onSelect={setSelectedId}
      />
    </aside>
  );
}

function Right_side() {
  return (
    <main className="flex h-full w-3/4 min-w-0 flex-col overflow-hidden rounded-xl border border-white/10">
      <ChatHeader
        name="Youssef Amrani"
        status="Online"
        isOnline={true}
        onAboutClick={() => console.log("Open conversation info")}
      />

      <div className="min-h-0 flex-1 overflow-y-auto p-4">
        {/* Messages */}
        <MessageList />
        
      </div>
      <div className="border-t border-white/10 bg-white/5 p-4">
        <InputBasic />
      </div>
      
    </main>
  );
}

export default function ChatPage() {
  return (
    <div className="flex h-screen flex-col">
      <Navbar />

      <div className="flex h-[calc(100vh-80px)] min-h-0 gap-4 p-4">
        <Left_side />
        <Right_side />
      </div>
    </div>
  );
}

