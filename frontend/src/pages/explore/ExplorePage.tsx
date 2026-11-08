import ExploreHero from "./components/ExploreHero";
import DestinationFilters from "./components/DestinationFilters";
import DestinationCard from "./components/DestinationCard";
import ActivitiesCard from "./components/ActivitiesCard";
import { useState } from "react"
import beachMakram from "../../images/beachMakram.jpg"
import fahssLmahr from "../../images/fahssLmahr.jpg"
import Merzouga from "../../images/Merzouga.jpg"
import swiming from "../../images/swiming.jpg"
import hiking from "../../images/hiking.jpg"
import sandboarding from "../../images/sandboarding.jpg"

function ExplorePage(){
    const[destination, setDestination] = useState("");
    const[activity, setActivity] = useState("");
    const[direction, setDirection] = useState("");
    const[season, setSeason] = useState("");
    const destinations =[
        {
            name:"Beach Makram",
            description: "Makram Beach is a hidden coastal escape surrounded by the beautiful Rif Mountains and the clear blue waters of the Mediterranean Sea. Known for its natural scenery  and peaceful atmosphere, it is an ideal destination for  visitors looking to disconnect from busy city life and  enjoy nature. Its secluded setting makes it especially appealing for relaxing by the sea, enjoying the sound of the waves, and spending quiet moments with family or friends.",
            season: "Summer",
            activities: ["swimming", "fishing", "walking"],
            region: "North",
            category: "Beach Escape",
            location: "Rouadi, Al Hociema",
            duration: "From 1 to 3 Days",
            image: beachMakram,
        },
        {
            name:"Fahss Lmahr",
            description: "Discover the natural beauty of Fahs Lamhar, a peaceful mountain plateau near Tetouan, surrounded by green hills, rocky landscapes, and breathtaking views. Visitors can explore the area, enjoy the fresh mountain air, and hike up to  the summit of Jbel Lbyed (Jbel Labyad), where they can admire panoramic views of the surrounding mountains, the Mediterranean coast, and Smir Dam. It's a  perfect escape for hiking, photography",
            season: "Winter",
            activities: ["Hiking", "Photography", "Montain Trekking"],
            region: "North",
            category: "Mountain Escape",
            location: "Tetouan, Village Sadina",
            duration: "From 1 to 3 Days",
            image: fahssLmahr,
        },
        {
            name:"Erg Chebbi",
            description: "Discover the breathtaking beauty of Merzouga-Erg Chebbi, where vast golden sand dunes stretch across the Sahara  Desert. Enjoy camel rides at sunset, try sandboarding on the dunes, or explore the desert on a 4*4 adventure. As night falls, relax at a desert camp, enjoy traditional  music, and admire the star-filled sky. It's a perfect  destination for adventure, peaceful moments, and an  unforgettable camping experience in Morocco.",
            season: "Spring/Autumn",
            activities: ["Stargazing", "Sandboarding", "Camel Trekking"],
            region: "South-East",
            category: "Desert Adventure",
            location: "Merzouga, Erg Chebbi",
            duration: "From 3 to 5 Days",
            image: Merzouga,
        },
    ]
    const activities =[
        {
            name: "Mediterranean Sea Swimming",
            description: "Enjoy the refreshing water, cool off on warm days, and relax while surrounded by beautiful natural  scenery. Always choose a safe swimming area.",
            image: swiming,
            category: "COASTAL ESCAPE",
            difficulty: "EASY",
            location:"OCEAN DIPPING",
        },
        {
            name: "Mediterranean Sea Swimming",
            description: "Explore scenic trails, discover hidden natural landscapes, and enjoy breathtaking views while connecting with nature.",
            image: hiking,
            category: "MOUNTAIN TREK",
            difficulty: "MODERATE",
            location:"TRAIL EXPLORATION",
        },
        {
            name: "Sandboarding",
            description: "Experience the thrill of sliding down golden sand dunes on a board. It's a fun desert adventure.",
            image: sandboarding,
            category: "Desert SPORT",
            difficulty: "ALL LEVELS",
            location:"DUNE RIDING",
        },
    ]
    const filterDestinations = destinations.filter((item) => {
        return (
            (
            item.name.toLowerCase().includes(destination.toLowerCase()) ||
            item.region.toLowerCase().includes(destination.toLowerCase()) ||
            item.location.toLowerCase().includes(destination.toLowerCase()) ||
            item.category.toLowerCase().includes(destination.toLowerCase()) || 
            item.activities.some((activity) =>
                activity.toLowerCase().includes(destination.toLowerCase())
                )
            )
            &&
            (
                activity === "" ||
                 item.activities.some((itemActivity) =>
                    itemActivity.toLowerCase() === activity.toLowerCase()
                )
            )
            &&
            (
                direction === "" ||
                item.region.toLowerCase() === direction.toLowerCase()
                
            )
            &&
            (
                season === "" ||
                 item.season.toLowerCase().includes(season.toLowerCase())
            )
        );
    });
    return (
    <>
        <ExploreHero />
        <DestinationFilters 
            destination={destination}
            setDestination={setDestination}
            activity={activity}
            setActivity={setActivity}
            direction={direction}
            setDirection={setDirection}
            season={season}
            setSeason={setSeason}
        />
        <DestinationCard destinations={filterDestinations}/>
        {filterDestinations.length === 0 && (
            <p className= "text-center text-lg font-semibold"> No destination found. Try another name</p>
        )}
        <ActivitiesCard activities={activities}/>
    </>
    );
}
export default ExplorePage;