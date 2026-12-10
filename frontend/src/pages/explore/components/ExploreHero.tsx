import heroImage from "../../../images/explore-hero.jpg"
import { Compass } from 'lucide-react';
import { useAuth} from "@/context/useAuth";


function ExploreHero(){
    const {user} = useAuth();
    return(
        <div className="relative isolate flex min-h-[calc(8vh)] items-center overflow-hidden mx-2 rounded-3xl bg-[#101512] bg-cover bg-center px-6 pb-24 pt-8 text-white md:px-12 lg:px-18"
            style = {{backgroundImage:`url(${heroImage})`}}>
            <div className="absolute inset-0 bg-black/65"></div>
            <div className="relative z-10">
            <div className="mb-40 inline-flex items-center gap-2 rounded-full bg-white/10 px-3 py-1.5 text-xs font-medium tracking-wider text-orange-300 border border-white/15">
                <Compass size={14}/>
                EXPEDITION & BIVOUAC DISCOVERY
            </div>
            <h1 className="text-3xl font-bold leading-tight md:text-5xl">
                EXPLORE THE OUTDOORS,
                <span className="font-serif italic text-lime-200 "> {user?.profile?.firstName}</span>

            </h1>
                <p className="mt-1 max-w-3xl text-lg leading-7 text-white/90 md:text-xl">
                Discover beautiful camping spots across Morocco, explore outdoor activities, and find the perfect place for your next adventure. Get useful information about each destination before you go.
                </p>
                <p className="mt-7  text-xl text-[#B9D8B1]">
                Silence<span className="mx-2 relative -top-1">.</span> sand <span className="mx-2 relative -top-1">.</span> starlight
                </p>

        </div>
        </div>
    );
}
export default ExploreHero;

