import ChatHeader from "./components/ChatHeader";
import { MessageList, type ApiMessage } from "./components/MessageList";
import { InputBasic } from "./components/MessageInput";
import { ButtonsD ,type ChatTab} from "./components/SearchInput";
import { useState, useEffect,useRef } from "react";
import { ConversationsList } from "./components/ConversationList";
import type { Conversation } from "./components/ConversationItem";
import { formatTime } from "./utils";
import { useAuth } from "@/context/useAuth";
import { useSocket } from "@/context/useSocket";
import { useSearchParams } from "react-router-dom";
import { toast } from "sonner";
import type { Socket } from "socket.io-client";
import { getAvatarUrl } from "@/utils/getAvatarUrl";


const API_URL = "http://localhost:3000";


interface ApiConversation {
  id: string;
  hasUnread: boolean;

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

interface ApiGroupConversation {
  id: string;
  name: string | null;
  iconUrl: string | null;
  hasUnread: boolean;
    tripId: string | null;
  messages: {
    content: string;
    sentAt: string;
    sender: { id: string; profile: { userName: string } | null };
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
  tab: ChatTab;
  onTabChange: (tab: ChatTab) => void;
}

interface RightSideProps {
  id_me : string
  conversation?: Conversation;
  messages: ApiMessage[];
  isLoading: boolean;
  error: string;
  onSend: (content: string) => void | Promise<void>;
  hasOlder: boolean;
  loadingOlder: boolean;
  onLoadOlder: () => void;
}

function Left_side({
  conversations,
  selectedId,
  onSelect,
  isLoading,
  error,
  onLoadMore,
  isLoadingMore,
  tab,
  onTabChange,
}: LeftSideProps) {
  return (
    <aside className="flex h-full w-[340px] shrink-0 flex-col overflow-hidden rounded-2xl border border-white/10 bg-[#171C1A]">
      <div className="shrink-0 space-y-3 border-b border-white/10 p-4">
        <ButtonsD active={tab} onChange={onTabChange}/>
      </div>
      {isLoading && (
        <p className="p-4 text-sm text-muted-foreground">
          Loading conversations...
        </p>
      )}
      {error && <p className="p-4 text-sm text-red-400">{error}</p>}

      {!isLoading && !error && conversations.length === 0 && (
        <p className="p-4 text-center text-sm text-muted-foreground">
          {tab === "GROUP" ? "No groups yet." : "No conversations yet."}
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
  onSend,
  hasOlder,
  loadingOlder,
  onLoadOlder,
}: RightSideProps) {

  const scrollRef = useRef<HTMLDivElement>(null);
  const lastMessageId = messages[messages.length - 1]?.id;

  useEffect(() => {
    const el = scrollRef.current;
    if (!el) return;
    el.scrollTop = el.scrollHeight;
  }, [lastMessageId, isLoading, conversation?.id]);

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
        userId={conversation.userId}
        tripId={conversation.tripId}
      />

      <div ref={scrollRef} className="min-h-0 flex-1 overflow-y-auto p-4"
      onScroll={(e) => {
          if (e.currentTarget.scrollTop <= 50 && hasOlder && !loadingOlder) onLoadOlder();
        }}
      >
        {isLoading ? (
          <p className="p-4 text-center text-sm text-muted-foreground">
            Loading messages...
          </p>
        ) : error ? (
          <p className="p-4 text-center text-sm text-red-400">{error}</p>
        ) : (
          <>
            {loadingOlder && (
                <p className="pb-2 text-center text-xs text-muted-foreground">
                  Loading older messages...
                </p>
              )}
            <MessageList
              messages={messages}
              myId={id_me}
              otherName={conversation.name}
              otherAvatar={conversation.avatar}
            />
          </>
        )}
      </div>

      <div className="border-t border-white/10 bg-white/5 p-4">
        <InputBasic onSend={onSend}/>
      </div>
    </main>
  );
}


async function markAsRead(socket: Socket, conversationId: string) {
  if (!socket.connected) return;
  try {
    const response = await socket.timeout(5000).emitWithAck("conversation:mark-read", conversationId);
    if (!response.ok)
      console.error("Failed to mark conversation as read:", response.error);
  } catch (error) {
    console.error("Mark as read failed:", error);
  }
}

function convsUrl(tab: ChatTab, skip: number) {
  const path = tab === "GROUP" ? "/conversations/groups" : "/conversations";
  return `${API_URL}${path}?skip=${skip}`;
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
    avatar: getAvatarUrl(other?.avatarUrl),
    lastMessage: lastMessage?.content ?? "",
    lastMessageTime: lastMessage ? formatTime(lastMessage.sentAt) : "",
    hasUnread: conversation.hasUnread ?? false,
    userId: conversation.members[0]?.user.id,
  };
}

function mapConvs(tab: ChatTab, myId: string, data: ApiConversation[] | ApiGroupConversation[]): Conversation[] {
  if (tab === "DIRECT") return (data as ApiConversation[]).map(toConversation);

  return (data as ApiGroupConversation[]).map((g) => {
    const last = g.messages[0];
    const who = last?.sender.id === myId ? "You" : last?.sender.profile?.userName ?? "";
    return {
      id: g.id,
      name: g.name || "Group",
      avatar: getAvatarUrl(g.iconUrl),
      lastMessage: last ? `${who}: ${last.content}` : "No messages yet",
      lastMessageTime: last ? formatTime(last.sentAt) : "",
      hasUnread: g.hasUnread ?? false,
      tripId: g.tripId ?? undefined,
    };
  });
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


  const [tab, setTab] = useState<ChatTab>(searchParams.get("tab") === "GROUP" ? "GROUP" : "DIRECT");

  const targetUserId = searchParams.get("userId");

  const selectedId = searchParams.get("c");

  const [hasOlder, setHasOlder] = useState(false);
  const [loadingOlder, setLoadingOlder] = useState(false);


  function setSelectedId(id: string) {
    setSearchParams({ c: id }, { replace: true });
  }
  


  const [hasMoreConvs, setHasMoreConvs] = useState(true);
  const [loadingMoreConvs, setLoadingMoreConvs] = useState(false);

  const knownIdsRef = useRef<Set<string>>(new Set());



  function handleTabChange(next: ChatTab) {
    if (next === tab) return;
    setTab(next);
    setConversations([]);
    setHasMoreConvs(true);
    setSearchParams({}, { replace: true });
  }

  useEffect(() => {
    knownIdsRef.current = new Set(conversations.map((c) => c.id));
  }, [conversations]);

  async function refreshFirstPage() {
    try {
      const res = await fetch(convsUrl(tab,0), {
        headers: { Authorization: `Bearer ${accessToken}` },
      });
      if (!res.ok) return;
      const fresh = mapConvs(tab,MY_ID,await res.json());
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
        (member: ApiConversation["members"][number]) => member.user.id !== MY_ID
      );

      const profile = otherMember?.user.profile;

      const newConversation: Conversation = {
        id: data.id,
        name: profile
          ? `${profile.firstName ?? ""} ${profile.lastName ?? ""}`.trim() ||
            profile.userName
          : "Unknown user",
        avatar: getAvatarUrl(profile?.avatarUrl),
        lastMessage: "",
        lastMessageTime: "",
        hasUnread: false,
        userId: otherMember?.user.id,
      };
      setTab("DIRECT");
      setConversations((prev) =>
        prev.some((c) => c.id === newConversation.id) ? prev : [newConversation, ...prev]
      );
      setSearchParams({ userId: targetUserId!, c: data.id }, { replace: true });

    } catch (err) {
      toast.error(err instanceof Error ? err.message : "Cannot open conversation")
    }
  }

