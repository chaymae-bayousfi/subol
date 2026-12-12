
import { useEffect, useState } from "react";
import { useFormContext } from "react-hook-form";
import { useLocation, useNavigate } from "react-router-dom";
import { useAuth } from "@/context/useAuth";

import type { CreateTripFormData } from "../types/trip";

interface Destination {
		id: string;
		name: string;
		region: string;
		mainImageUrl?: string | null;
}

const API_URL = "http://localhost:3000";

const labelClass = "mb-3 block text-xs font-semibold uppercase tracking-[0.12em] text-[#c2c8c1]";

const inputClass = "w-full rounded-xl border border-[#424843]/80 bg-[#191c1b] px-4 py-3.5 text-sm text-[#e1e3e1] outline-none transition-all duration-200 placeholder:text-[#737a73] hover:border-[#69766b] focus:border-[#accfb6] focus:ring-2 focus:ring-[#accfb6]/10";

export default function TripInformationForm() {

	const {
		register,
		watch,
		setValue,
		formState: { errors },
	} = useFormContext<CreateTripFormData>();

	const { accessToken } = useAuth();

	const navigate = useNavigate();
	const location = useLocation();

	const [destinations, setDestinations] = useState<Destination[]>([]);
	const [loadingDestinations, setLoadingDestinations] = useState(!!accessToken);
	const [destinationError, setDestinationError] = useState("");


	const navigationState = location.state as {selectedDestinationId?: string;} | null;

	const incomingDestinationId = navigationState?.selectedDestinationId;


	const mainDestinationId = watch("mainDestinationId");


	const selectedDestination = destinations.find(
		(destination) => destination.id === mainDestinationId);



	useEffect(() => {
				if (!accessToken)
					return;

				let isMounted = true;

				const fetchDestinations = async () => {
					try {
							setDestinationError("");

							const response = await fetch(`${API_URL}/destinations/for-trip`,
							{
								method: "GET",
								headers: {
									Authorization: `Bearer ${accessToken}`,
								},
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

						console.error("Error fetching destinations:", error);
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

			}, [accessToken]);


	// this in case of add to trip in destination details

	useEffect(() => {

		if (loadingDestinations || !incomingDestinationId)
			return;

		const destinationExists = destinations.some(
			(destination) => destination.id === incomingDestinationId
		);

		if (!destinationExists)
		{
			console.error("The selected destination was not found.");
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


	const startDate = watch("startDate");

	const minDate = startDate
		? new Date(
			new Date(startDate).getTime() + 86400000
		).toISOString().split("T")[0]
		: undefined;


	return (
			<div className="space-y-8">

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

					<select
						id="mainDestinationId"
						className={inputClass}
						disabled={loadingDestinations}
						{...register("mainDestinationId", {
							setValueAs: (value) => value === "" ? null : value,
						})}
					>

						<option value="">
							{loadingDestinations ? "Loading destinations..." : "Choose a destination"}
						</option>

						{destinations.map((destination) => (
							<option
								key={destination.id}
								value={destination.id}
							>
								{destination.name}
								{destination.region
									? ` - ${destination.region}`
									: ""}
							</option>
						))}

					</select>

					{destinationError && (
						<p className="mt-2 text-sm text-red-400">
							{destinationError}
						</p>
					)}

					{/* Selected destination preview */}
					{selectedDestination && (
						<div className="relative mt-4 flex items-center gap-4 rounded-xl border border-[#424843] bg-[#191c1b] p-4">

							<button
								type="button"
								onClick={handleRemoveDestination}
								aria-label="Remove selected destination"
								className="absolute right-3 top-3 flex h-7 w-7 items-center justify-center rounded-full text-[#8c928c] transition hover:bg-red-500/10 hover:text-red-400"
							>
								<span className="text-xl leading-none">
									&times;
								</span>
							</button>

							{selectedDestination.mainImageUrl && (
								<img
									src={
										selectedDestination.mainImageUrl.startsWith("http")
											? selectedDestination.mainImageUrl
											: `${API_URL}${selectedDestination.mainImageUrl}`
									}
									alt={selectedDestination.name}
									className="h-20 w-24 rounded-lg object-cover"
								/>
							)}

							<div>
								<p className="text-xs uppercase tracking-wider text-[#8c928c]">
									Selected destination
								</p>

								<h3 className="mt-1 font-semibold text-[#e1e3e1]">
									{selectedDestination.name}
								</h3>

								<p className="mt-1 text-sm text-[#accfb6]">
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

						<select
							id="difficulty"
							className={inputClass}
							{...register("difficulty")}
						>
							<option value="BEGINNER">Beginner</option>
							<option value="INTERMEDIATE">Intermediate</option>
							<option value="EXPERT">Expert</option>
						</select>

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
