import SafetyGuidesSection from './components/SafetySection';

function FirstAidsPage() {
    return (
        <>
            <div className="p-6">
                <h1 className="text-3xl font-bold">
                    Safety & First Aid
                </h1>

                <p className="text-gray-400 mt-2">
                    First aid information for your camping trips.
                </p>
            </div>

            <SafetyGuidesSection />
        </>
    );
}

export default FirstAidsPage;