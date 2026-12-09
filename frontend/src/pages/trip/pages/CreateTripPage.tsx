
import { useEffect, useState, useRef } from "react";

import CreateTripForm from "../components/CreateTripForm";
import type { CreateTripFormData, Destination } from "../types/trip";

import { useForm, FormProvider, useWatch } from "react-hook-form";
import { yupResolver } from "@hookform/resolvers/yup";
import { tripSchema } from "../validations/tripSchema";

import { useNavigate } from "react-router-dom";
import { useAuth } from "@/context/useAuth";

import { DestinationContext } from "../context/DestinationContext";
import axios from "axios";
import { toast } from "sonner";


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
}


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

function getSubmissionErrorMessage(error: unknown): string {
	if (axios.isAxiosError(error))
	{
		const responseData = error.response?.data as | { message?: string | string[]; error?: string } | undefined;

		const message = responseData?.message || responseData?.error;

		if (Array.isArray(message))
		{
			return message.join(", ");
		}

		if (typeof message === "string")
		{
			return message;
		}

		return error.message || "Something went wrong. Please try again.";
	}

	return error instanceof Error ? error.message : "Unable to create trip.";
}

	export default function CreateTripPage() {

	const { accessToken, user, isInitializing } = useAuth();


	const TRIP_DRAFT_KEY = user?.id ? `trip-creation-draft-${user.id}` : null;

	const navigate = useNavigate();

	const methods = useForm<CreateTripFormData>({
		resolver: yupResolver(tripSchema),
		defaultValues: initialFormData,
		mode: "onTouched",
	});

	const { reset, control } = methods;

	const watchedFormData = useWatch({ control });
	const draftReadyForUser = useRef<string | null>(null);

	const [destinations, setDestinations] = useState<Destination[]>([]);
	const [loadingDestinations, setLoadingDestinations] = useState(true);
	const [destinationError, setDestinationError] = useState<string | null>(null);

	const [isSubmitting, setIsSubmitting] = useState(false);
	const [submissionError, setSubmissionError] = useState<string | null>(null);

	const [coverUploadProgress, setCoverUploadProgress] = useState<number | null>(null);

	useEffect(() => {
		sessionStorage.removeItem("trip-creation-draft");
	}, []);


	useEffect(() => {
		draftReadyForUser.current = null;

		if (isInitializing)
			return;

		if (!user?.id)
		{
			reset(initialFormData);
			return;
		}

		const savedDraft = getSavedDraft(TRIP_DRAFT_KEY);

		const restoredFormData = savedDraft?.formData
		? {
			...initialFormData,
			...savedDraft.formData,
			coverImage: null,
			}
		: initialFormData;

		reset(restoredFormData);

		draftReadyForUser.current = user.id;
	}, [user?.id, isInitializing, TRIP_DRAFT_KEY, reset]);

	useEffect(() => {
		let isMounted = true;

			const fetchDestinations = async () => {
				if (isInitializing)
					return;

				if (!accessToken) {
					if (!isMounted)
						return;

					setDestinationError("You must be logged in to load destinations.");
					setLoadingDestinations(false);
					return;
				}

				try {
					if (!isMounted)
						return;

					setLoadingDestinations(true);
					setDestinationError(null);

					const response = await fetch("http://localhost:3000/destinations/for-trip",
					{
						method: "GET",
						headers: {
							Authorization: `Bearer ${accessToken}`,
						},
					});

					if (!response.ok)
					{
						throw new Error("Failed to load destinations.");
					}

					const data = await response.json();

					const destinationList = Array.isArray(data) ? data : data.data;

					if (!Array.isArray(destinationList))
					{
						throw new Error("Unexpected destination response.");
					}

					if (isMounted)
					{
						setDestinations(destinationList);
					}
				} catch (error) {
					if (!isMounted)
						return;

					setDestinationError( error instanceof Error ? error.message : "Unable to load destinations.");
				} finally {
					if (isMounted)
					{
						setLoadingDestinations(false);
					}
				}
				};

		fetchDestinations();

		return () => {
		isMounted = false;
		};
	}, [accessToken, isInitializing]);


	useEffect(() => {
		if (!TRIP_DRAFT_KEY ||!user?.id ||draftReadyForUser.current !== user.id ||isInitializing)
		{
			return;
		}

		sessionStorage.setItem(
		TRIP_DRAFT_KEY,
		JSON.stringify({
			formData: {
			...watchedFormData,
			coverImage: null,
			},
		})
		);
	}, [watchedFormData,TRIP_DRAFT_KEY,user?.id,isInitializing,]);

	const handleCreateTrip = methods.handleSubmit(async (formData) => {
		if (isSubmitting)
			return;

		if (!accessToken || !user?.id)
		{
			setSubmissionError("You must be logged in to create a trip.");
			return;
		}

		setIsSubmitting(true);
		setSubmissionError(null);
		setCoverUploadProgress(null);

		let activeTripId: string | null = null;

			try {

				const tripData = {
					title: formData.title,
					description: formData.description,
					mainDestinationId: formData.mainDestinationId,
					startDate: formData.startDate,
					endDate: formData.endDate,
					maxParticipants: formData.maxParticipants,
					difficulty: formData.difficulty,
				};

				const tripResponse = await fetch("http://localhost:3000/trips",
					{
						method: "POST",
						headers: {
						"Content-Type": "application/json",
						Authorization: `Bearer ${accessToken}`,
						},
						body: JSON.stringify(tripData),
				});

				if (!tripResponse.ok)
				{
					throw new Error(await getErrorMessage(tripResponse));
				}

				const tripResult = await tripResponse.json();
				activeTripId = tripResult.trip?.id;

				if (!activeTripId)
				{
					throw new Error("Trip was created but its ID was not returned.");
				}


				let order = 1;

				for (const day of formData.itineraryDays)
				{
					for (const activity of day.activities)
					{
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

						const itineraryResponse = await fetch(`http://localhost:3000/trips/${activeTripId}/itinerary`,
						{
							method: "POST",
							headers: {
								"Content-Type": "application/json",
								Authorization: `Bearer ${accessToken}`,
							},
							body: JSON.stringify(itineraryItem),
						}
						);

						if (!itineraryResponse.ok)
						{
							throw new Error(`Failed to create itinerary activity "${activity.title}": ${await getErrorMessage(itineraryResponse)}`);
						}

						order++;
					}
				}

				if (formData.coverImage)
				{
					const coverData = new FormData();

					coverData.append("file", formData.coverImage);

					setCoverUploadProgress(0);

					await axios.post(`http://localhost:3000/trips/${activeTripId}/cover`,
					coverData,
					{
						headers: {
						Authorization: `Bearer ${accessToken}`,
						},
						onUploadProgress: (progressEvent) =>
						{
						if (progressEvent.total) {
							const percentage = Math.round(
							(progressEvent.loaded * 100) / progressEvent.total);
							setCoverUploadProgress(percentage);
							}
						},
					}
					);
					setCoverUploadProgress(100);
				}

				const publishResponse = await fetch(`http://localhost:3000/trips/${activeTripId}/publish`,
					{
						method: "PATCH",
						headers: {
							Authorization: `Bearer ${accessToken}`,
						},
					}
				);

				if (!publishResponse.ok)
				{
					throw new Error(await getErrorMessage(publishResponse));
				}

				if (TRIP_DRAFT_KEY)
				{
					sessionStorage.removeItem(TRIP_DRAFT_KEY);
				}

				methods.reset(initialFormData);

				navigate(`/trips/${activeTripId}`);
			} catch (error) {
				const message = getSubmissionErrorMessage(error);
				toast.error(message);
				setCoverUploadProgress(null);

				if (activeTripId) {
					try {
							const deleteResponse = await fetch(`http://localhost:3000/trips/${activeTripId}`,
								{
								method: "DELETE",
								headers: {
									Authorization: `Bearer ${accessToken}`,
								},
								}
							);

						if (!deleteResponse.ok)
						{
							const rollbackMessage = await getErrorMessage(deleteResponse);
							throw new Error(rollbackMessage, {
								cause: error,
							});
						}

						setSubmissionError(
							`${message}. The incomplete trip was deleted successfully. You can correct the problem and try again.`);
						} catch (rollbackError) {
						const rollbackMessage = rollbackError instanceof Error ? rollbackError.message : "Unknown rollback error.";
						setSubmissionError(
							`${message}. IMPORTANT: Automatic cleanup failed for trip ${activeTripId}. The incomplete trip may still exist. Cleanup error: ${rollbackMessage}`
						);
					}
				} else {
					setSubmissionError(message);
				}
				} finally {
				setIsSubmitting(false);
				}
	});

	const handleCancel = () => {
		if (TRIP_DRAFT_KEY)
		{
			sessionStorage.removeItem(TRIP_DRAFT_KEY);
		}

		methods.reset(initialFormData);
		toast.success("Your trip has been created successfully!");
		navigate("/trips");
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
						onSubmit={handleCreateTrip}
						onCancel={handleCancel}
						isSubmitting={isSubmitting}
						submissionError={submissionError}
						coverUploadProgress={coverUploadProgress}
					/>
				</DestinationContext.Provider>
				</FormProvider>
			</div>
			</main>
		);
}
