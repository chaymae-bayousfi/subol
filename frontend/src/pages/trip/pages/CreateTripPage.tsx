
import { useEffect, useState } from "react";

import CreateTripForm from "../components/CreateTripForm";
import type { CreateTripFormData } from "../types/trip";

import { useForm, FormProvider } from "react-hook-form";
import { yupResolver } from "@hookform/resolvers/yup";
import { tripSchema } from "../validations/tripSchema";

import { useLocation, useNavigate } from "react-router-dom";
import { useAuth } from "@/context/useAuth";

import type { Destination } from "../components/TripInformationForm";
import { DestinationContext } from "../context/DestinationContext";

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

interface SavedTripDraft {
  formData: CreateTripFormData;
  currentStep: number;
  createdTripId?: string | null;
}

// Read a saved draft for a particular user
function getSavedDraft(storageKey: string | null): SavedTripDraft | null {
  if (!storageKey) return null;

  const savedDraft = sessionStorage.getItem(storageKey);

  if (!savedDraft) return null;

  try {
    return JSON.parse(savedDraft) as SavedTripDraft;
  } catch {
    sessionStorage.removeItem(storageKey);
    return null;
  }
}

// Extract a readable error from backend responses
async function getErrorMessage(response: Response): Promise<string> {
  try {
    const data = await response.json();

    return (
      data.message ||
      data.error ||
      "Something went wrong. Please try again."
    );
  } catch {
    return "Something went wrong. Please try again.";
  }
}

