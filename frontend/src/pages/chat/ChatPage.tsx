import Navbar from "./components/navbar";
import ChatHeader from "./components/ChatHeader";
import { MessageList, type ApiMessage } from "./components/MessageList";
import { InputBasic } from "./components/MessageInput";
import { InputSearch } from "./components/SearchInput";
import { ButtonsD } from "./components/SearchInput";
import { useState, useEffect } from "react";
import { ConversationsList } from "./components/ConversationList";
import type { Conversation } from "./components/ConversationItem";
import { formatTime } from "./utils";
import { useAuth } from "@/context/useAuth";
import {io,Socket} from "socket.io-client"



const API_URL = "http://localhost:3000";

// const { accessToken, user } = useAuth();
// const MY_ID = user?.id ?? "";

// const MY_ID = "390947e8-0fe3-4907-8bf8-dbd13201d46f";

interface ApiConversation {
  id: string;
  unreadCount: number;

  members: {
    user: {
      id: string;
      profile: {
        userName: string;
        firstName: string | null;
        lastName: string | null;
        avatarUrl: string | null;
      } | null;
    };
  }[];

  messages: {
    content: string;
    sentAt: string;
  }[];
}

interface LeftSideProps {
  conversations: Conversation[];
  selectedId: string | null;
  onSelect: (id: string) => void;
  isLoading: boolean;
  error: string;
}

interface RightSideProps {
  id_me : string
  conversation?: Conversation;
  messages: ApiMessage[];
  isLoading: boolean;
  error: string;
  onSend: (content: string) => void | Promise<void>;
}

function Left_side({
  conversations,
  selectedId,
  onSelect,
  isLoading,
  error,
}: LeftSideProps) {
  return (
    <aside className="flex h-full w-1/4 min-w-0 flex-col overflow-hidden rounded-xl border border-white/10">
      <div className="shrink-0 border-b border-white/10 pb-2">
        <InputSearch />
        <ButtonsD />
      </div>
      {isLoading && (
        <p className="p-4 text-sm text-muted-foreground">
          Loading conversations...
        </p>
      )}
      {error && <p className="p-4 text-sm text-red-400">{error}</p>}

      {!isLoading && !error && conversations.length === 0 && (
        <p className="p-4 text-center text-sm text-muted-foreground">
          No conversations yet.
        </p>
      )}

      <ConversationsList
        conversations={conversations}
        selectedId={selectedId}
        onSelect={onSelect}
      />
    </aside>
  );
}

function Right_side({
  id_me,
  conversation,
  messages,
  isLoading,
  error,
  onSend
}: RightSideProps) {
  if (!conversation)
    return (
      <main className="flex h-full w-3/4 min-w-0 items-center justify-center rounded-xl border border-white/10">
        <p className="text-muted-foreground">Select a conversation</p>
      </main>
    );

  return (
    <main className="flex h-full w-3/4 min-w-0 flex-col overflow-hidden rounded-xl border border-white/10">
      <ChatHeader
        name={conversation.name}
        avatar={conversation.avatar}
        status={conversation.isOnline ? "Online" : "Offline"}
        isOnline={conversation.isOnline}
        onAboutClick={() => console.log("Open conversation info")}
      />

      <div className="min-h-0 flex-1 overflow-y-auto p-4">
        {isLoading ? (
          <p className="p-4 text-center text-sm text-muted-foreground">
            Loading messages...
          </p>
        ) : error ? (
          <p className="p-4 text-center text-sm text-red-400">{error}</p>
        ) : (
          <MessageList
            messages={messages}
            myId={id_me}
            otherName={conversation.name}
            otherAvatar={conversation.avatar}
          />
        )}
      </div>

      <div className="border-t border-white/10 bg-white/5 p-4">
        <InputBasic onSend={onSend}/>
      </div>
    </main>
  );
}

