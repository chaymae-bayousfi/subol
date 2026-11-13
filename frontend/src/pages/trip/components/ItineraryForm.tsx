import { useFormContext, useFieldArray } from "react-hook-form";
import type { Destination } from "./TripInformationForm";
import { useEffect, useState } from "react";
import { useAuth } from "@/context/useAuth";
import type { CreateTripFormData } from "../types/trip";


const  API_URL = 'http://localhost:3000';


const labelClass="mb-2 text-xs font-semibold uppercase tracking-[0.12em] text-[#c2c8c1]";

const inputClass="w-full rounded-xl border border-[#424843]/80 bg-[#191c1b] px-4 py-3 text-sm text-[#e1e3e1] outline-none transition focus:border-[#accfb6] focus:ring-2 focus:ring-[#accfb6]/10 disabled:opacity-50";



export default function ItineraryForm(){


	const {register,
		control,
		watch,
		setValue,
		formState: {errors},
	} = useFormContext<CreateTripFormData>();


	const {accessToken, isInitializing} = useAuth();

	const [destination, setDestination] = useState<Destination[]>([]);
	const [loading, setLoading] = useState(true);
	const [error, setError] = useState("");

	const {fields, append, remove} = useFieldArray({
		control,
		name :"itineraryItems",
	});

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

				const response = await fetch(`${API_URL}/destinations`, {
					method : "GET",
					headers : {
						Authorization : `Bearer ${accessToken}`,
					},
				});

				if (!response.ok)
				{
					throw new Error(`Request Failed, ${response.status}`);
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

		return () => {
			cancelled = true;
		};
	},[accessToken, isInitializing]);

	const addActivity = () => {
		append({
			"title" : "",
			"description" : "",
			"startAt" : "",
			"endAt" : "",
			"order" : fields.length,
			"destinationId" : "",
			"activityId" : "",
		});
	};

	const removeActivity = (index : number)=> {
		remove(index);

		fields.forEach((_, fieldIndex) => {
			if (fieldIndex > index) {
				setValue(`itineraryItems.${fieldIndex - 1 }.order`, fieldIndex - 1);
			}
		});
	};


	return(
		<div className="space-y-6">
			{loading && (
				<p className="text-sm text-[#c2c8c1]">
					Loading destinations...
				</p>
			)}

			{error && (
				<p className="text-sm text-red-400">{error}</p>
			)}

			{!loading && !error && fields.length === 0 && (
					<div className="rounded-xl border border-[#8c928c]/30 bg-[#111413]/80 px-6 py-10 text-center">
					<p className="text-sm text-[#cde7d5]">
						You haven't added any activities yet.
					</p>
					<p className="mt-1 text-ts text-[#71977c]">
						Start planning what you'll do during your trip.
					</p>
				</div>
			)}

			{ fields.map((field, index) => {

				const selectedDestinationId = watch(`itineraryItems.${index}.destinationId`);

				const selectedDestination = destination.find(
					(destination) => destination.id === selectedDestinationId );

				const destinationField = register(`itineraryItems.${index}.destinationId`);


				return (
					<div key={field.id}
						className="space-y-5 rounded-2xl border border-[#424843] bg-[#191c1b] p-5"
					>
						<div className="flex items-center justify-between">
							<h3 className="font-semibold text-[#e1e3e1]">
								Activity {index + 1}
							</h3>
							<button type="button" onClick={() => removeActivity(index)}
							className="text-sm text-red-400 transition hover:text-red-300">
								remove
							</button>
						</div>

						{/*Destiation*/}
						<div>
							<label htmlFor={`destination-${index}`} className={labelClass}>
								Destination
							</label>
							<select id={`destination-${index}`} {...destinationField}
								onChange={(event)=> {
									destinationField.onChange(event);

									setValue(`itineraryItems.${index}.activityId`, "", {shouldValidate : true, shouldDirty :true,});
								}}
								disabled={loading || !!error || destination.length === 0}
								className={inputClass}
							>
								<option value="">Choose a destination</option>
								{destination.map((destination) => (
									<option key={destination.id} value={destination.id}>
										{destination.name}-{destination.region}
									</option>
								))}
							</select>
							{errors.itineraryItems?.[index]?.destinationId && (
								<p className="mt-2 text-sm text-red-400">
									{errors.itineraryItems[index]?.destinationId?.message}
								</p>
							)}
						</div>

						{/*Activity type*/}
						<div>
							<label htmlFor={`activity-${index}`} className={labelClass}>
								Activity type
							</label>
							<select id={`activity-${index}`}
								{...register(`itineraryItems.${index}.activityId`)}
								disabled={!selectedDestination}
								className={inputClass}
							>
								<option value="">
									{selectedDestination ? "Choose an activity" : "Choose a destination first"}
								</option>
								{selectedDestination?.activities.map((activity) => (
									<option key={activity.id} value={activity.id}>
										{activity.name}
									</option>
								))}
								</select>
								{errors.itineraryItems?.[index]?.activityId && (
									<p className="mt-2 text-sm text-red-400">
										{errors.itineraryItems[index]?.activityId?.message}
									</p>
								)}
								{selectedDestination && selectedDestination.activities.length === 0 && (
									<p className="mt-2 text-xs text-[#8c928c]">
										No activities are availabale for this destination.
									</p>
								)}
					</div>
					{/* Title*/}
					<div>
						<label htmlFor={`title-${index}`} className={labelClass}>
							Activity title
						</label>
						<input id={`title-${index}`} type="text" placeholder="e.g Hike to waterfalls"
							className={inputClass}
							{...register(`itineraryItems.${index}.title`)}
						/>

						{errors.itineraryItems?.[index]?.title && (
							<p className="mt-3 text-sm text-red-400">
								{errors.itineraryItems[index]?.title?.message}
							</p>
						)}
					</div>
					{/* Desciption*/}
					<div>
						<label htmlFor={`description-${index}`} className={labelClass}>
							Description
						</label>
						<textarea id={`description-${index}`} rows={3} placeholder="Describe this activity..."
									className={`${inputClass} resize-none`}
									{...register(`itineraryItems.${index}.description`)}
						/>
					</div>
					{/*Date or times of the activities */}
					<div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
						<div>
						<label htmlFor={`startAt-${index}`} className={labelClass}>
							Start Date and time
						</label>
						<input id={`startAt-${index}`}
							type="datetime-local"
							className={inputClass}
							{...register(`itineraryItems.${index}.startAt`)}
						/>
						{errors.itineraryItems?.[index]?.startAt && (
							<p className="mt-2 text-sm text-red-400">
								{errors.itineraryItems[index]?.startAt?.message}
							</p>
						)}
						</div>

						<div>
						<label htmlFor={`endAt-${index}`} className={labelClass}>
							End  date and time
						</label>
						<input id={`endAt-${index}`}
							type="datetime-local"
							className={inputClass}
							{...register(`itineraryItems.${index}.endAt`)}
						/>
						{errors.itineraryItems?.[index]?.endAt && (
							<p className="mt-2 text-sm text-red-400">
								{errors.itineraryItems[index]?.endAt?.message}
							</p>
						)}
						</div>
					</div>
				</div>
				);
			})}

			<button type="button" onClick={addActivity}
				disabled={loading || !!error || destination.length === 0}
				className="w-full rounded-xl border border-dashed border-[#accfb6]/60 bg-[#111413]/80 px-4 py-4 text-sm
							font-semibold text-[#accfb6] transition hover:border-[#accfb6] hover:bg-[#accfb6]/5 disabled:cursor-not-allowed
							disabled:opacity-50">
				+ Add another activity
			</button>

			{errors.itineraryItems?.message && (
				<p className="text-sm text-red-400">
					{errors.itineraryItems.message}
				</p>
			)}
		</div>
	);
}