export default function CreateTripPage() {
  // Authentication
  const { accessToken, user, isInitializing } = useAuth();

  // Each authenticated user has their own draft
  const TRIP_DRAFT_KEY = user?.id
    ? `trip-creation-draft-${user.id}`
    : null;

  const location = useLocation();
  const navigate = useNavigate();

  // Form
  const methods = useForm<CreateTripFormData>({
    resolver: yupResolver(tripSchema),
    defaultValues: initialFormData,
    mode: "onTouched",
  });

  const { setValue } = methods;

  const [currentStep, setCurrentStep] = useState(1);

  // Tracks which user's draft has been loaded.
  // This prevents saving data before the correct draft is restored.
  const [draftReadyForUser, setDraftReadyForUser] = useState<string | null>(
    null
  );

  // Destinations
  const [destinations, setDestinations] = useState<Destination[]>([]);
  const [loadingDestinations, setLoadingDestinations] = useState(true);
  const [destinationError, setDestinationError] = useState<string | null>(
    null
  );

  // Submission
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [submissionError, setSubmissionError] = useState<string | null>(null);


  	// track form progeresion
	const [createdTripId, setCreatedTripId] = useState<string | null>(null);
  // Remove the old shared draft key.
  // It may contain data saved before drafts became user-specific.
  useEffect(() => {
    sessionStorage.removeItem("trip-creation-draft");
  }, []);

  // Restore the correct user's draft whenever the authenticated user changes
  useEffect(() => {
    if (isInitializing) return;

    if (!user?.id) {
		setDraftReadyForUser(null);
		methods.reset(initialFormData);
		setCurrentStep(1);
		setCreatedTripId(null);
		return;
	}

    // Do not save until this user's draft has been restored.
    setDraftReadyForUser(null);

    const savedDraft = getSavedDraft(TRIP_DRAFT_KEY);

	setCreatedTripId(savedDraft?.createdTripId ?? null);

    const restoredFormData = savedDraft?.formData
      ? {
          ...initialFormData,
          ...savedDraft.formData,
          coverImage: null,
        }
      : initialFormData;

    methods.reset(restoredFormData);

    setCurrentStep(savedDraft?.currentStep ?? 1);

    // Mark this user's draft as ready
    setDraftReadyForUser(user.id);
  }, [user?.id, isInitializing, TRIP_DRAFT_KEY, methods.reset]);

  // Fetch destinations
  useEffect(() => {
    const fetchDestinations = async () => {
      if (isInitializing) return;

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
  }, [accessToken, isInitializing]);

  // Save form values whenever they change
  useEffect(() => {
    if (
      !TRIP_DRAFT_KEY ||
      !user?.id ||
      draftReadyForUser !== user.id ||
      isInitializing
    ) {
      return;
    }

    const subscription = methods.watch((formData) => {
      sessionStorage.setItem(
        TRIP_DRAFT_KEY,
        JSON.stringify({
          formData: {
            ...formData,
            coverImage: null,
          },
          currentStep,
		  createdTripId,
        })
      );
    });

    return () => subscription.unsubscribe();
  }, [
    methods,
    currentStep,
    TRIP_DRAFT_KEY,
    draftReadyForUser,
    user?.id,
    isInitializing,
  ]);

  // Save the current step when the user changes steps
  useEffect(() => {
    if (
      !TRIP_DRAFT_KEY ||
      !user?.id ||
      draftReadyForUser !== user.id ||
      isInitializing
    ) {
      return;
    }

    const currentData = methods.getValues();

    sessionStorage.setItem(
      TRIP_DRAFT_KEY,
      JSON.stringify({
        formData: {
          ...currentData,
          coverImage: null,
        },
        currentStep,
		createdTripId,
      })
    );
  }, [
    currentStep,
    methods,
    TRIP_DRAFT_KEY,
    draftReadyForUser,
    user?.id,
    isInitializing,
  ]);

  // Receive a selected destination from another page
  useEffect(() => {
    const selectedDestinationId =
      location.state?.selectedDestination?.id ??
      location.state?.selectedDestinationId;

    if (!selectedDestinationId) return;

    setValue("mainDestinationId", selectedDestinationId, {
      shouldValidate: true,
      shouldDirty: true,
    });

    // Clear navigation state after receiving the destination
    navigate(location.pathname, {
      replace: true,
      state: null,
    });
  }, [location.state, location.pathname, navigate, setValue]);

  // Handle Next / Create trip





  const handleNext = async () => {
	// Step 1: Validate trip information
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

	// Step 2: Validate itinerary
	if (currentStep === 2) {
	  const isValid = await methods.trigger("itineraryDays");

	  if (!isValid) return;
	}

	// Move to the next step
	if (currentStep < 3) {
	  setCurrentStep((previousStep) => previousStep + 1);
	  return;
	}

	// Step 3: Validate the complete form
	const isValidForm = await methods.trigger();

	if (!isValidForm || isSubmitting) return;

	if (!accessToken || !user?.id) {
	  setSubmissionError("You must be logged in to create a trip.");
	  return;
	}

	setIsSubmitting(true);
	setSubmissionError(null);

	// This variable stores the newly created trip ID.
	// We need it in the catch block if something fails.
	let activeTripId: string | null = null;

	try {
      const formData = methods.getValues();

      // 1. Create the trip
      const tripData = {
      title: formData.title,
      description: formData.description,
      mainDestinationId: formData.mainDestinationId,
      startDate: formData.startDate,
      endDate: formData.endDate,
      maxParticipants: formData.maxParticipants,
      difficulty: formData.difficulty,
	  };

	  const tripResponse = await fetch(
		"http://localhost:3000/trips",
		{
		  method: "POST",
		  headers: {
			"Content-Type": "application/json",
			Authorization: `Bearer ${accessToken}`,
		  },
		  body: JSON.stringify(tripData),
		}
	  );

	  if (!tripResponse.ok) {
		throw new Error(await getErrorMessage(tripResponse));
	  }

	  const tripResult = await tripResponse.json();
	  activeTripId = tripResult.trip?.id;

	  if (!activeTripId) {
		throw new Error(
		  "Trip was created but its ID was not returned."
		);
	  }

	  // Save the ID immediately so it is available if the page
	  // needs to be recovered after a failed submission.
	  setCreatedTripId(activeTripId);

	  if (TRIP_DRAFT_KEY) {
		sessionStorage.setItem(
		  TRIP_DRAFT_KEY,
		  JSON.stringify({
			formData: {
			  ...formData,
			  coverImage: null,
			},
			currentStep,
			createdTripId: activeTripId,
		  })
		);
	  }

	  // 2. Create itinerary activities
	  let order = 1;

	  for (const day of formData.itineraryDays) {
		for (const activity of day.activities) {
		  const itineraryItem = {
			title: activity.title,
			description: activity.description || undefined,
			destinationId: day.destinationId,
			activityId: activity.activityId,

			startAt: new Date(
			  `${day.date}T${activity.startTime}:00`
			).toISOString(),

			endAt: new Date(
			  `${day.date}T${activity.endTime}:00`
			).toISOString(),

			order,
		  };

		  const itineraryResponse = await fetch(
			`http://localhost:3000/trips/${activeTripId}/itinerary`,
			{
			  method: "POST",
			  headers: {
				"Content-Type": "application/json",
				Authorization: `Bearer ${accessToken}`,
			  },
			  body: JSON.stringify(itineraryItem),
			}
		  );

		  if (!itineraryResponse.ok) {
			throw new Error(
			  `Failed to create itinerary activity "${activity.title}": ${
				await getErrorMessage(itineraryResponse)
			  }`
			);
		  }

		  order++;
		}
	  }

	  // 3. Upload cover image if one was selected
	  if (formData.coverImage) {
		const coverData = new FormData();

		coverData.append("file", formData.coverImage);

		const coverResponse = await fetch(
		  `http://localhost:3000/trips/${activeTripId}/cover`,
		  {
			method: "POST",
			headers: {
			  Authorization: `Bearer ${accessToken}`,
			},
			body: coverData,
		  }
		);

		if (!coverResponse.ok) {
		  throw new Error(
			`Failed to upload cover image: ${
			  await getErrorMessage(coverResponse)
			}`
		  );
		}
	  }

	  // 4. Everything succeeded: clear the user's draft

    const response = await fetch(`http://localhost:3000/trips/${activeTripId}/publish`,
          {
            method: 'PATCH',
            headers: {
              Authorization: `Bearer ${accessToken}`,
            },
          },
        );

        if (!response.ok) {
          throw new Error('Failed to publish trip');
        }


        if (TRIP_DRAFT_KEY) {
		sessionStorage.removeItem(TRIP_DRAFT_KEY);
	  }

	  setCreatedTripId(null);

	  // Reset the form
	  methods.reset(initialFormData);
	  setCurrentStep(1);

	  // 5. Navigate to the created trip
	  navigate(`/trips/${activeTripId}`);

	} catch (error) {
	  const message =
		error instanceof Error
		  ? error.message
		  : "Unable to create trip.";

	  // 6. Rollback: delete the incomplete trip
	  if (activeTripId) {
		try {
		  const deleteResponse = await fetch(
			`http://localhost:3000/trips/${activeTripId}`,
			{
			  method: "DELETE",
			  headers: {
				Authorization: `Bearer ${accessToken}`,
			  },
			}
		  );

		  if (!deleteResponse.ok) {
			throw new Error(
			  await getErrorMessage(deleteResponse)
			);
		  }

		  // Rollback succeeded.
		  setCreatedTripId(null);

		  // Keep the user's form data so they can correct the error.
		  if (TRIP_DRAFT_KEY) {
			const currentData = methods.getValues();

			sessionStorage.setItem(
			  TRIP_DRAFT_KEY,
			  JSON.stringify({
				formData: {
				  ...currentData,
				  coverImage: null,
				},
				currentStep,
				createdTripId: null,
			  })
			);
		  }

		  setSubmissionError(
			`${message}. The incomplete trip and its related records were successfully deleted. You can correct the problem and try again.`
		  );

		} catch (rollbackError) {
		  const rollbackMessage =
			rollbackError instanceof Error
			  ? rollbackError.message
			  : "Unknown rollback error.";

		  // Keep the ID so the incomplete trip can be identified.
		  setSubmissionError(
			`${message}. IMPORTANT: Automatic cleanup failed for trip ${activeTripId}. The incomplete trip may still exist. Cleanup error: ${rollbackMessage}`
		  );
		}
	  } else {
		// Trip creation itself failed before we obtained an ID.
		setSubmissionError(message);
	  }

	} finally {
	  setIsSubmitting(false);
	}
};



  // Go back to the previous step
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
              isSubmitting={isSubmitting}
              submissionError={submissionError}
            />
          </DestinationContext.Provider>
        </FormProvider>
      </div>
    </main>
  );
}