export default function ChatPage() {
  

  const { accessToken, user } = useAuth();
  const MY_ID = user?.id ?? "";
  const [conversations, setConversations] = useState<Conversation[]>([]);
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const [messages, setMessages] = useState<ApiMessage[]>([]);

  // Conversation-list loading and error
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState("");

  // Message loading and error
  const [isMessagesLoading, setIsMessagesLoading] = useState(false);
  const [messagesError, setMessagesError] = useState("");
  const [socket,setsocket] = useState<Socket | null>(null)




  async function handleSendMessage(content: string) {
  if (!selectedId) return;

  if(!socket || !socket.connected)
  {
    throw new Error("Not connected to chat server")
  }

  const response = await socket.timeout(5000).emitWithAck("message:send",{conversationId:selectedId,content:content})

  if (!response.ok) {
    throw new Error("Failed to send message");
  }

}


function handleNewMessages(data:{conversationId:string,message:ApiMessage})
{
    const isSelected = data.conversationId === selectedId;
    const isFromMe = data.message.senderId === MY_ID;

    // If a new message arrives in the conversation we're viewing,
    // mark it as read on the backend.
    if (isSelected && !isFromMe) {
      markConversationAsRead(data.conversationId);
    }

    // Display the message if this conversation is currently open.
    if (isSelected) {
      setMessages((prevMessages) => [...prevMessages, data.message]);
    }
  

  // Update the conversation preview in the sidebar
      setConversations((prevConversations) => {
        const current = prevConversations.find(
          (c) => c.id === data.conversationId
        );

        // Conversation is not in the current list
        if (!current) return prevConversations;

        const updated: Conversation = {
          ...current,
          lastMessage: data.message.content,
          lastMessageTime: formatTime(data.message.sentAt),
          unreadCount: isSelected
        ? 0
        : !isFromMe
          ? current.unreadCount + 1
          : current.unreadCount,
        };

        // Move the updated conversation to the top
        return [
          updated,
          ...prevConversations.filter(
            (c) => c.id !== data.conversationId
          ),
        ];
      });

}



async function markConversationAsRead(conversationId: string) {
  if (!socket || !socket.connected) return;

  try {
    const response = await socket
      .timeout(5000)
      .emitWithAck("conversation:mark-read", conversationId);

    if (!response.ok) {
      console.error("Failed to mark conversation as read:", response.error);
      return;
    }

    setConversations((prev) =>
      prev.map((c) =>
        c.id === conversationId
          ? { ...c, unreadCount: 0 }
          : c
      )
    );
  } catch (error) {
    console.error("Mark as read failed:", error);
  }
}

  useEffect(()=>{
    if(!accessToken)
      return
    const newsocket = io(API_URL, {auth:{token : accessToken}})
    setsocket(newsocket)

    //built-in events in socket.io
    newsocket.on('connect',()=>
    {
      console.log("socket connected: ",newsocket.id)
    })

    newsocket.on("connect_error", (err) => {
      console.error("Socket connection error:", err.message);
    });

    newsocket.on("disconnect", (reason) => {
      console.log("Socket disconnected:", reason);
    });
    //


    return(()=>{newsocket.disconnect()})

  },[accessToken])


  useEffect(()=>{

    if(!socket)
      return

    socket.on("message:new",handleNewMessages)

    socket.on("conversation:read", (conversationId: string) => {
    setConversations((prevConversations) =>
      prevConversations.map((conversation) =>
        conversation.id === conversationId
          ? { ...conversation, unreadCount: 0 }
          : conversation
      )
    );
  });

    return ()=>{
      socket.off("message:new",handleNewMessages)
      socket.off("conversation:read")
    }

  },[socket,selectedId])



  // Load conversations when the page appears
  useEffect(() => {
    async function loadConversations() {
      setIsLoading(true);
      setError("");

      try {
        const response = await fetch(`${API_URL}/conversations`, {
          headers: {
            Authorization: `Bearer ${accessToken}`,
          },
        });
        const data = await response.json();

        if (!response.ok) {
          throw new Error(data.message || "Cannot load conversations");
        }

        const formattedConversations: Conversation[] = (
          data as ApiConversation[]
        ).map((conversation) => {
          const other = conversation.members[0]?.user.profile;
          const lastMessage = conversation.messages[0];
          const fullName = other
            ? `${other.firstName ?? ""} ${other.lastName ?? ""}`.trim()
            : "";
          return {
            id: conversation.id,
            name: fullName || other?.userName || "Unknown user",
            avatar: other?.avatarUrl ?? undefined,
            lastMessage: lastMessage?.content ?? "",
            lastMessageTime: lastMessage ? formatTime(lastMessage.sentAt) : "",
            unreadCount: conversation.unreadCount ?? 0,
            isOnline: false,
          };
        });
        setConversations(formattedConversations);
      } catch (err) {
        console.error("Error loading conversations:", err);

        setError(
          err instanceof Error
            ? err.message
            : "Unable to connect to the server.",
        );
      } finally {
        setIsLoading(false);
      }
    }

    loadConversations();
  }, [accessToken]);

  // Load messages whenever selectedId changes
  useEffect(() => {
    if (!selectedId) {
      setMessages([]);
      setMessagesError("");
      return;
    }

    async function loadMessages() {
      setIsMessagesLoading(true);
      setMessagesError("");
      setMessages([]);
      try {
        const response = await fetch(
          `${API_URL}/conversations/${selectedId}/messages?page=1&limit=20`,
          {
            headers: {
              Authorization: `Bearer ${accessToken}`,
            },
          },
        );

        const data = await response.json();

        if (!response.ok) {
          throw new Error(data.message || "Cannot load messages");
        }

        setMessages(data.messages as ApiMessage[]);
      } catch (err) {
        console.error("Error loading messages:", err);

        setMessagesError(
          err instanceof Error
            ? err.message
            : "Unable to connect to the server.",
        );
      } finally {
        setIsMessagesLoading(false);
      }
    }
    loadMessages();
  }, [selectedId,accessToken]);

  useEffect(() => {
  if (!selectedId || !socket) return;

  const conversationId = selectedId;

  function markRead() {
    markConversationAsRead(conversationId);
  }

  if (socket.connected) {
    markRead();
  }

  socket.on("connect", markRead);

  return () => {
    socket.off("connect", markRead);
  };
}, [selectedId, socket]);

  // Select a conversation
  function handleSelect(id: string) {
    if (id === selectedId) return;

    setSelectedId(id);
  }

  // Find the selected conversation
  const selectedConversation = conversations.find(
    (conversation) => conversation.id === selectedId,
  );

  return (
    <div className="flex h-screen flex-col">
      <Navbar />

      <div className="flex h-[calc(100vh-80px)] min-h-0 gap-4 p-4">
        <Left_side
          conversations={conversations}
          selectedId={selectedId}
          onSelect={handleSelect}
          isLoading={isLoading}
          error={error}
        />

        <Right_side
          id_me={MY_ID}
          conversation={selectedConversation}
          messages={messages}
          isLoading={isMessagesLoading}
          error={messagesError}
          onSend={handleSendMessage}
        />
      </div>
    </div>
  );
}
