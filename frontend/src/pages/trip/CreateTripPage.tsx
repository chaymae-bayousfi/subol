
import { useEffect, useState } from "react";
import CreateTripForm from "./components/CreateTripForm";
import type { CreateTripFormData } from "./types/trip";
import { useForm, FormProvider } from "react-hook-form";
import { yupResolver } from "@hookform/resolvers/yup";
import { tripSchema } from "./validations/tripSchema";
import { useLocation, useNavigate } from "react-router-dom";
import { useAuth } from "@/context/useAuth";
import type { Destination } from "./components/TripInformationForm";
import { DestinationContext } from "./context/DestinationContext";



const initialFormData: CreateTripFormData = {
	title: "",
	description: "",
	mainDestinationId: null,
	startDate: "",
	endDate: "",
	maxParticipants: 15,
	difficulty: "BEGINNER",
	itineraryDays: [],
	coverImage: null,
};

// Temporary storage key for the trip draft
const TRIP_DRAFT_KEY = "trip-creation-draft";

// Read previously saved form data

function getSavedDraft():
| {
	formData: CreateTripFormData;
	currentStep: number;
	}
	| null {
		try {
			const savedDraft = sessionStorage.getItem(TRIP_DRAFT_KEY);

			if (!savedDraft) return null;

			const parsedDraft = JSON.parse(savedDraft);

			return {
			formData: {
				...initialFormData,
				...parsedDraft.formData,
				itineraryDays: Array.isArray(
				parsedDraft.formData?.itineraryDays
				)
				? parsedDraft.formData.itineraryDays
				: [],
				coverImage: null,
			},
			currentStep:
				typeof parsedDraft.currentStep === "number" &&
				parsedDraft.currentStep >= 1 &&
				parsedDraft.currentStep <= 3
				? parsedDraft.currentStep
				: 1,
		};
	} catch {
		return null;
	}
}

export default function CreateTripPage() {
	// Restore the saved draft when the component mounts
	const [savedDraft] = useState(getSavedDraft);

	const [currentStep, setCurrentStep] = useState(
		savedDraft?.currentStep ?? 1
	);

	const methods = useForm<CreateTripFormData>({
		resolver: yupResolver(tripSchema),
		defaultValues: savedDraft?.formData ?? initialFormData,
		mode: "onTouched",
	});

	const location = useLocation();
	const navigate = useNavigate();





	const { accessToken } = useAuth();

const [destinations, setDestinations] = useState<Destination[]>([]);
const [loadingDestinations, setLoadingDestinations] = useState(true);
const [destinationError, setDestinationError] = useState<string | null>(null);

useEffect(() => {
  const fetchDestinations = async () => {
    if (!accessToken) {
      setDestinationError("You must be logged in to load destinations.");
      setLoadingDestinations(false);
      return;
    }

    try {
      setLoadingDestinations(true);
      setDestinationError(null);

      const response = await fetch("http://localhost:3000/destinations", {
        method: "GET",
        headers: {
          Authorization: `Bearer ${accessToken}`,
        },
      });

      if (!response.ok) {
        throw new Error("Failed to load destinations.");
      }

      const data = await response.json();

      const destinationList = Array.isArray(data) ? data : data.data;

      if (!Array.isArray(destinationList)) {
        throw new Error("Unexpected destination response.");
      }

      setDestinations(destinationList);
    } catch (error) {
      setDestinationError(
        error instanceof Error
          ? error.message
          : "Unable to load destinations."
      );
    } finally {
      setLoadingDestinations(false);
    }
  };

  fetchDestinations();
}, [accessToken]);

	const {setValue} = methods;


	// Save form values whenever they change
	useEffect(() => {
		const subscription = methods.watch((formData) => {
			sessionStorage.setItem(
				TRIP_DRAFT_KEY,
				JSON.stringify({
					formData: {
						...formData,
						coverImage: null,
					},
					currentStep,
				})
			);
		});

		return () => subscription.unsubscribe();
	}, [methods, currentStep]);

	// Save the current step when the user changes steps
	useEffect(() => {
		const currentData = methods.getValues();

		sessionStorage.setItem(
			TRIP_DRAFT_KEY,
			JSON.stringify({
				formData: {
					...currentData,
					coverImage: null,
				},
				currentStep,
			})
		);

	}, [currentStep, methods]);

	useEffect(() => {
	const selectedDestinationId =
		location.state?.selectedDestination?.id ??
		location.state?.selectedDestinationId;

	if (!selectedDestinationId) return;

	setValue("mainDestinationId", selectedDestinationId, {
		shouldValidate: true,
		shouldDirty: true,
	});

	// Clear the navigation state after receiving the destination
	navigate(location.pathname, {
		replace: true,
		state: null,
	});
	}, [location.state, location.pathname, navigate, setValue]);

	const handleNext = async () => {
		if (currentStep === 1) {
			const isValid = await methods.trigger([
				"title",
				"description",
				"mainDestinationId",
				"startDate",
				"endDate",
				"maxParticipants",
				"difficulty",
			]);

			if (!isValid) return;
		}
		if (currentStep === 2)
		{
			const isValid = await methods.trigger("itineraryDays");

			if(!isValid) return;
		}

		if (currentStep < 3) {
			setCurrentStep((previousStep) => previousStep + 1);
		} else {
			console.log("Trip form data", methods.getValues());
		}
	};

	const handleBack = () => {
		if (currentStep > 1) {
			setCurrentStep((previousStep) => previousStep - 1);
		}
	};

	return (
		<main className="min-h-screen bg-[#111413] px-4 py-10 text-[#e1e3e1] sm:px-8">
			<div className="mx-auto max-w-4xl">
				<div className="mb-10">
					<p className="mb-3 text-xs font-semibold uppercase tracking-[0.2em] text-[#accfb6]">
						Create an expedition
					</p>

					<h1 className="font-serif text-3xl font-semibold sm:text-4xl">
						Plan your next adventure
					</h1>

					<p className="mt-3 max-w-2xl text-sm leading-6 text-[#c2c8c1]">
						Bring your travel plans to life, share your destination,
						organize your itinerary, and invite others to join you.
					</p>
				</div>
			<FormProvider {...methods}>
				<DestinationContext.Provider
					value={{
					destinations,
					loadingDestinations,
					destinationError,
					}}
				>
					<CreateTripForm
					currentStep={currentStep}
					onNext={handleNext}
					onBack={handleBack}
					/>
				</DestinationContext.Provider>
			</FormProvider>
			</div>
		</main>
	);
}
