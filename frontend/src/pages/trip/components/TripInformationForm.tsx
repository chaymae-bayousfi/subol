
import type { CreateTripFormData } from "../types/trip";
import { useFormContext } from "react-hook-form";
import { useLocation, useNavigate } from "react-router-dom";
import { useEffect,useState } from "react";
import { useAuth } from "@/context/useAuth";

interface SelectedDestination {
	id: string;
	name: string;
	region: string;
	mainImageUrl?: string | null;
}



const labelClass = "mb-3 block text-xs font-semibold uppercase tracking-[0.12em] text-[#c2c8c1]";

const inputClass = "w-full rounded-xl border border-[#424843]/80 bg-[#191c1b] px-4 py-3.5 text-sm text-[#e1e3e1] outline-none transition-all duration-200 placeholder:text-[#737a73] hover:border-[#69766b] focus:border-[#accfb6] focus:ring-2 focus:ring-[#accfb6]/10";

	export default function TripInformationForm()
	{

		const {
			register,
			watch,
			setValue,
			formState: { errors },
		} = useFormContext<CreateTripFormData>();

		const {accessToken} = useAuth();

		const navigate = useNavigate();
		const location = useLocation();

		const [selectedDestination, setSelectedDestination] = useState<SelectedDestination | null>(null);

		const navigationState = location.state as {
			selectedDestinationId?: string;
			selectedDestination?: {
				id: string;
			}; } | null;

		const incomingDestinationId =
		navigationState?.selectedDestination?.id ??
		navigationState?.selectedDestinationId;

	const mainDestinationId = watch("mainDestinationId");
	const destinationId = incomingDestinationId ?? mainDestinationId;

	// Only display the destination if it matches the current form/navigation ID.
	const displayedDestination = accessToken && destinationId && selectedDestination?.id === destinationId ? selectedDestination : null;

	useEffect(() => {
		if (!destinationId || !accessToken)
			return;

		// If the destination is already loaded, avoid another request.
		if (selectedDestination?.id === destinationId) {
			// Still process the destination if it came from Explore.
			if (incomingDestinationId) {
			setValue("mainDestinationId", destinationId, {
				shouldValidate: true,
				shouldDirty: true,
			});

			navigate(location.pathname, {
				replace: true,
				state: null,
			});
			}

			return;
		}

		let isMounted = true;

		const fetchDestination = async () => {
			try {
			const response = await fetch(
				`http://localhost:3000/destinations/${destinationId}`,
				{
				method: "GET",
				headers: {
					Authorization: `Bearer ${accessToken}`,
				},
				}
			);

			if (!response.ok) {
				throw new Error("Could not fetch destination.");
			}

			const data = await response.json();

			if (!isMounted) return;

			const destination: SelectedDestination = {
				id: data.id,
				name: data.name,
				region: data.region ?? "",
				mainImageUrl: data.mainImageUrl
				? data.mainImageUrl.startsWith("http")
					? data.mainImageUrl
					: `http://localhost:3000${data.mainImageUrl}`
				: null,
			};

			setSelectedDestination(destination);

			// Update the form only when the destination comes from Explore.
			if (incomingDestinationId) {
				setValue("mainDestinationId", data.id, {
				shouldValidate: true,
				shouldDirty: true,
				});

				navigate(location.pathname, {
				replace: true,
				state: null,
				});
			}
			} catch (error) {
			if (!isMounted) return;

			console.error("Error fetching destination:", error);
			}
		};

	fetchDestination();

	return () => {
		isMounted = false;
	};
}, [
	destinationId,
	incomingDestinationId,
	accessToken,
	selectedDestination?.id,
	setValue,
	navigate,
	location.pathname,
	]);


	const startDate = watch("startDate");

	const	minDate = startDate ? new Date(new Date(startDate).getTime() + 86400000).toISOString().split("T")[0] : undefined;


	const handleRemoveDestination = () => {
		setSelectedDestination(null);

		setValue("mainDestinationId", null, {
			shouldValidate: true,
			shouldDirty: true,
		});
	};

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

			{/* Choose destination */}
			<div>
				<button
					type="button"
					onClick={() =>
						navigate("/explore", {
							state: { fromTripCreation: true },
						})
					}
					className="w-full rounded-xl border border-[#accfb6]/40 bg-[#1f3d2b]/40 px-5 py-3 text-sm font-semibold text-[#accfb6] transition hover:bg-[#1f3d2b]/70"
				>
					{displayedDestination
						? "Change destination"
						: "Choose destination"}
				</button>

				{/* Selected destination preview */}
				{displayedDestination && (
				<div className="relative mt-4 flex items-center gap-4 rounded-xl border border-[#424843] bg-[#191c1b] p-4">
					<button
					type="button"
					onClick={handleRemoveDestination}
					aria-label="Remove selected destination"
					className="absolute right-3 top-3 flex h-7 w-7 items-center justify-center rounded-full text-[#8c928c] transition hover:bg-red-500/10 hover:text-red-400"
					>
					<span className="text-xl leading-none">&times;</span>
					</button>

					{displayedDestination.mainImageUrl && (
					<img
						src={displayedDestination.mainImageUrl}
						alt={displayedDestination.name}
						className="h-20 w-24 rounded-lg object-cover"
					/>
					)}

					<div>
					<p className="text-xs uppercase tracking-wider text-[#8c928c]">
						Selected destination
					</p>

					<h3 className="mt-1 font-semibold text-[#e1e3e1]">
						{displayedDestination.name}
					</h3>

					<p className="mt-1 text-sm text-[#accfb6]">
						{displayedDestination.region}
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
						className="w-full rounded-lg border border-[#424843] bg-[#111413] px-4 py-3 text-[#e1e3e1] outline-none focus:border-[#accfb6]"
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
