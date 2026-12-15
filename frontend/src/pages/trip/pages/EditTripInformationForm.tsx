
import { useEffect, useState } from "react";
import CustomDropdown from "@/components/ui/CustomDropDown";
import {useFormContext, useWatch } from "react-hook-form";

import type { CreateTripFormData } from "../types/trip";

import { useAuth } from "@/context/useAuth";

interface Activity {
	id: string;
	name: string;
	description?: string | null;
	imageUrl?: string | null;
	difficulty?: string | null;
}

interface Destination {
	id: string;
	name: string;
	region: string;
	description?: string | null;
	mainImageUrl?: string | null;
	difficulty?: string | null;
	activities: Activity[];
}

interface DestinationUsed {
	id: string;
	name: string;
	region: string | null;
	mainImageUrl: string | null;
}


interface Props {
	currentDestination : DestinationUsed;
}

const labelClass ="mb-3 block text-xs font-semibold uppercase tracking-[0.12em] text-[#c2c8c1]";
const inputClass ="block w-full min-w-0 max-w-full rounded-xl border border-[#424843]/80 bg-[#191c1b] px-3 py-3 text-sm text-[#e1e3e1] outline-none transition-all duration-200 placeholder:text-[#737a73] hover:border-[#69766b] focus:border-[#accfb6] focus:ring-2 focus:ring-[#accfb6]/10 sm:px-4 sm:py-3.5";


	export default function EditTripInformationForm({currentDestination} : Props) {
	const {
		register,
		setValue,
		control,
		formState: { errors },
	} = useFormContext<CreateTripFormData>();

	const { accessToken, isInitializing, apiFetch } = useAuth();

	const [destinations, setDestinations] = useState<Destination[]>([]);
	const [loadingDestinations, setLoadingDestinations] = useState(true);
	const [destinationError, setDestinationError] = useState("");

	const authenticationError = !isInitializing && !accessToken ? "Please log in to load destinations." : "";

	const startDate = useWatch({ control, name: "startDate" });
	const selectedDestinationId = useWatch({
		control,
		name: "mainDestinationId",
	});

	const selectedDifficulty = useWatch({
		control,
		name: "difficulty",
	});
		

	useEffect(() => {
		if (isInitializing || !accessToken)
			return;
		const controller = new AbortController();

		let cancelled = false;

			const fetchDestinations = async () => {
					try {
							setLoadingDestinations(true);
							setDestinationError("");

							const response = await apiFetch(`/destinations`,
							{
								method: "GET",
								signal : controller.signal,
							});

							if (!response.ok)
							{
								throw new Error(`Request failed: ${response.status}`);
							}

							const data = await response.json();

							const destinationList = Array.isArray(data) ? data : data.data;

							if (!Array.isArray(destinationList))
							{
								throw new Error("Unexpected destination response.");
							}

							const hasCurrentDestination = destinationList.some(
								(destination: Destination) =>
									destination.id === currentDestination.id
							);

							const updatedDestinations: Destination[] = hasCurrentDestination
								? destinationList
								: [
									{
										...currentDestination,
										region: currentDestination.region ?? "",
										activities: [],
									},
									...destinationList,
								];

							if (!cancelled) {
								setDestinations(updatedDestinations);
							}
					} catch (error)
					{
						if (error instanceof Error && error.name === "AbortError")
							return;
						setDestinationError(error instanceof Error ? error.message : "Unable to load destinations.");
					} finally {
						if (!cancelled) {
						setLoadingDestinations(false);
					}
				}
			};

		fetchDestinations();

		return () => controller.abort();
	}, [accessToken, isInitializing, apiFetch,currentDestination]);

	const isLoadingDestinations = isInitializing || (!!accessToken && loadingDestinations);

	const minDate = startDate
		? new Date(
			new Date(startDate).getTime() + 86400000
		)
			.toISOString()
			.split("T")[0]
		: undefined;

	return (
			<div className="w-full min-w-0 space-y-5 sm:space-y-8">
			{/* Trip title */}
			<div>
				<label htmlFor="title" className={labelClass}>
				Trip title
				</label>

				<input
				id="title"
				type="text"
				placeholder="e.g Akchour Mountain Escape"
				className={inputClass}
				{...register("title")}
				/>

				{errors.title && (
				<p className="mt-2 text-sm text-red-400">
					{errors.title.message}
				</p>
				)}
			</div>

			{/* Description */}
			<div>
				<label htmlFor="description" className={labelClass}>
				Description
				</label>

				<textarea
				id="description"
				rows={4}
				placeholder="Describe your adventure..."
				className={`${inputClass} min-h-32 resize-none leading-6`}
				{...register("description")}
				/>

				{errors.description && (
				<p className="mt-2 text-sm text-red-400">
					{errors.description.message}
				</p>
				)}
			</div>

			{/* Main Destination */}
			<div>
				<label htmlFor="mainDestinationId" className={labelClass}>
				Main Destination
				</label>
				<CustomDropdown
					id="mainDestinationId"
					value={selectedDestinationId ?? ""}
					placeholder={
						isLoadingDestinations
							? "Loading destinations..."
							: authenticationError
								? "Login required"
								: "Choose a destination"
					}
					disabled={
						isLoadingDestinations ||
						!!authenticationError ||
						!!destinationError ||
						destinations.length === 0
					}
					options={destinations.map((destination) => ({
						value: destination.id,
						label: destination.name,
						description: destination.region || undefined,
					}))}
					onChange={(value) => {
						setValue("mainDestinationId", value, {
							shouldDirty: true,
							shouldTouch: true,
							shouldValidate: true,
						});
					}}
				/>

				{errors.mainDestinationId && (
				<p role="alert"
					className="mt-2 text-sm text-red-400">
					{errors.mainDestinationId.message}
				</p>
				)}

				{(authenticationError || destinationError) && (
				<p className="mt-2 text-sm text-red-400">
					{authenticationError || destinationError}
				</p>
				)}

				{!isLoadingDestinations &&
				!authenticationError &&
				!destinationError &&
				destinations.length === 0 && (
					<p className="mt-2 text-sm text-[#8c928c]">
					No destinations are currently available.
					</p>
				)}
			</div>

			{/* Dates */}
			<div className="grid grid-cols-1 gap-5 sm:grid-cols-2">
				<div>
				<label htmlFor="startDate" className={labelClass}>
					Start Date
				</label>

				<input
					id="startDate"
					type="date"
					className={inputClass}
					{...register("startDate")}
				/>

				{errors.startDate && (
					<p className="mt-2 text-sm text-red-400">
					{errors.startDate.message}
					</p>
				)}
				</div>

				<div>
				<label htmlFor="endDate" className={labelClass}>
					End Date
				</label>

				<input
					id="endDate"
					type="date"
					min={minDate}
					className={inputClass}
					{...register("endDate")}
				/>

				{errors.endDate && (
					<p className="mt-2 text-sm text-red-400">
					{errors.endDate.message}
					</p>
				)}
				</div>
			</div>

			{/* Maximum participants and difficulty */}
			<div className="grid grid-cols-1 gap-5 sm:grid-cols-2">
				<div>
				<label htmlFor="maxParticipants" className={labelClass}>
					Maximum participants
				</label>

				<input
					id="maxParticipants"
					type="number"
					min={1}
					max={100}
					className={inputClass}
					{...register("maxParticipants", {
					valueAsNumber: true,
					})}
				/>

				{errors.maxParticipants && (
					<p className="mt-2 text-sm text-red-400">
					{errors.maxParticipants.message}
					</p>
				)}
				</div>

				<div>
				<label htmlFor="difficulty" className={labelClass}>
					Difficulty
				</label>

				<CustomDropdown
					id="difficulty"
					value={selectedDifficulty ?? ""}
					placeholder="Choose difficulty"
					options={[
						{
							value: "BEGINNER",
							label: "Beginner",
							description: "Suitable for beginners",
						},
						{
							value: "INTERMEDIATE",
							label: "Intermediate",
							description: "For people with some experience",
						},
						{
							value: "EXPERT",
							label: "Expert",
							description: "For experienced adventurers",
						},
					]}
					onChange={(value) => {
						setValue("difficulty", value as CreateTripFormData["difficulty"], {
							shouldDirty: true,
							shouldTouch: true,
							shouldValidate: true,
						});
					}}
				/>

				{errors.difficulty && (
					<p className="mt-2 text-sm text-red-400">
					{errors.difficulty.message}
					</p>
				)}
				</div>
			</div>

			</div>
		);
}
