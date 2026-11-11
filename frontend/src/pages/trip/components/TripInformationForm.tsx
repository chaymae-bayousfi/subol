import { useEffect, useState } from "react";
import type { CreateTripFormData, TripInfoField } from "../types/trip";
import { useAuth } from "@/context/useAuth";


interface Destination{
	id : string;
	name: string;
	region:string;
}


interface TripInformationStepProps{
	formData : CreateTripFormData;
	onChange : (
		field: TripInfoField,
		value : string  | number | null
		) =>  void;
	}

const  API_URL = 'http://localhost:3000';



const labelClass =
  "mb-3 block text-xs font-semibold uppercase tracking-[0.12em] text-[#c2c8c1]";

const inputClass =
  "w-full rounded-xl border border-[#424843]/80 bg-[#191c1b] px-4 py-3.5 text-sm text-[#e1e3e1] outline-none transition-all duration-200 placeholder:text-[#737a73] hover:border-[#69766b] focus:border-[#accfb6] focus:ring-2 focus:ring-[#accfb6]/10";

export default function ({formData, onChange,}: TripInformationStepProps) {

	const {accessToken, isInitializing} = useAuth();

	const [destination, setDestination] = useState<Destination[]>([]);
	const [loading, setLoading] = useState(true);
	const [error, setError] = useState("");

	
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


		return (
			<div className="space-y-8">

				{/*trip tiltle*/}
				<div>
					<label htmlFor="title"
						className={labelClass} >
							Trip title
						</label>
					<input id="title" type="text" value={formData.title}
					onChange= {(element) => onChange("title", element.target.value)}
					placeholder="e.g Akchour Mountain Escape"
					className={inputClass}
					/>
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
							  value={formData.description ?? ""}
							  onChange={(e)=> onChange("description", e.target.value)}
							  placeholder="Describe your adventure..."
							  className={`${inputClass} min-h-32 resize-none leading-6 `}
					/>
				</div>
				{/*Main Destination*/}
				<div>
					<label htmlFor="destination" className={labelClass}
					>
						Main Destination
					</label>
					<select id="destination" value={formData.mainDestinationId ?? ""}
					onChange={(e) => onChange("mainDestinationId", e.target.value || null)}
					disabled={loading || !!error}
					className="w-full rounded-lg border border-[#424843] bg-[#111413] px-4 py-3 text-[#e1e3e1] outline-none focus:border-[#accfb6] disabled:opacity-50" >
						<option value="">
							{loading ? "Loading destination..." : "Choose a destination"}
						</option>

						{destination.map((dest) => (
							<option key={dest.id} value={dest.id}>
								{dest.name} — {dest.region}
							</option>
							))}
					</select>

					{error &&  (
						<p className="mt-2 text-sm text-red-400">{error}</p>
					)}

					{!loading && !error && destination.length === 0 && (
						<p className="mt-2 text-sm text-[#8c928c]">
							No destinations are currently availabale.
						</p>
					)}
				</div>

				{/*Date*/}
				<div className="grid grid-cols-1 gap-5 sm:grid-cols-2">
					<div>
					<label htmlFor="startDate" className={labelClass}>
						Start Date
					</label>

					<input id="startDate" type="date" value={formData.startDate}
						onChange={(e) => onChange("startDate", e.target.value)}
						className={inputClass} />
					</div>
					<div>
						<label htmlFor="endDate"
							   className={labelClass} >
								End Date
						</label>

						<input id="endDate" type="date" min={formData.startDate || undefined}
							value={formData.endDate}
							onChange={(e) => onChange("endDate", e.target.value)}
							className={inputClass}/>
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
								value={formData.maxParticipants}
								onChange={(e) => onChange("maxParticipants", Number(e.target.value))}
								className={inputClass}
						/>
					</div>
					<div>
						<label id="difficulty" className={labelClass}>
							Difficulty
						</label>

						<select id="difficulty" value={formData.difficulty}
							onChange={(e) => onChange("difficulty", e.target.value)}
							className="w-full rounded-lg border border-[#424843] bg-[#111413] px-4 py-3 text-[#e1e3e1] outline-none focus:border-[#accfb6]"
							>
								<option value="BEGINNER">Beginner</option>
								<option value="INTERMEDIATE">Intermediate</option>
								<option value="EXPERT">Expert</option>
							</select>
					</div>
				</div>
			</div>
		);
}
