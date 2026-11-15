import Desc from "./components/Desc"
import FriendsList from "./components/FriendsList"
import SuggestedFriends from "./components/FriendSuggestions"
import FriendRequests from "./components/FriendRequests"
import { fakeFriends } from "../dashboard/data/friends"
import { fakeSuggestions } from "../dashboard/data/friends"
import { fakeRequests } from "../dashboard/data/friends"

export default function FriendsPage(){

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

