import ChatHeader from "./components/ChatHeader";
import { MessageList, type ApiMessage } from "./components/MessageList";
import { InputBasic } from "./components/MessageInput";
import { ButtonsD } from "./components/SearchInput";
import { useState, useEffect,useRef } from "react";
import { ConversationsList } from "./components/ConversationList";
import type { Conversation } from "./components/ConversationItem";
import { formatTime } from "./utils";
import { useAuth } from "@/context/useAuth";
import { useSocket } from "@/context/SocketProvider";
import { useSearchParams } from "react-router-dom";


const API_URL = "http://localhost:3000";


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
  onLoadMore: () => void;
  isLoadingMore: boolean;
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
  onLoadMore,
  isLoadingMore
}: LeftSideProps) {
  return (
    <aside className="flex h-full w-[340px] shrink-0 flex-col overflow-hidden rounded-2xl border border-white/10 bg-[#171C1A]">
      <div className="shrink-0 space-y-3 border-b border-white/10 p-4">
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
        onLoadMore={onLoadMore}
        isLoadingMore={isLoadingMore}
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

  const scrollRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const el = scrollRef.current;
    if (!el) return;
    el.scrollTop = el.scrollHeight;
  }, [messages, isLoading, conversation?.id]);

  if (!conversation)
    return (
      <main className="flex h-full min-w-0 flex-1 flex-col items-center justify-center gap-2 rounded-2xl border border-white/10 bg-[#171C1A]">
        <p className="text-muted-foreground">Select a conversation</p>
      </main>
    );

  return (
    <main className="flex h-full min-w-0 flex-1 flex-col overflow-hidden rounded-2xl border border-white/10 bg-[#171C1A]">
      <ChatHeader
        name={conversation.name}
        avatar={conversation.avatar}
      />

      <div ref={scrollRef} className="min-h-0 flex-1 overflow-y-auto p-4">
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

  const [messages, setMessages] = useState<ApiMessage[]>([]);

  // Conversation-list loading and error
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState("");

  // Message loading and error
  const [isMessagesLoading, setIsMessagesLoading] = useState(false);
  const [messagesError, setMessagesError] = useState("");
  const socket = useSocket();
  const [searchParams, setSearchParams] = useSearchParams();

  const targetUserId = searchParams.get("userId");

  const selectedId = searchParams.get("c");
  function setSelectedId(id: string) {
    setSearchParams({ c: id }, { replace: true });
  }
  

  const [draftPeer, setDraftPeer] = useState<Conversation | null>(null);

  const [hasMoreConvs, setHasMoreConvs] = useState(true);
  const [loadingMoreConvs, setLoadingMoreConvs] = useState(false);

  const knownIdsRef = useRef<Set<string>>(new Set());
  useEffect(() => {
    knownIdsRef.current = new Set(conversations.map((c) => c.id));
  }, [conversations]);

  async function refreshFirstPage() {
    try {
      const res = await fetch(`${API_URL}/conversations?skip=0&take=20`, {
        headers: { Authorization: `Bearer ${accessToken}` },
      });
      if (!res.ok) return;
      const fresh = ((await res.json()) as ApiConversation[]).map(toConversation);
      setConversations((prev) => {
        const ids = new Set(fresh.map((c) => c.id));
        return [...fresh, ...prev.filter((c) => !ids.has(c.id))];
      });
    } catch (err) {
      console.error("Cannot refresh conversations:", err);
    }
  }


useEffect(() => {
  if (!targetUserId || !accessToken) return;

  async function openDirect() {
    try {
      const res = await fetch(`${API_URL}/conversations`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${accessToken}`,
        },
        body: JSON.stringify({ userId: targetUserId }),
      });

      const data = await res.json();

      if (!res.ok) {
        throw new Error(data.message || "Cannot open conversation");
      }

      // Find the other member (not me)
      const otherMember = data.members.find(
        (member: any) => member.user.id !== MY_ID
      );

      const profile = otherMember?.user.profile;

      const newConversation: Conversation = {
        id: data.id,
        name: profile
          ? `${profile.firstName ?? ""} ${profile.lastName ?? ""}`.trim() ||
            profile.userName
          : "Unknown user",
        avatar: profile?.avatarUrl ?? undefined,
        lastMessage: "",
        lastMessageTime: "",
        unreadCount: 0
      };

      // Keep the conversation available for the right-side window
      setDraftPeer(newConversation);
      setSelectedId(data.id);

    } catch (err) {
      console.error("Cannot open direct conversation:", err);
    }
  }

  openDirect();
}, [targetUserId, accessToken, MY_ID, setSearchParams]);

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
    const isKnown =
    knownIdsRef.current.has(data.conversationId) || draftPeer?.id === data.conversationId;

    if (!isKnown) {
      refreshFirstPage();
      return;
    }
    const isSelected = data.conversationId === selectedId;
    const isFromMe = data.message.senderId === MY_ID;

    if (isSelected) {
      setMessages((prevMessages) => [...prevMessages, data.message]);
      if (!isFromMe) 
        markConversationAsRead(data.conversationId);
    }

  setConversations((prev) => {
    const current = prev.find(
      (c) => c.id === data.conversationId
    )

    // Existing conversation
    if (current) {
      const updated = {
        ...current,
        lastMessage: data.message.content,
        lastMessageTime: formatTime(data.message.sentAt),
        unreadCount: isSelected
          ? 0
          : !isFromMe
            ? current.unreadCount + 1
            : current.unreadCount,
      }

      return [
        updated,
        ...prev.filter((c) => c.id !== data.conversationId),
      ]
    }

    if (draftPeer?.id === data.conversationId) {
      return [
        {
          ...draftPeer,
          lastMessage: data.message.content,
          lastMessageTime: formatTime(data.message.sentAt),
          unreadCount: isSelected || isFromMe ? 0 : 1,
        },
        ...prev,
      ]
    }

    return prev;
  })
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

    if(!socket)
      return
    function handleREadConv(conversationId: string)
    {
      setConversations((prevConversations) =>
      prevConversations.map((conversation) =>
        conversation.id === conversationId
          ? { ...conversation, unreadCount: 0 }
          : conversation
      )
    );
    }

    socket.on("message:new",handleNewMessages)

    socket.on("conversation:read",handleREadConv);

    return ()=>{
      socket.off("message:new",handleNewMessages)
      socket.off("conversation:read",handleREadConv)
    }

  },[socket,selectedId,draftPeer,accessToken])



  // Load conversations when the page appears
  useEffect(() => {
    async function loadConversations() {
      setIsLoading(true);
      setError("");

      try {
        const response = await fetch(`${API_URL}/conversations?skip=0&take=20`, {
          headers: {
            Authorization: `Bearer ${accessToken}`,
          },
        });
        const data = await response.json();

        if (!response.ok) {
          throw new Error(data.message || "Cannot load conversations");
        }

        const formatted = (data as ApiConversation[]).map(toConversation);
        setConversations(formatted);
        setHasMoreConvs(formatted.length === 20);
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

  function toConversation(conversation: ApiConversation): Conversation {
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
    unreadCount: conversation.unreadCount ?? 0
  };
}

  async function loadMoreConversations() {
  if (loadingMoreConvs || !hasMoreConvs) return;
  setLoadingMoreConvs(true);
  try {
    const res = await fetch(
      `${API_URL}/conversations?skip=${conversations.length}&take=20`,
      { headers: { Authorization: `Bearer ${accessToken}` } },
    );
    if (!res.ok) throw new Error("Failed to load conversations");
    const data: ApiConversation[] = await res.json();

    setConversations((prev) => {
      const ids = new Set(prev.map((c) => c.id));
      return [...prev, ...data.map(toConversation).filter((c) => !ids.has(c.id))];
    });
    setHasMoreConvs(data.length === 20);
  } catch (err) {
    console.error(err);
  } finally {
    setLoadingMoreConvs(false);
  }
}

  // Find the selected conversation
  const selectedConversation = conversations.find((c) => c.id === selectedId) ??
  (draftPeer?.id === selectedId ? draftPeer : undefined);

  return (

      <div className="flex h-[calc(100dvh-9rem)] min-h-0 gap-5 overflow-hidden">
        <Left_side
          conversations={conversations}
          selectedId={selectedId}
          onSelect={handleSelect}
          isLoading={isLoading}
          error={error}
          onLoadMore={loadMoreConversations}
          isLoadingMore={loadingMoreConvs}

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
  );
}
