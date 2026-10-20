
import Navbar from "./components/navbar";
import ChatHeader from "./components/ChatHeader";
import {MessageList} from "./components/MessageList";
import {InputBasic} from "./components/MessageInput";


function Left_side() {
  return (
    <aside className="flex w-1/4 min-w-0 flex-col overflow-hidden rounded-xl border border-white/10">
      <div className="border-b border-white/10 p-4">
        Search + filters
      </div>

      <div className="flex-1 overflow-y-auto">
        {/* conversation items */}
      </div>
    </aside>
  );
}

function Right_side() {
  return (
    <main className="flex w-3/4 min-w-0 flex-col overflow-hidden rounded-xl border border-white/10">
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
      <div className="flex min-h-0 flex-1 gap-4 bg-muted/60 p-4">
        <Left_side />
        <Right_side />
      </div>
    </div>
  );
}
