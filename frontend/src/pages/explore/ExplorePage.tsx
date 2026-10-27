import ExploreHero from "./components/ExploreHero";
import DestinationFilters from "./components/DestinationFilters";
import DestinationCard from "./components/DestinationCard";
import ActivitiesCard from "./components/ActivitiesCard";

function ExplorePage(){
    return (
    <>
        <ExploreHero />
        <DestinationFilters />
        <DestinationCard />
        <ActivitiesCard />
    </>
    );
}
export default ExplorePage;