import Desc from "./components/Desc"
import FriendsList from "./components/FriendsList"
import SuggestedFriends from "./components/FriendSuggestions"
import FriendRequests from "./components/FriendRequests"
import { useAuth } from "@/context/useAuth";
import { useEffect, useState } from "react"
import { useSocket } from "@/context/SocketProvider";

const API_URL = 'http://localhost:3000';

export interface Friend {
  friendshipId: string;
  userId: string;
  userName: string;
  firstName: string | null;
  lastName: string | null;
  avatarUrl: string | null;
  isOnline: boolean;
}

export interface FriendRequest {
  friendshipId: string;
  fromUserId: string;
  userName: string;
  firstName: string | null;
  lastName: string | null;
  avatarUrl: string | null;
  createdAt: string;
}

export interface Suggestion {
  userId: string;
  userName: string;
  firstName: string | null;
  lastName: string | null;
  avatarUrl: string | null;
}

export default function FriendsPage(){

    const { accessToken } = useAuth();
    const [friends,setFriends] = useState<Friend[]>([])
    const [requests,setRequests] = useState<FriendRequest[]>([])
    const [suggestions,setSuggestions] = useState<Suggestion[]>([])
    const [isLoading, setIsLoading] = useState(true);
    const [error, setError] = useState("");
    const socket = useSocket();


    useEffect(()=>{
        if(!accessToken)
        {
            setIsLoading(false)
            return
        }
        setIsLoading(true)
        async function load_all()
        {
            try
            {
                const headers = { Authorization: `Bearer ${accessToken}` };

            
                const [friendsRes, requestsRes, suggestionsRes] = await Promise.all([
                fetch(`${API_URL}/friends`, { headers }),
                fetch(`${API_URL}/friends/requests`, { headers }),
                fetch(`${API_URL}/friends/suggestions`, { headers }),
                ]);

                if (!friendsRes.ok || !requestsRes.ok || !suggestionsRes.ok)
                    throw new Error("Failed to load data");
                const [friendsData, requestsData, suggestionsData] = await Promise.all([
                friendsRes.json(),
                requestsRes.json(),
                suggestionsRes.json(),
                ]);
                setFriends(friendsData)
                setRequests(requestsData)
                setSuggestions(suggestionsData)
                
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
        setFriends(prev =>
          prev.map(friend =>
            friend.userId === userId
              ? { ...friend, isOnline: true }
              : friend
          )
        );
      };

      const handleFriendOffline = ({ userId }: { userId: string }) => {
        setFriends(prev =>
          prev.map(friend =>
            friend.userId === userId
              ? { ...friend, isOnline: false }
              : friend
          )
        );
      };

      const handleRequestSent = ({receiverId} : {receiverId:string}) =>{
        setSuggestions((prev) => prev.filter((s) => s.userId !== receiverId));
      }

       const handleRequestReceived = (newRequest: FriendRequest) =>{
         setSuggestions((prev) => prev.filter((s) => s.userId !== newRequest.fromUserId));
         setRequests((prev) => [...prev, newRequest]);
       }

       const handleAcceptReq = (data:{friendshipId:string,newFriend:Friend}) =>{
        setRequests((prev) => prev.filter((s) => s.friendshipId !== data.friendshipId))
        setFriends((prev) => [...prev,data.newFriend])
       }

       const handleReqAccepted = (newFriend: Friend) =>{
        setFriends((prev)=>[...prev,newFriend])
       }

       const handleDecRequest = (friendshipId:string) =>{
        setRequests((prev)=>prev.filter((s)=>s.friendshipId !== friendshipId))
       }


      socket.on("friend:online", handleFriendOnline);
      socket.on("request_sent",handleRequestSent);
      socket.on("request_received", handleRequestReceived);
      socket.on("friend_added", handleAcceptReq);
      socket.on("reqest_accepted", handleReqAccepted);
      socket.on("req_declined", handleDecRequest);
      socket.on("friend:offline", handleFriendOffline);


      return () => {
        socket.off("friend:online", handleFriendOnline);
        socket.off("friend:offline", handleFriendOffline);
        socket.off("request_sent", handleRequestSent);
        socket.off("request_received", handleRequestReceived);
        socket.off("friend_added", handleAcceptReq);
        socket.off("reqest_accepted", handleReqAccepted);
        socket.off("req_declined", handleDecRequest);

      }
  }, [socket]);



    

    async function handleAdd(userId: string) {
      if (!socket || !socket.connected) return;

      try {
        const response = await socket
        .timeout(5000)
        .emitWithAck("request_friendship", userId);

        if (!response.ok) {
          console.error("Failed to send a request:", response.error);
          return;
        }
        
      } catch (err) {
        console.error("Failed to send friend request:", err);
      }
  }

  async function handleAccept(friendshipId: string) {
    if (!socket || !socket.connected) return;

    try {
      const response = await socket
        .timeout(5000)
        .emitWithAck("accept_req", friendshipId);

        if (!response.ok) {
          console.error("Failed to accept a request:", response.error);
          return;
        }
    } catch (err) {
      console.error("Failed to accept friend request:", err);
    }
  }

  async function handleDecline(friendshipId: string) {
    if (!socket || !socket.connected) return;

    try {
      const response = await socket
        .timeout(5000)
        .emitWithAck("decline_req", friendshipId);

        if (!response.ok) {
          console.error("Failed to decline a request:", response.error);
          return;
        }
    } catch (err) {
      console.error("Failed to decline friend request:", err);
    }
  }
    

  async function handleRemove(friendshipId: string) {
    const previous = friends;
    setFriends((prev) => prev.filter((f) => f.friendshipId !== friendshipId));

    try {
      const res = await fetch(`${API_URL}/friends/${friendshipId}/remove`, {
        method: "POST",
        headers: { Authorization: `Bearer ${accessToken}` },
      });
      if (!res.ok) {
        const data = await res.json().catch(() => ({}));
        throw new Error(data.message || "Failed to decline request");
      }
    } catch (err) {
      setFriends(previous);
      console.error("Failed to decline friend request:", err);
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
                <FriendsList friends={friends} onRemove={handleRemove}/>
                <SuggestedFriends suggestions={suggestions} onAdd={handleAdd}/>
            </div>

            {/* Right column */}
            <div>
                <FriendRequests requests={requests} onAccept={handleAccept} onDecline={handleDecline}/>
            </div>

        </div>
        </>
    )
}

