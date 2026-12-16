
import { useEffect, useState } from "react";
import { useLocation, useNavigate } from "react-router-dom";
import { useAuth } from "@/context/useAuth";
import { getImageUrl } from "@/utils/getAvatarUrl";
import { Controller, useFormContext, useWatch } from "react-hook-form";
import CustomDropdown from "@/components/ui/CustomDropDown";

import type { CreateTripFormData } from "../types/trip";

interface Destination {
		id: string;
		name: string;
		region: string;
		mainImageUrl?: string | null;
}

const labelClass = "mb-3 block text-xs font-semibold uppercase tracking-[0.12em] text-[#c2c8c1]";
const inputClass ="w-full min-w-0 rounded-xl border border-[#424843]/80 bg-[#191c1b] px-3 py-3 text-sm text-[#e1e3e1] outline-none transition-all duration-200 placeholder:text-[#737a73] hover:border-[#69766b] focus:border-[#accfb6] focus:ring-2 focus:ring-[#accfb6]/10 sm:px-4 sm:py-3.5";

export default function TripInformationForm() {

	const {
		register,
		control,
		setValue,
		formState: { errors },
	} = useFormContext<CreateTripFormData>();

	const { accessToken , apiFetch} = useAuth();

	const navigate = useNavigate();
	const location = useLocation();

	const [destinations, setDestinations] = useState<Destination[]>([]);
	const [loadingDestinations, setLoadingDestinations] = useState(!!accessToken);
	const [destinationError, setDestinationError] = useState("");


	const navigationState = location.state as {selectedDestinationId?: string;} | null;

	const incomingDestinationId = navigationState?.selectedDestinationId;
	const mainDestinationId = useWatch({ control, name: "mainDestinationId",});
	const startDate = useWatch({ control, name: "startDate",});


	const selectedDestination = destinations.find(
		(destination) => destination.id === mainDestinationId);



	useEffect(() => {
				if (!accessToken)
					return;

				let isMounted = true;

				const fetchDestinations = async () => {
					try {
							setDestinationError("");

							const response = await apiFetch(`/destinations/for-trip`,
							{
								method: "GET",
							});

							if (!response.ok) {
								throw new Error("Could not fetch destinations.");
							}

							const data = await response.json();

							if (!Array.isArray(data)) {
								throw new Error("Invalid destinations response.");
							}

							if (isMounted)
							{
								setDestinations(data);
							}

					} catch (error) {
						if (!isMounted)
							return;
						setDestinationError("Unable to load destinations.");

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

			}, [accessToken, apiFetch]);


	// this in case of add to trip in destination details

	useEffect(() => {

		if (loadingDestinations || !incomingDestinationId)
			return;

		const destinationExists = destinations.some(
			(destination) => destination.id === incomingDestinationId
		);

		if (!destinationExists)
		{
			setDestinationError("The selected destination is no longer available.");
			return;
		}

		setValue("mainDestinationId", incomingDestinationId, {
			shouldValidate: true,
			shouldDirty: true,
		});

		navigate(location.pathname, {
			replace: true,
			state: null,
		});

	}, [loadingDestinations,destinations,incomingDestinationId,setValue,navigate,location.pathname]);



	const handleRemoveDestination = () => {

		setValue("mainDestinationId", null, {
			shouldValidate: true,
			shouldDirty: true,
		});
	};


	const minDate = startDate
		? new Date(
			new Date(startDate).getTime() + 86400000
		).toISOString().split("T")[0]
		: undefined;


	function formatRegion(region: string): string
	{
		return region.replaceAll("_", " ")
			.toLowerCase()
			.replace(/\b\w/g, (char) => char.toUpperCase());
	}
	return (
			<div className="min-w-0 space-y-6 sm:space-y-8">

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


				{/* Main destination */}
				<div>

					<label htmlFor="mainDestinationId" className={labelClass}>
						Main destination
					</label>

					<Controller
						name="mainDestinationId"
						control={control}
						render={({ field }) => (
							<CustomDropdown
								id="mainDestinationId"
								ariaLabel="Main destination"
								placeholder={
									loadingDestinations
										? "Loading destinations..."
										: "Choose a destination"
								}
								disabled={loadingDestinations || !!destinationError}
								value={field.value}
								onChange={field.onChange}
								options={destinations.map((destination) => ({
									value: destination.id,
									label: destination.name,
									description: destination.region
										? formatRegion(destination.region)
										: undefined,
								}))}
							/>
						)}
					/>
					{!loadingDestinations &&
						!destinationError &&
						destinations.length === 0 && (
							<div className="mt-3 rounded-xl border border-[#424843] bg-[#191c1b] p-4">
								<p className="text-sm font-medium text-[#e1e3e1]">
									No destinations available yet.
								</p>

								<p className="mt-1 text-sm text-[#8c928c]">
									There are currently no destinations to choose from.
									Please try again later.
								</p>
							</div>
						)}

					{destinationError && (
						<p className="mt-2 text-sm text-red-400">
							{destinationError}
						</p>
					)}

					{/* Selected destination preview */}
					{selectedDestination && (

					<div className="relative mt-4 flex min-w-0 flex-col gap-3 rounded-xl border border-[#424843] bg-[#191c1b] p-3 sm:flex-row sm:items-center sm:gap-4 sm:p-4">

							<button
								type="button"
								onClick={handleRemoveDestination}
								aria-label="Remove selected destination"
								className="absolute right-2 top-2 z-10 flex h-8 w-8 items-center justify-center rounded-full text-[#8c928c] transition hover:bg-red-500/10 hover:text-red-400 sm:right-3 sm:top-3"
							>
								<span className="text-xl leading-none">
									&times;
								</span>
							</button>
								<img
									src={getImageUrl(selectedDestination.mainImageUrl)}
									alt={selectedDestination.name}
									className="h-36 w-full rounded-lg object-cover sm:h-20 sm:w-24 sm:shrink-0"
								/>

							<div className="min-w-0 pr-8">
								<p className="text-xs uppercase tracking-wider text-[#8c928c]">
									Selected destination
								</p>

								<h3 className="mt-1 break-words font-semibold text-[#e1e3e1]">
									{selectedDestination.name}
								</h3>

								<p className="mt-1 break-words text-sm text-[#accfb6]">
									{selectedDestination.region}
								</p>
							</div>

						</div>
					)}
					{errors.mainDestinationId && (
						<p className="mt-2 text-sm text-red-400">
							{errors.mainDestinationId.message}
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

					<Controller
						name="difficulty"
						control={control}
						render={({ field }) => (
							<CustomDropdown
								id="difficulty"
								ariaLabel="Trip difficulty"
								value={field.value}
								onChange={field.onChange}
								options={[
									{
										value: "BEGINNER",
										label: "Beginner",
										description: "Suitable for beginners",
									},
									{
										value: "INTERMEDIATE",
										label: "Intermediate",
										description: "Some experience recommended",
									},
									{
										value: "EXPERT",
										label: "Expert",
										description: "For experienced adventurers",
									},
								]}
							/>
						)}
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
