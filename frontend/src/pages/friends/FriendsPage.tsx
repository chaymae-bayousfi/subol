import Desc from "./components/Desc"
import FriendsList from "./components/FriendsList"
import SuggestedFriends from "./components/FriendSuggestions"
import FriendRequests from "./components/FriendRequests"
import { fakeFriends } from "../dashboard/data/friends"
import { fakeSuggestions } from "../dashboard/data/friends"
import { fakeRequests } from "../dashboard/data/friends"
import { useAuth } from "@/context/useAuth";
import { useState } from "react"

const API_URL = 'http://localhost:3000';

interface Friend {
  friendshipId: string;
  userId: string;
  userName: string;
  firstName: string | null;
  lastName: string | null;
  avatarUrl: string | null;
  isOnline: boolean;
}

interface FriendRequest {
  friendshipId: string;
  fromUserId: string;
  userName: string;
  firstName: string | null;
  lastName: string | null;
  avatarUrl: string | null;
  createdAt: string;
}


export default function FriendsPage(){

    const { accessToken, user } = useAuth();
    const [friends,setFriends] = useState<Friend[]>([])
    const [requests,setRequests] = useState<FriendRequest[]>([])

    const MY_ID = user?.id

    

    function handleAccept() {
        
    }

    function handleDecline() {
        
    }

    function handleAdd() {
        
    }
    return (
        <>
        
        <div>
            <Desc />
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-[1.15fr_1fr] gap-6 mt-7">

            {/* Left column */}
            <div className="flex flex-col gap-7">
                <FriendsList friends={fakeFriends}/>
                <SuggestedFriends suggestions={fakeSuggestions} onAdd={handleAdd}/>
            </div>

            {/* Right column */}
            <div>
                <FriendRequests requests={fakeRequests} onAccept={handleAccept} onDecline={handleDecline}/>
            </div>

        </div>
        </>
    )
}

