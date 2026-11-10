import { useState } from "react";
import CreateTripForm from "./components/CreateTripForm";
import type { CreateTripFormData, TripInfoField } from "./types/trip";


const initialFormData : CreateTripFormData = {
	title : "",
	description : "",
	mainDestinationId: null,
	startDate : "",
	endDate : "",
	maxParticipants : 15,
	difficulty : "BEGINNER",
	itineraryItems : [],
	coverImage : null,
};



export default function CreateTripPage()
{
	const [currentStep, setCurrentStep] = useState(1);

	const [formData, setFormData] =  useState<CreateTripFormData>(initialFormData);

	const handleNext = () =>{
		if(currentStep < 3)
		{
			setCurrentStep((previousStep) => previousStep + 1);
		}
		else {
			console.log("Trip form data", formData);
		}
	};

	const handleBack = () => {
		if (currentStep > 1)
		{
			setCurrentStep((previousStep) => previousStep- 1);
		}
	};

	const handleChange = (
		field :TripInfoField,
		value : string | number | null) => {
			setFormData((previousData) => ({
				...previousData,
				[field] : value,
			}));
	};



	return (
		<main className="min-h-screen bg-[#111413] px-4 py-10 text-[#e1e3e1] sm:px-8" >
			<div className="mx-auto max-w-4xl">
				<div className="mb-10">
					<p className="mb-3 text-xs font-semibold uppercase tracking-[0.2em] text-[#accfb6]">
						Create an expedition
					</p>
					<h1 className="font-serif text-3xl font-semibold sm:text-4xl">
						Plan your next adventure
					</h1>
					<p className="mt-3 max-w-2xl text-sm leading-6 text-[#c2c8c1]">
						Bring your travel plans to life, Share your destination,
						organize your itinerary, and invite to others to join you.
					</p>
				</div>

			<CreateTripForm currentSteps={currentStep}  formData={formData}
				onChange={handleChange}
				onNext={handleNext} onBack={handleBack} />
			</div>
		</main>
	)


}

