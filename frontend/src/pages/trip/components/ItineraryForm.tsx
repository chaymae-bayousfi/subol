
import {Controller, useFormContext, useFieldArray , useWatch} from "react-hook-form";
import type { CreateTripFormData } from "../types/trip";
import { Trash2, Plus, CalendarDays } from "lucide-react";
import { useDestinations } from "../context/DestinationContext";
import CustomDropdown from "@/components/ui/CustomDropDown";

const MAX_ACTIVITIES = 20;

const labelClass ="mb-2 block text-xs font-semibold uppercase tracking-[0.12em] text-[#c2c8c1]";
const inputClass ="block w-full min-w-0 max-w-full rounded-xl border border-[#424843]/80 bg-[#191c1b] px-3 py-3 text-sm text-[#e1e3e1] outline-none transition focus:border-[#accfb6] focus:ring-2 focus:ring-[#accfb6]/10 disabled:opacity-50 sm:px-4 sm:py-3";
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

interface ItineraryDayCardProps {
	dayIndex: number;
	destinations: Destination[];
	loading: boolean;
	totalActivities: number;
	onRemoveDay: (index: number) => void;
}

function ItineraryDayCard({
	dayIndex,
	destinations,
	loading,
	totalActivities,
	onRemoveDay,
}: ItineraryDayCardProps) {
	const {
		register,
		control,
		setValue,
		formState: { errors }} = useFormContext<CreateTripFormData>();

	const {
		fields: activityFields,
		append: appendActivity,
		remove: removeActivity,
	} = useFieldArray({
		control,
		name: `itineraryDays.${dayIndex}.activities`,
	});


	const selectedDestinationId = useWatch({
		control,
		name: `itineraryDays.${dayIndex}.destinationId`,
	});

	const selectedDestination = destinations.find(
		(destination) => destination.id === selectedDestinationId);


	const handleAddActivity = () => {
		if (totalActivities >= MAX_ACTIVITIES)
			return;

		appendActivity(
		{
			title: "",
			description: "",
			activityId: "",
			startTime: "",
			endTime: "",
		});
	};


	const handleDestinationChange = () =>
	{
		activityFields.forEach((_, activityIndex) => {
			setValue(
				`itineraryDays.${dayIndex}.activities.${activityIndex}.activityId`,
				"",
				{
					shouldValidate: false,
					shouldDirty: true,
					shouldTouch: true,
				}
			);
		});
	};

	const dayErrors = errors.itineraryDays?.[dayIndex];

	return (
		<div className="relative rounded-2xl border border-[#424843] bg-[#191c1b]">
			{/* Day header */}
			<div className="flex flex-col gap-3 border-b border-[#424843]/70 bg-[#1d201f] px-3 py-4 sm:flex-row sm:items-center sm:justify-between sm:px-5">
			<div className="flex min-w-0 items-center gap-3">
				<div className="flex h-10 w-10 items-center justify-center rounded-xl bg-[#D9A477]/10 text-[#D9A477]">
				<CalendarDays size={19} />
				</div>

				<div>
				<h3 className="font-semibold text-[#e1e3e1]">
					Day {dayIndex + 1}
				</h3>

				<p className="text-xs text-[#8c928c]">
					{activityFields.length}{" "}
					{activityFields.length === 1 ? "activity" : "activities"}
				</p>
				</div>
			</div>

			<button
				type="button"
				onClick={() => onRemoveDay(dayIndex)}
				className="flex min-h-10 w-fit shrink-0 items-center gap-2 rounded-lg px-2 text-sm text-red-400 transition hover:bg-red-400/10 hover:text-red-300"
			>
				<Trash2 size={16} />
				Remove day
			</button>
			</div>

		<div className="relative z-0 min-w-0 space-y-5 p-3 sm:space-y-6 sm:p-5">
			{/* Date */}
			<div>
				<label
				htmlFor={`day-date-${dayIndex}`}
				className={labelClass}
				>
				Day date
				</label>

				<input
				id={`day-date-${dayIndex}`}
				type="date"
				className={inputClass}
				{...register(`itineraryDays.${dayIndex}.date`)}
				/>

				{dayErrors?.date && (
				<p className="mt-2 text-sm text-red-400">
					{dayErrors.date.message}
				</p>
				)}
			</div>

			{/* Destination */}
			<div className="relative z-20 min-w-0">
				<label
					htmlFor={`day-destination-${dayIndex}`}
					className={labelClass}
				>
					Destination
				</label>

				<Controller
					name={`itineraryDays.${dayIndex}.destinationId`}
					control={control}
					render={({ field }) => (
						<CustomDropdown
							id={`day-destination-${dayIndex}`}
							ariaLabel={`Destination for day ${dayIndex + 1}`}
							placeholder="Choose a destination"
							disabled={loading || destinations.length === 0}
							value={field.value}
							onChange={(value) => {
								field.onChange(value);
								handleDestinationChange();
							}}
							options={destinations.map((destination) => ({
								value: destination.id,
								label: destination.name,
								description: destination.region
									? destination.region.replaceAll("_", " ")
									: undefined,
							}))}
						/>
					)}
				/>

				{dayErrors?.destinationId && (
					<p className="mt-2 break-words text-sm text-red-400">
						{dayErrors.destinationId.message}
					</p>
				)}
			</div>
			{/* Activities */}
			<div className="space-y-4">
				<div>
				<h4 className="font-semibold text-[#e1e3e1]">
					Activities
				</h4>

				<p className="mt-1 text-xs text-[#8c928c]">
					Add the activities planned for this day.
				</p>
				</div>

				{activityFields.map((activityField, activityIndex) => {
				const activityErrors =
					dayErrors?.activities?.[activityIndex];

					return (
						<div
						key={activityField.id}
						className="relative w-full min-w-0 space-y-4 rounded-xl border border-[#424843]/70 bg-[#111413] p-3 sm:space-y-5 sm:p-4"
						>
						{/* Activity header */}
						<div className="flex min-w-0 items-center justify-between gap-2">
							<h5 className="min-w-0 break-words text-sm font-semibold text-[#D9A477]">
								Activity {activityIndex + 1}
							</h5>

							<button
								type="button"
								onClick={() => removeActivity(activityIndex)}
								className="flex min-h-9 shrink-0 items-center gap-2 rounded-lg px-2 text-xs text-red-400 transition hover:bg-red-400/10 hover:text-red-300"
							>
								<Trash2 size={14} />
								Remove
							</button>
						</div>

						{/* Activity type */}
						<div className="min-w-0">
							<label
								htmlFor={`activity-type-${dayIndex}-${activityIndex}`}
								className={labelClass}
							>
								Activity type
							</label>

							<Controller
								name={`itineraryDays.${dayIndex}.activities.${activityIndex}.activityId`}
								control={control}
								render={({ field }) => (
									<CustomDropdown
										id={`activity-type-${dayIndex}-${activityIndex}`}
										ariaLabel={`Activity type for activity ${activityIndex + 1}, day ${dayIndex + 1}`}
										placeholder={
											!selectedDestinationId
												? "Choose a destination first"
												: !selectedDestination?.activities.length
													? "No activities available"
													: "Choose an activity"
										}
										disabled={
											!selectedDestination ||
											selectedDestination.activities.length === 0
										}
										value={field.value}
										onChange={field.onChange}
										options={(selectedDestination?.activities ?? []).map(
											(activity) => ({
												value: activity.id,
												label: activity.name,
											}),
										)}
									/>
								)}
							/>

							{activityErrors?.activityId && (
								<p className="mt-2 break-words text-sm text-red-400">
									{activityErrors.activityId.message}
								</p>
							)}

							{selectedDestination &&
								selectedDestination.activities.length === 0 && (
									<p className="mt-2 text-xs text-[#8c928c]">
										No activities are available for this destination.
									</p>
								)}
						</div>


						{/* Activity title */}
						<div>
							<label
							htmlFor={`activity-title-${dayIndex}-${activityIndex}`}
							className={labelClass}
							>
							Activity title
							</label>

							<input
							id={`activity-title-${dayIndex}-${activityIndex}`}
							type="text"
							placeholder="e.g. Hike to waterfalls"
							className={inputClass}
							{...register(
								`itineraryDays.${dayIndex}.activities.${activityIndex}.title`
							)}
							/>

							{activityErrors?.title && (
							<p className="mt-2 text-sm text-red-400">
								{activityErrors.title.message}
							</p>
							)}
						</div>

						{/* Description */}
						<div>
							<label
							htmlFor={`activity-description-${dayIndex}-${activityIndex}`}
							className={labelClass}
							>
							Description
							</label>

							<textarea
							id={`activity-description-${dayIndex}-${activityIndex}`}
							rows={3}
							placeholder="Describe this activity..."
							className={`${inputClass} resize-none`}
							{...register(
								`itineraryDays.${dayIndex}.activities.${activityIndex}.description`
							)}
							/>

							{activityErrors?.description && (
							<p className="mt-2 text-sm text-red-400">
								{activityErrors.description.message}
							</p>
							)}
						</div>

						{/* Times */}
						<div className="grid min-w-0 grid-cols-1 gap-4 sm:grid-cols-2">
							<div>
							<label
								htmlFor={`start-time-${dayIndex}-${activityIndex}`}
								className={labelClass}
							>
								Start time
							</label>

							<input
								id={`start-time-${dayIndex}-${activityIndex}`}
								type="time"
								className={inputClass}
								{...register(
								`itineraryDays.${dayIndex}.activities.${activityIndex}.startTime`
								)}
							/>

							{activityErrors?.startTime && (
								<p className="mt-2 text-sm text-red-400">
								{activityErrors.startTime.message}
								</p>
							)}
							</div>

							<div>
							<label
								htmlFor={`end-time-${dayIndex}-${activityIndex}`}
								className={labelClass}
							>
								End time
							</label>

							<input
								id={`end-time-${dayIndex}-${activityIndex}`}
								type="time"
								className={inputClass}
								{...register(
								`itineraryDays.${dayIndex}.activities.${activityIndex}.endTime`
								)}
							/>

							{activityErrors?.endTime && (
								<p className="mt-2 text-sm text-red-400">
								{activityErrors.endTime.message}
								</p>
							)}
							</div>
						</div>
						</div>
					);
				})}

				{/* Add activity */}
				<button
				type="button"
				onClick={handleAddActivity}
				disabled={totalActivities >= MAX_ACTIVITIES}
				className="flex w-full items-center justify-center gap-2 rounded-xl border border-dashed border-[#accfb6]/50 bg-[#accfb6]/5 px-4 py-3 text-sm font-semibold text-[#accfb6] transition hover:border-[#accfb6] hover:bg-[#accfb6]/10 disabled:cursor-not-allowed disabled:opacity-40"
				>
				<Plus size={17} />
				Add activity to this day
				</button>

				{dayErrors?.activities?.message && (
				<p className="text-sm text-red-400">
					{dayErrors.activities.message}
				</p>
				)}
			</div>
			</div>
		</div>
		);
}



	export default function ItineraryForm() {
		const {
			control,
			formState: { errors },
		} = useFormContext<CreateTripFormData>();


		const {
			destinations,
			loadingDestinations,
			destinationError,
		} = useDestinations();


		const {
			fields: dayFields,
			append: appendDay,
			remove: removeDay,
		} = useFieldArray({
			control,
			name: "itineraryDays",
		});

		const itineraryDays = useWatch({
			control,
			name: "itineraryDays",
		}) ?? [];

		const totalActivities = itineraryDays.reduce(
			(total, day) => total + (day.activities?.length ?? 0),0);


		const handleAddDay = () => {
			appendDay({
			date: "",
			destinationId: "",
			activities: [
				{
				title: "",
				description: "",
				activityId: "",
				startTime: "",
				endTime: "",
				},
			],
			});
		};
			return (
				<div className="min-w-0 space-y-5 sm:space-y-6">
				{/* Loading */}
				{loadingDestinations && (
					<p className="text-sm text-[#c2c8c1]">
					Loading destinations...
					</p>
				)}

				{/* Error */}
				{destinationError && (
					<p className="rounded-xl border border-red-400/20 bg-red-400/5 p-4 text-sm text-red-400">
					{destinationError}
					</p>
				)}

				{/* Empty state */}
				{!loadingDestinations &&
					!destinationError &&
					dayFields.length === 0 && (
					<div className="w-full min-w-0 rounded-2xl border border-dashed border-[#424843] bg-[#111413]/80 px-3 py-8 text-center sm:px-6 sm:py-12">
						<div className="mx-auto mb-4 flex h-12 w-12 items-center justify-center rounded-xl bg-[#D9A477]/10 text-[#D9A477]">
						<CalendarDays size={22} />
						</div>

						<h3 className="font-semibold text-[#e1e3e1]">
						Your itinerary is empty
						</h3>

						<p className="mt-2 text-sm text-[#8c928c]">
						Start planning your adventure by adding your first day.
						</p>
					</div>
					)}

				{/* Days */}
				{dayFields.map((day, dayIndex) => (
					<ItineraryDayCard
					key={day.id}
					dayIndex={dayIndex}
					destinations={destinations}
					loading={loadingDestinations}
					totalActivities={totalActivities}
					onRemoveDay={removeDay}
					/>
				))}

				<div className="flex min-w-0 justify-end">
					<p className="text-xs text-[#8c928c]">
					{totalActivities}/{MAX_ACTIVITIES} activities
					</p>
				</div>

				{/* Add day */}
				<button
					type="button"
					onClick={handleAddDay}
					disabled={
					loadingDestinations ||
					!!destinationError ||
					destinations.length === 0
					}
					className="flex w-full items-center justify-center gap-2 rounded-xl border border-dashed border-[#e1e2e3]/50 bg-[#191c1b] px-4 py-4 text-sm font-semibold text-[#D9A477] transition hover:border-[#e1e2e3] hover:bg-[#282b29] disabled:cursor-not-allowed disabled:opacity-40"
				>
					<Plus size={18} />
					{ itineraryDays.length === 0 ? "plan your day" : "plan another day"}
				</button>

				{/* General itinerary error */}
				{errors.itineraryDays?.message && (
					<p className="text-sm text-red-400">
					{errors.itineraryDays.message}
					</p>
				)}
				</div>
			);
}
