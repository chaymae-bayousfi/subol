import safetyimage from "@/images/first-aidImage.jpg";

function headsection() {
    return (
        <section id="home" className="relative isolate flex min-h-[calc(60vh-80px)] items-center overflow-hidden bg-[#101512] bg-cover bg-center px-6 py-16 text-white md:px-12 lg:px-16"
                style={{ backgroundImage: `url(${safetyimage})` }}>
        <div className="absolute inset-0 -z-10 bg-black/65" />
        <div className="absolute inset-0 -z-10 bg-gradient-to-r from-black/80 via-black/40 to-black/10" />
        <div className="mx-auto w-full max-w-6xl">
            <div className="max-w-2xl">
                <div className="p-6">
                    <h1 className="text-4xl font-semibold leading-tight tracking-tight sm:text-5xl md:text-6xl lg:text-7xl">
                        Safety & First Aid.
                    </h1>
                    <h2 className="mt-1 block text-5xl font-semibold  font-serif italic text-orange-300">
                        Adventure starts with preparation.
                    </h2>
                    <p className="mt-9 max-w-2xl text-base leading-7 text-stone-300 sm:text-lg sm:leading-8">
                        First aid information for your camping trips.
                    </p>
                </div>
            </div>
        </div>

        </section>
    );
}

export default headsection;