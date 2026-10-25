import ExploreHero from "./components/ExploreHero";
import DestinationFilters from "./components/DestinationFilters";
import DestinationCard from "./components/DestinationCard";

function ExplorePage(){
    return (
    <>
        <ExploreHero />
        <DestinationFilters />
        <DestinationCard />
    </>
    );
}
export default ExplorePage;