
import { useEffect, useState } from "react";
import {
		LoaderCircle,
		Save,
		X,
} from "lucide-react";

import type {
	TripOutletContext,
	ItineraryItemDetails,
	DestinationOption,
	UpdateItineraryItemDto,
} from "../../types/trip";
import { useAuth } from "@/context/useAuth";
import CustomDropdown from "@/components/ui/CustomDropDown";


type EditItineraryModalProps = {
	item: ItineraryItemDetails;
	trip: TripOutletContext["trip"];
	accessToken: string;
	onClose: () => void;
	onUpdated: () => void;
	refreshTrip: TripOutletContext["refreshTrip"];
};

type EditForm = {
	title: string;
	description: string;
	destinationId: string;
	activityId: string;
	date: string;
	startTime: string;
	endTime: string;
};


function getLocalDate(date: Date) {
	return [
		date.getFullYear(),
		String(date.getMonth() + 1).padStart(2, "0"),
		String(date.getDate()).padStart(2, "0"),
	].join("-");
}


function getLocalTime(date: Date) {
	return `${String(date.getHours()).padStart(2, "0")}:${String(
		date.getMinutes(),
	).padStart(2, "0")}`;
}

export default function EditItineraryModal({
	item,
	trip,
	accessToken,
	onClose,
	onUpdated,
	refreshTrip,
	}: EditItineraryModalProps) {
	const [destinations, setDestinations] = useState<DestinationOption[]>([]);
	const [loadingDestinations, setLoadingDestinations] = useState(true);
	const [saving, setSaving] = useState(false);
	const [error, setError] = useState("");
	const {apiFetch} = useAuth();

	const [form, setForm] = useState<EditForm>(() => {
	const start = new Date(item.startAt);
	const end = new Date(item.endAt);

	return {
		title: item.title,
		description: item.description ?? "",
		destinationId: item.destinationId,
		activityId: item.activityId,
		date: getLocalDate(start),
		startTime: getLocalTime(start),
		endTime: getLocalTime(end),
		};
	})

	useEffect(() => {
		async function loadDestinations() {
			try {
					setLoadingDestinations(true);
					setError("");

					const response = await apiFetch(`/destinations/for-trip`);

					if (!response.ok)
					{
						throw new Error("Could not load destinations.");
					}

					const data: DestinationOption[] = await response.json();
					setDestinations(data);
			} catch (err) {
				setError(err instanceof Error ? err.message : "Could not load destinations.");
			} finally {
				setLoadingDestinations(false);
			}
		}

		loadDestinations();
	}, [accessToken, apiFetch]);


	function handleDestinationChange(destinationId: string) {

		const selectedDestination = destinations.find(
			(destination) => destination.id === destinationId);

		setForm((previous) => {
			const canKeepCurrentActivity =
				destinationId === previous.destinationId &&
				(
					selectedDestination?.activities.some(
						(activity) => activity.id === previous.activityId,
					) ||
					(
						destinationId === item.destinationId &&
						previous.activityId === item.activityId
					)
				);

			return {
				...previous,
				destinationId,
				activityId: canKeepCurrentActivity
					? previous.activityId
					: selectedDestination?.activities[0]?.id ?? "",
			};
		});
	}

	async function handleSave() {
		setError("");

		if (!form.title.trim() || !form.destinationId ||
		!form.activityId ||!form.date ||!form.startTime ||!form.endTime)
		{
			setError("Please complete all required fields.");
			return;
		}

		const startAt = new Date(`${form.date}T${form.startTime}`);
		const endAt = new Date(`${form.date}T${form.endTime}`);
		if (Number.isNaN(startAt.getTime()) || Number.isNaN(endAt.getTime())) 
		{
			setError("Please enter a valid date and time.");
			return;
		}

		if (endAt <= startAt)
		{
			setError("The end time must be after the start time.");
			return;
		}

		const updateData: UpdateItineraryItemDto = {
			title: form.title.trim(),
			description: form.description,
			destinationId: form.destinationId,
			activityId: form.activityId,
			startAt: startAt.toISOString(),
			endAt: endAt.toISOString(),
		};

		try {
			setSaving(true);

			const response = await apiFetch(`/trips/${trip.id}/itinerary/${item.id}`,
				{
					method: "PATCH",
					headers: {
						"Content-Type": "application/json",
					},
					body: JSON.stringify(updateData),
				},
			);

			const result = await response.json();

			if (!response.ok) {
				throw new Error(
				Array.isArray(result.message)
					? result.message.join(", ")
					: result.message || "Could not update the itinerary.",
				);
			}

			await refreshTrip();

			onUpdated();
			onClose();
		} catch (err) {
		setError(err instanceof Error ? err.message : "Something went wrong while updating the itinerary.");
		} finally {
			setSaving(false);
		}
	}

	const selectedDestination = destinations.find(
		(destination) => destination.id === form.destinationId);


	const isOriginalDestination = form.destinationId === item.destinationId;

	const hasAvailableActivities = (selectedDestination?.activities.length ?? 0) > 0;

	const canKeepOriginalActivity = isOriginalDestination && !!form.activityId;

	return (
			<div className="fixed inset-0 z-50 overflow-y-auto bg-black/70 backdrop-blur-sm">
				<div className="flex min-h-dvh items-start justify-center sm:items-center sm:p-4">
					<div
						role="dialog"
						aria-modal="true"
						aria-labelledby="edit-itinerary-title"
						className="
							my-0 min-h-dvh w-full min-w-0
							border border-[#323534] bg-[#191c1b]
							p-4 text-[#e1e3e1] shadow-2xl
							sm:my-4 sm:min-h-0 sm:max-h-[90dvh]
							sm:max-w-xl sm:overflow-y-auto
							sm:rounded-2xl sm:p-6
						"
					>
				{/* Modal heading */}
				<div className="mb-6 flex items-center justify-between gap-3">
				<div>
					<p className="text-xs uppercase tracking-[0.2em] text-[#accfb6]">
					Trip planner
					</p>

					<h3 
						id="edit-itinerary-title"
    					className="mt-1 text-xl font-serif text-[#e1e3e1] sm:text-2xl">
					Edit activity
					</h3>
				</div>

				<button
					type="button"
					onClick={onClose}
					disabled={saving}
					className="rounded-lg p-2 text-[#8c928c] transition hover:bg-[#282b29] hover:text-white disabled:opacity-50"
				>
					<X size={20} />
				</button>
				</div>

				{loadingDestinations ? (
				<div className="flex items-center justify-center gap-3 py-12 text-sm text-[#8c928c]">
					<LoaderCircle
					size={20}
					className="animate-spin text-[#accfb6]"
					/>
					Loading destinations...
				</div>
				) : (
				<div className="min-w-0 space-y-5">

					{/* Title */}
					<div>
					<label className="mb-2 block text-sm text-[#a5aaa4]">
						Activity title *
					</label>

					<input
						type="text"
						value={form.title}
						onChange={(e) =>
						setForm((previous) => ({
							...previous,
							title: e.target.value,
						}))
						}
						maxLength={100}
						className="w-full rounded-xl border border-[#323534] bg-[#111413] px-4 py-3 text-sm text-[#e1e3e1] outline-none focus:border-[#accfb6]"
					/>
					</div>

					{/* Description */}
					<div>
					<label className="mb-2 block text-sm text-[#a5aaa4]">
						Description
					</label>

					<textarea
						value={form.description}
						onChange={(e) =>
						setForm((previous) => ({
							...previous,
							description: e.target.value,
						}))
						}
						maxLength={2000}
						rows={3}
						placeholder="Describe this activity..."
						className="w-full resize-y rounded-xl border border-[#323534] bg-[#111413] px-4 py-3 text-sm text-[#e1e3e1] outline-none focus:border-[#accfb6]"
					/>
					</div>

					{/* Destination */}

					<div className="relative z-20 min-w-0">
					<label className="mb-2 block text-sm text-[#a5aaa4]">
						Destination *
					</label>

					<CustomDropdown
						id="edit-itinerary-destination"
						ariaLabel="Destination"
						placeholder="Select a destination"
						value={form.destinationId}
						onChange={handleDestinationChange}
						options={[
							...(!destinations.some(
								(destination) => destination.id === form.destinationId,
							) && form.destinationId
								? [{
									value: form.destinationId,
									label: item.destination.name,
								}]
								: []),
							...destinations.map((destination) => ({
								value: destination.id,
								label: destination.name,
							})),
						]}
					/>
					</div>

				<div className="relative z-10 min-w-0">
					<label className="mb-2 block text-sm text-[#a5aaa4]">
						Activity *
					</label>

				<CustomDropdown
					id="edit-itinerary-activity"
					ariaLabel="Activity"
					placeholder={
						!form.destinationId
							? "Select a destination first"
							: !hasAvailableActivities
								? "No activities available"
								: "Select an activity"
					}
					value={form.activityId}
					onChange={(value) =>
						setForm((previous) => ({
							...previous,
							activityId: value,
						}))
					}
					disabled={!form.destinationId || !hasAvailableActivities}
					options={[
						...(canKeepOriginalActivity &&
						!selectedDestination?.activities.some(
							(activity) => activity.id === form.activityId,
						)
							? [{
								value: form.activityId,
								label: `${item.activity.name} (current activity)`,
							}]
							: []),
						...(selectedDestination?.activities ?? []).map((activity) => ({
							value: activity.id,
							label: activity.name,
						})),
					]}
				/>

				{!hasAvailableActivities && form.destinationId && (
					<p className="mt-2 text-xs text-[#D9A477]">
					This destination has no activities assigned. You can keep the
					current activity only if you haven't changed the destination.
					</p>
				)}
				</div>

				{/* Date */}
					<div>
					<label className="mb-2 block text-sm text-[#a5aaa4]">
						Date *
					</label>

					<input
						type="date"
						min={trip.startDate.slice(0, 10)}
						max={trip.endDate.slice(0, 10)}
						value={form.date}
						onChange={(e) =>
						setForm((previous) => ({
							...previous,
							date: e.target.value,
						}))
						}
						className="w-full rounded-xl border border-[#323534] bg-[#111413] px-4 py-3 text-sm text-[#e1e3e1] outline-none focus:border-[#accfb6]"
					/>
					</div>

					{/* Times */}
					<div className="grid min-w-0 grid-cols-1 gap-4 sm:grid-cols-2">
					<div className="min-w-0">
						<label className="mb-2 block text-sm text-[#a5aaa4]">
						Start time *
						</label>

						<input
						type="time"
						value={form.startTime}
						onChange={(e) =>
							setForm((previous) => ({
							...previous,
							startTime: e.target.value,
							}))
						}
						className="w-full min-w-0 rounded-xl border border-[#323534] bg-[#111413] px-3 py-3 text-sm text-[#e1e3e1] outline-none focus:border-[#accfb6]"
						/>
					</div>

					<div className="min-w-0">
						<label className="mb-2 block text-sm text-[#a5aaa4]">
						End time *
						</label>

						<input
						type="time"
						value={form.endTime}
						onChange={(e) =>
							setForm((previous) => ({
							...previous,
							endTime: e.target.value,
							}))
						}
						className="w-full min-w-0 rounded-xl border border-[#323534] bg-[#111413] px-3 py-3 text-sm text-[#e1e3e1] outline-none focus:border-[#accfb6]"
						/>
					</div>
					</div>

					{/* Error */}
					{error && (
					<p
						role="alert"
							className="rounded-lg border border-red-500/20 bg-red-500/10 px-3 py-2 text-sm text-red-300"
						>
						{error}
					</p>
					)}

					{/* Actions */}
					<div className="flex flex-col-reverse gap-3 border-t border-[#323534] pt-5 sm:flex-row sm:justify-end">
					<button
						type="button"
						onClick={onClose}
						disabled={saving}
						className="w-full rounded-xl border border-[#323534] px-4 py-2.5 text-sm text-[#a5aaa4] transition hover:bg-[#282b29] disabled:opacity-50 sm:w-auto"
					>
						Cancel
					</button>

					<button
						type="button"
						onClick={handleSave}
						disabled={saving || loadingDestinations}
						className="inline-flex w-full items-center justify-center gap-2 rounded-xl bg-[#accfb6] px-5 py-2.5 text-sm font-semibold text-[#111413] transition hover:bg-[#c0ddc8] disabled:cursor-not-allowed disabled:opacity-50 sm:w-auto"
					>
						{saving ? (
						<>
							<LoaderCircle size={16} className="animate-spin" />
							Saving...
						</>
						) : (
						<>
							<Save size={16} />
							Save changes
						</>
						)}
					</button>
					</div>
				</div>
				)}
			</div>
			</div>
		</div>
	);
}
