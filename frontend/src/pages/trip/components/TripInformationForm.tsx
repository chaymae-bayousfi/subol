import { useEffect, useState } from "react";
import type { CreateTripFormData } from "../types/trip";
import { useAuth } from "@/context/useAuth";
import { useFormContext } from "react-hook-form";
// import { useNavigate } from "react-router-dom";


export interface Activity {
	id : string;
	name : string;
	description? : string | null;
	imageUrl ?: string | null;
	difficulty ?: string | null;
}

export interface Destination{
	id : string;
	name: string;
	region:string;
	description?: string | null;
	mainImageUrl?: string | null;
	difficulty?: string | null;
	activities : Activity[];
}




const  API_URL = 'http://localhost:3000';



const labelClass =
  "mb-3 block text-xs font-semibold uppercase tracking-[0.12em] text-[#c2c8c1]";

const inputClass =
  "w-full rounded-xl border border-[#424843]/80 bg-[#191c1b] px-4 py-3.5 text-sm text-[#e1e3e1] outline-none transition-all duration-200 placeholder:text-[#737a73] hover:border-[#69766b] focus:border-[#accfb6] focus:ring-2 focus:ring-[#accfb6]/10";

export default function () {

	const {
		register,
		watch,
		formState : {errors},
		///setValue,
	} = useFormContext<CreateTripFormData>();

	const {accessToken, isInitializing} = useAuth();

	const [destination, setDestination] = useState<Destination[]>([]);
	const [loading, setLoading] = useState(true);
	const [error, setError] = useState("");

	//const [expandedDestination, setExpandedDestination] = useState<string | null>(null);

	const startDate = watch("startDate");

	//const selectedDestinationId = watch("mainDestinationId");

	// const selectedDestination = destination.find(
	// 	(dest) => dest.id === selectedDestinationId);

	// const navigate = useNavigate();

	useEffect(() => {
		if (isInitializing) return;

			if (!accessToken)
			{
				setLoading(false);
				setError("Please Log in to load destinations.");
				return;
			}

			let cancelled = false;


		const fetchDestination = async() => {
			try{
				setLoading(true);
				setError("");

				const response = await fetch (`${API_URL}/destinations`, {
					method : "GET",
					headers: {
						Authorization : `Bearer ${accessToken}`,
					},
				});

				if (!response.ok)
				{
					throw new Error(`Request failed: ${response.status}`);
				}

				const data = await response.json();


				const destinationList = Array.isArray(data) ? data : data.data;

				if (!Array.isArray(destinationList))
				{
					throw new Error("Undexpected destination response");
				}

				if (!cancelled)
				{
					setDestination(destinationList);
				}

			}
			catch(err)
			{
				console.error("Failed to fetch destinations:", err);

				if (!cancelled)
				{
					setError(
						err instanceof Error ? err.message : "Something went wrong."
					);
				}
			} finally {
				if (!cancelled)
				{
					setLoading(false);
				}
			}
		};
			fetchDestination();

			return ()=> {
				cancelled = true;
			};
		}, [accessToken, isInitializing]);

		const minDate = startDate ? new Date(
			new Date(startDate).getTime() + 86400000
		).toISOString().split("T")[0] : undefined;

		return (
			<div className="space-y-8">

				{/*trip tiltle*/}
				<div>
					<label htmlFor="title"
						className={labelClass} >
							Trip title
						</label>
					<input id="title" type="text"
					placeholder="e.g Akchour Mountain Escape"
					className={inputClass}
					{...register("title")}
					/>
					{errors.title && (
						<p className="mt-2 text-sm text-red-400">{errors.title.message}</p>
					)}
				</div>

				{/*Description*/}
				<div>
					<label htmlFor="description"
					//className="mb-2 block text-sm font-medium text-[#e1e3e1]" >
					className={labelClass}>
					Description
					</label>
					<textarea id="description"
							  rows={4}

							  placeholder="Describe your adventure..."
							  className={`${inputClass} min-h-32 resize-none leading-6 `}
							{...register("description")}

					/>
					{errors.description && (
						<p className="mt-2 text-sm text-red-400">{errors.description.message}</p>
					)}
				</div>
				{/*Main Destination*/}
				<div>
					<label htmlFor="destination" className={labelClass}
					>
						Main Destination
					</label>
					<select id="mainDestinationId"
					disabled={loading || !!error || destination.length === 0}
					className="w-full rounded-lg border border-[#424843] bg-[#111413] px-4 py-3 text-[#e1e3e1] outline-none focus:border-[#accfb6] disabled:opacity-50"
					{...register("mainDestinationId")}>
						<option value="">
							{loading ? "Loading destination..." : "Choose a destination"}
						</option>

						{destination.map((dest) => (
							<option key={dest.id} value={dest.id}>
								{dest.name} — {dest.region}
							</option>
							))}
					</select>

					{errors.mainDestinationId &&  (
						<p className="mt-2 text-sm text-red-400">{errors.mainDestinationId.message}</p>
					)}

					{error && (
						<p className="mt-2 text-sm text-red-400">{error}</p>
					)}

					{!loading && !error && destination.length === 0 && (
						<p className="mt-2 text-sm text-[#8c928c]">
							No destinations are currently availabale.
						</p>
					)}
				</div>
				{/* <button
					type="button"
					onClick={() => navigate("/explore", {
						state: { fromTripCreation: true }
					})}
					className="rounded-xl border border-[#accfb6]/40 bg-[#1f3d2b]/40 px-5 py-3 text-sm
							font-semibold text-[#accfb6] transition hover:bg-[#1f3d2b]/70"
					>
					{selectedDestination ? "Change destination " : "choose Destination"}
					</button>

					{selectedDestination && (
						<div className="mt-4 flex items-center gap-4 rounded-xl border border-[#424843] bg-[#191c1b] p-4">

							{selectedDestination.mainImageUrl && (
								<img
									src={selectedDestination.mainImageUrl}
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

				</div> */}

				{/*Date*/}
				<div className="grid grid-cols-1 gap-5 sm:grid-cols-2">
					<div>
					<label htmlFor="startDate" className={labelClass}>
						Start Date
					</label>

					<input id="startDate" type="date"
						className={inputClass}
						{...register("startDate")}
					/>
					{errors.startDate && (
						<p className="mt-2 text-sm text-red-400" >{errors.startDate.message}</p>
					)}
					</div>
					<div>
						<label htmlFor="endDate"
							   className={labelClass} >
								End Date
						</label>

						<input id="endDate" type="date" min = {minDate}
							className={inputClass}
							{...register("endDate")}/>

						{errors.endDate && (
						<p className="mt-2 text-sm text-red-400" >{errors.endDate.message}</p>
					)}
					</div>
				</div>
				{/*Maximum participant and difficulty*/}
				<div className="grid grid-cols-1 gap-5 sm:grid-cols-2">
					<div>
						<label htmlFor="maxParticipants"
						  className={labelClass}>
							Maximum participants
						</label>
						<input id="maxParticipants"
								type="number" min={1} max={100}
								className={inputClass}
								{...register("maxParticipants", {valueAsNumber : true})}
						/>
						{errors.maxParticipants && (
							<p className="mt-2 text-sm text-red-400">{errors.maxParticipants.message}</p>
						)}
					</div>
					<div>
						<label id="difficulty" className={labelClass}>
							Difficulty
						</label>

						<select id="difficulty"
							className="w-full rounded-lg border border-[#424843] bg-[#111413] px-4 py-3 text-[#e1e3e1] outline-none focus:border-[#accfb6]"
							{...register("difficulty")}
							>
								<option value="BEGINNER">Beginner</option>
								<option value="INTERMEDIATE">Intermediate</option>
								<option value="EXPERT">Expert</option>
							</select>
						{errors.difficulty && (
							<p className="mt-2 text-sm text-red-400">{errors.difficulty.message}</p>
						)}
					</div>
				</div>
			</div>
		);
}
