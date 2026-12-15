import Desc from "./components/Desc"
import FriendsList from "./components/FriendsList"
import SuggestedFriends from "./components/FriendSuggestions"
import FriendRequests from "./components/FriendRequests"
import { useAuth } from "@/context/useAuth";
import { useEffect,useRef, useState } from "react"
import { useSocket } from "@/context/useSocket";
import { toast } from "sonner";
import type { Friend, FriendRequest, Suggestion } from "./types/friends_type";





export default function FriendsPage(){

    const { accessToken,apiFetch } = useAuth();
    const [friends,setFriends] = useState<Friend[]>([])
    const [requests,setRequests] = useState<FriendRequest[]>([])
    const [suggestions,setSuggestions] = useState<Suggestion[]>([])
    const [isLoading, setIsLoading] = useState(true);
    const [error, setError] = useState("");
    const socket = useSocket();

    const [hasMore, setHasMore] = useState(true)
    const [isLoadingMore, setIsLoadingMore] = useState(false)

    const [hasMoreRequests, setHasMoreRequests] = useState(true)
    const [loadingRequests, setLoadingRequests] = useState(false)

    const [hasMoreSuggestions, setHasMoreSuggestions] = useState(true)
    const [loadingSuggestions, setLoadingSuggestions] = useState(false)

    const [presence, setPresence] = useState<Record<string, boolean>>({});  
 
    const friendsWithPresence = friends.map((f) =>                            
        f.userId in presence ? { ...f, isOnline: presence[f.userId] } : f     
    );
    const cancelledIds = useRef(new Set<string>());

    useEffect(()=>{
        if(!accessToken)
        {
            return
        }
        async function load_all()
        {
            try
            {

            
                const [friendsRes, requestsRes, suggestionsRes] = await Promise.all([
                apiFetch(`/friends`),
                apiFetch(`/friends/requests`),
                apiFetch(`/friends/suggestions`),
                ]);

                if (!friendsRes.ok || !requestsRes.ok || !suggestionsRes.ok)
                    throw new Error("Failed to load data");
                const [friendsData, requestsData, suggestionsData] = await Promise.all([
                friendsRes.json(),
                requestsRes.json(),
                suggestionsRes.json(),
                ]);
                setFriends(friendsData)
                setHasMore(friendsData.length === 20)
                setRequests((prev) => {
                    const fetched = (requestsData as FriendRequest[]).filter((r) => !cancelledIds.current.has(r.friendshipId));
                    const ids = new Set(fetched.map((r) => r.friendshipId));
                    return [...prev.filter((r) => !ids.has(r.friendshipId)), ...fetched];
                })
                setSuggestions(suggestionsData)
                setHasMoreRequests(requestsData.length === 20)
                setHasMoreSuggestions(suggestionsData.length === 20)
                
            }
            catch(error)
            {
                setError(error instanceof Error ? error.message:"Unable to load data")
            }
            finally
            {
                setIsLoading(false)
            }
        }
        load_all()
    },[accessToken])


    useEffect(() => {
      if (!socket) return;

      const handleFriendOnline = ({ userId }: { userId: string }) => {
        setPresence((prev) => ({ ...prev, [userId]: true }));
      };

      const handleFriendOffline = ({ userId }: { userId: string }) => {
        setPresence((prev) => ({ ...prev, [userId]: false }));
      };

      const handleRequestSent = ({receiverId} : {receiverId:string}) =>{
        setSuggestions((prev) => prev.filter((s) => s.userId !== receiverId));
      }

      const handleRequestReceived = (newRequest: FriendRequest) =>{
         setRequests((prev) => prev.some((r) => r.friendshipId === newRequest.friendshipId) ? prev : [newRequest, ...prev]);
         setSuggestions((prev) => prev.filter((s) => s.userId !== newRequest.userId));
       }
      const handleRequestCancelled = ({ friendshipId }: { friendshipId: string }) => {
        cancelledIds.current.add(friendshipId);
        setRequests((prev) => prev.filter((r) => r.friendshipId !== friendshipId));
       }



      socket.on("friend:online", handleFriendOnline);
      socket.on("request_sent",handleRequestSent);
      socket.on("request_received", handleRequestReceived);
      socket.on("request_cancelled", handleRequestCancelled);
      socket.on("friend:offline", handleFriendOffline);


      return () => {
        socket.off("friend:online", handleFriendOnline);
        socket.off("friend:offline", handleFriendOffline);
        socket.off("request_sent", handleRequestSent);
        socket.off("request_cancelled", handleRequestCancelled);
        socket.off("request_received", handleRequestReceived);
      }
  }, [socket]);


  async function loadMoreFriends() {
      if (isLoadingMore || !hasMore) return;
      setIsLoadingMore(true);
      try {
          const res = await apiFetch(`/friends?skip=${friends.length}`);
          if (!res.ok) throw new Error("Failed to load friends");
          const data: Friend[] = await res.json();

          setFriends(prev => {
              const ids = new Set(prev.map(f => f.friendshipId));
              return [...prev, ...data.filter(f => !ids.has(f.friendshipId))];
          });
          setHasMore(data.length === 20);
      } catch {
          toast.error("Couldn't load more");
      } finally {
          setIsLoadingMore(false);
      }
  }

  async function loadMoreRequests() {
    if (loadingRequests || !hasMoreRequests) return;
    setLoadingRequests(true);
    try {
        const res = await apiFetch(`/friends/requests?skip=${requests.length}`);
        if (!res.ok) throw new Error("Failed to load requests");
        const data: FriendRequest[] = await res.json();

        setRequests(prev => {
            const ids = new Set(prev.map(r => r.friendshipId));
            return [...prev, ...data.filter(r => !ids.has(r.friendshipId))];
        });
        setHasMoreRequests(data.length === 20);
    } catch {
        toast.error("Couldn't load more");
    } finally {
        setLoadingRequests(false);
    }
}

async function loadMoreSuggestions() {
    if (loadingSuggestions || !hasMoreSuggestions) return;
    setLoadingSuggestions(true);
    try {
        const res = await apiFetch(`/friends/suggestions?skip=${suggestions.length}`);
        if (!res.ok) throw new Error("Failed to load suggestions");
        const data: Suggestion[] = await res.json();

        setSuggestions(prev => {
            const ids = new Set(prev.map(s => s.userId));
            return [...prev, ...data.filter(s => !ids.has(s.userId))];
        });
        setHasMoreSuggestions(data.length === 20);
    } catch {
        toast.error("Couldn't load more");
    } finally {
        setLoadingSuggestions(false);
    }
}




    async function handleAdd(userId: string) {
      if (!socket || !socket.connected)
      {
        toast.error("You're offline. Try again in a moment.");
         return;
      }

      try {
        const response = await socket
        .timeout(5000)
        .emitWithAck("request_friendship", userId);

        if (!response.ok) {
          toast.error(response.error || "Failed to send request")
          return;
        }
        toast.success("Friend Request sent")
        
      } catch {
        toast.error("Server not responding, try again")
      }
  }

  async function handleAccept(friendshipId: string) {
    const item = requests.find((r) => r.friendshipId === friendshipId);
    setRequests((prev) => prev.filter((r) => r.friendshipId !== friendshipId));

    try {
      const res = await apiFetch(`/friends/${friendshipId}/accept`, {
        method: "POST",
      });
      if (!res.ok) {
        const data = await res.json();
        if (res.status === 400 || res.status === 404) {
          toast.error(data.message || "This request no longer exists");
          return;
        }
        throw new Error(data.message || "Failed to accept request");
      }
      const data = await res.json()
      setFriends((prev) => [data.sender, ...prev])
      toast.success("Request accepted")

    } catch (err) {
      if (item)
        setRequests((prev) => prev.some((r) => r.friendshipId === friendshipId) ? prev : [item, ...prev]);
      toast.error(err instanceof Error ? err.message : "Failed to accept request")
    }
  }

  async function handleDecline(friendshipId: string) {
    const item = requests.find((r) => r.friendshipId === friendshipId);
    setRequests((prev) => prev.filter((r) => r.friendshipId !== friendshipId));

    try {
      const res = await apiFetch(`/friends/${friendshipId}/decline`, {
        method: "POST",
      });
      if (!res.ok) {
        const data = await res.json();
        if (res.status === 400 || res.status === 404) {
          toast.error(data.message || "This request no longer exists");
          return;
        }
        throw new Error(data.message || "Failed to decline request");
      }
      toast.success("Request Declined")

    } catch (err) {
      if (item)
        setRequests((prev) => prev.some((r) => r.friendshipId === friendshipId) ? prev : [item, ...prev]);
      toast.error(err instanceof Error ? err.message : "Failed to decline request")
    }
  }
    

  async function handleRemove(friendshipId: string) {
    const item = friends.find((f) => f.friendshipId === friendshipId);
    setFriends((prev) => prev.filter((f) => f.friendshipId !== friendshipId));

    try {
      const res = await apiFetch(`/friends/${friendshipId}/remove`, {
        method: "POST",
      });
      if (!res.ok) {
        const data = await res.json();
        if (res.status === 400 || res.status === 404) {
          toast.error(data.message || "This friend was already removed");
          return;
        }
        throw new Error(data.message || "Failed to remove friend");
      }
      toast.success("Friend Removed")

    } catch (err) {
        if (item)
          setFriends((prev) => prev.some((f) => f.friendshipId === friendshipId) ? prev : [item, ...prev]);
      toast.error(err instanceof Error ? err.message : "Failed to remove friend")
    }
  }
    
    if (isLoading) {
    return (
      <>
        <Desc />
        <div className="p-8 text-center text-muted-foreground">
          Loading your friends...
        </div>
      </>
    );
  }

    if (error) {
        return (
        <>
            <Desc />
            <div className="p-8 text-center text-red-400">
            {error}
            </div>
        </>
        );
    }

    return (
        <>
        
        <div>
            <Desc />
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-[1.15fr_1fr] gap-6 mt-7">

            {/* Left column */}
            <div className="flex flex-col gap-7">
                <FriendsList friends={friendsWithPresence} onRemove={handleRemove} onLoadMore={loadMoreFriends} isLoadingMore={isLoadingMore}/>
                <SuggestedFriends suggestions={suggestions} onAdd={handleAdd} onLoadMore={loadMoreSuggestions} isLoadingMore={loadingSuggestions}/>
            </div>

            {/* Right column */}
            <div>
                <FriendRequests requests={requests} onAccept={handleAccept} onDecline={handleDecline} onLoadMore={loadMoreRequests} isLoadingMore={loadingRequests}/>
            </div>

        </div>
        </>
    )
}