  openDirect();
}, [targetUserId, accessToken, MY_ID, setSearchParams]);


  async function loadOlderMessages() {
    if (!selectedId || loadingOlder || !hasOlder) return;
    setLoadingOlder(true);
    try {
      const res = await fetch(
        `${API_URL}/conversations/${selectedId}/messages?skip=${messages.length}`,
        { headers: { Authorization: `Bearer ${accessToken}` } },
      );
      if (!res.ok) throw new Error("Failed to load messages");
      const data = await res.json();

      setMessages((prev) => {
        const ids = new Set(prev.map((m) => m.id));
        return [...data.messages.filter((m: ApiMessage) => !ids.has(m.id)), ...prev];
      });
      setHasOlder(data.messages.length === 20);
    } catch {
      toast.error("Couldn't load older messages");
    } finally {
      setLoadingOlder(false);
    }
  }


  async function handleSendMessage(content: string) {
  if (!selectedId) return;

  if(!socket || !socket.connected)
  {
    throw new Error("Not connected to chat server")
  }

  const response = await socket.timeout(5000).emitWithAck("message:send",{conversationId:selectedId,content:content})

  if (!response.ok) {
    throw new Error(response.error || "Failed to send message");
  }

}


function handleNewMessages(data:{conversationId:string,type:ChatTab,message:ApiMessage})
{
    const isKnown = knownIdsRef.current.has(data.conversationId);
    if (!isKnown) {
      if(data.type === tab)
        refreshFirstPage();
      return;
    }
    const isSelected = data.conversationId === selectedId;
    const isFromMe = data.message.senderId === MY_ID;

    if (isSelected) {
      setMessages((prevMessages) => [...prevMessages, data.message]);
      if (!isFromMe && socket) 
        markAsRead(socket,data.conversationId);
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
        hasUnread: isSelected ? false : !isFromMe ? true : current.hasUnread,
      }

      return [
        updated,
        ...prev.filter((c) => c.id !== data.conversationId),
      ]
    }


    return prev;
  })
}

  const newMessageRef = useRef(handleNewMessages);
  useEffect(() => {
    newMessageRef.current = handleNewMessages;
  });



  

  useEffect(()=>{

    if(!socket)
      return
    function onNewMessage(data: { conversationId: string; type:ChatTab; message: ApiMessage }) {
      newMessageRef.current(data);
    }
    function handleREadConv(conversationId: string)
    {
      setConversations((prevConversations) =>
      prevConversations.map((conversation) =>
        conversation.id === conversationId
          ? { ...conversation, hasUnread: false }
          : conversation
      )
    );
    }

    socket.on("message:new",onNewMessage)

    socket.on("conversation:read",handleREadConv);

    return ()=>{
      socket.off("message:new",onNewMessage)
      socket.off("conversation:read",handleREadConv)
    }

  },[socket])



  // Load conversations when the page appears
  useEffect(() => {
    if(!accessToken)
        return
    
    const controller = new AbortController();
    async function loadConversations() {
      setIsLoading(true);
      setError("");

      try {
        const response = await fetch(convsUrl(tab,0), {
          headers: {
            Authorization: `Bearer ${accessToken}`,
          },
          signal: controller.signal,
        });
        const data = await response.json();

        if (!response.ok) {
          throw new Error(data.message || "Cannot load conversations");
        }

        const formatted = mapConvs(tab,MY_ID,data);
        setConversations((prev) => {
          const ids = new Set(formatted.map((c) => c.id));
          return [...prev.filter((c)=>!ids.has(c.id)), ...formatted];
        });
        setHasMoreConvs(formatted.length === 20);
      } catch (err) {
        if(controller.signal.aborted)
          return;

        setError(
          err instanceof Error
            ? err.message
            : "Unable to connect to the server.",
        );
      } finally {
        if(!controller.signal.aborted)
          setIsLoading(false);
      }
    }

    loadConversations();
    return () => {
      controller.abort();
    };
  }, [accessToken,tab,MY_ID]);

  // Load messages whenever selectedId changes
  useEffect(() => {
    if (!selectedId) {
      return;
    }

    const controller = new AbortController();

    async function loadMessages() {
      setIsMessagesLoading(true);
      setMessagesError("");
      setMessages([]);
      setHasOlder(false);
      try {
        const response = await fetch(
          `${API_URL}/conversations/${selectedId}/messages?skip=0`,
          {
            headers: {
              Authorization: `Bearer ${accessToken}`,
            },
            signal: controller.signal,
          },
        );

        const data = await response.json();
       

        if (!response.ok) {
          throw new Error(data.message || "Cannot load messages");
        }

        setMessages(data.messages as ApiMessage[]);
        setHasOlder(data.messages.length === 20);
      } catch (err) {
        if(controller.signal.aborted)
          return;

        setMessagesError(
          err instanceof Error
            ? err.message
            : "Unable to connect to the server.",
        );
      } finally {
        if(!controller.signal.aborted)
          setIsMessagesLoading(false);
      }
    }
    loadMessages();
    return()=>{
      controller.abort();
    }
  }, [selectedId,accessToken]);

  useEffect(() => {
  if (!selectedId || !socket) return;

  const conversationId = selectedId;

  function markRead() {
    if(socket)
      markAsRead(socket,conversationId);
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


  async function loadMoreConversations() {
  if (loadingMoreConvs || !hasMoreConvs) return;
  setLoadingMoreConvs(true);
  try {
    const res = await fetch(
      convsUrl(tab,conversations.length),
      { headers: { Authorization: `Bearer ${accessToken}` } },
    );
    if (!res.ok) throw new Error("Failed to load conversations");
    const data: ApiConversation[] = await res.json();

    setConversations((prev) => {
      const ids = new Set(prev.map((c) => c.id));
      return [...prev, ...mapConvs(tab,MY_ID,data).filter((c) => !ids.has(c.id))];
    });
    setHasMoreConvs(data.length === 20);
  } catch {
    toast.error("Couldn't load more conversations")
  } finally {
    setLoadingMoreConvs(false);
  }
}

  // Find the selected conversation
  const selectedConversation = conversations.find((c) => c.id === selectedId)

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
          tab={tab}
          onTabChange={handleTabChange}

        />

        <Right_side
          id_me={MY_ID}
          conversation={selectedConversation}
          messages={messages}
          isLoading={isMessagesLoading}
          error={messagesError}
          onSend={handleSendMessage}
          hasOlder={hasOlder}
          loadingOlder={loadingOlder}
          onLoadOlder={loadOlderMessages}
        />
      </div>
  );
}
