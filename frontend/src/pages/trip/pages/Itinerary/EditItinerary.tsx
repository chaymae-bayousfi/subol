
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

const API_URL = "http://localhost:3000";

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

					const response = await fetch(`${API_URL}/destinations/for-trip`, {
						headers: {
							Authorization: `Bearer ${accessToken}`,
						},
					});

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
	}, [accessToken]);


	function handleDestinationChange(destinationId: string) 
	{
		const selectedDestination = destinations.find(
			(destination) => destination.id === destinationId
			);

		setForm((previous) => ({
			...previous,
			destinationId,
			activityId: selectedDestination?.activities[0]?.id ?? "",
		}));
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

			const response = await fetch(`${API_URL}/trips/${trip.id}/itinerary/${item.id}`,
				{
					method: "PATCH",
					headers: {
						"Content-Type": "application/json",
						Authorization: `Bearer ${accessToken}`,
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
			<div className="fixed inset-0 z-50 flex items-center justify-center bg-black/70 p-4 backdrop-blur-sm">
			<div className="max-h-[90vh] w-full max-w-xl overflow-y-auto rounded-2xl border border-[#323534] bg-[#191c1b] p-6 shadow-2xl">

				{/* Modal heading */}
				<div className="mb-6 flex items-center justify-between">
				<div>
					<p className="text-xs uppercase tracking-[0.2em] text-[#accfb6]">
					Trip planner
					</p>

					<h3 className="mt-1 text-xl font-serif text-[#e1e3e1]">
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
				<div className="space-y-5">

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

					<div>
					<label className="mb-2 block text-sm text-[#a5aaa4]">
						Destination *
					</label>

					<select
						value={form.destinationId}
						onChange={(e) => handleDestinationChange(e.target.value)}
						className="w-full rounded-xl border border-[#323534] bg-[#111413] px-4 py-3 text-sm text-[#e1e3e1] outline-none focus:border-[#accfb6]"
					>
						<option value="">Select a destination</option>

						{/* Keep the current destination available even if the API list doesn't contain it. */}
						{!destinations.some(
						(destination) => destination.id === form.destinationId
						) && form.destinationId && (
						<option value={form.destinationId}>
							{item.destination.name}
						</option>
						)}

						{destinations.map((destination) => (
						<option key={destination.id} value={destination.id}>
							{destination.name}
						</option>
						))}
					</select>
					</div>

					<div>
				<label className="mb-2 block text-sm text-[#a5aaa4]">
					Activity *
				</label>

				<select
					value={form.activityId}
					onChange={(e) =>
					setForm((previous) => ({
						...previous,
						activityId: e.target.value,
					}))
					}
					disabled={!form.destinationId || !hasAvailableActivities}
					className="w-full rounded-xl border border-[#323534] bg-[#111413] px-4 py-3 text-sm text-[#e1e3e1] outline-none focus:border-[#accfb6] disabled:cursor-not-allowed disabled:opacity-50"
				>
					<option value="">
					{!form.destinationId
						? "Select a destination first"
						: !hasAvailableActivities
						? "No activities available for this destination"
						: "Select an activity"}
					</option>

					{/* Preserve the existing activity only for the original destination. */}
					{canKeepOriginalActivity &&
					!selectedDestination?.activities.some(
						(activity) => activity.id === form.activityId
					) && (
						<option value={form.activityId}>
						{item.activity.name} (current activity)
						</option>
					)}

					{selectedDestination?.activities.map((activity) => (
					<option key={activity.id} value={activity.id}>
						{activity.name}
					</option>
					))}
				</select>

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
					<div className="grid grid-cols-2 gap-4">
					<div>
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
						className="w-full rounded-xl border border-[#323534] bg-[#111413] px-3 py-3 text-sm text-[#e1e3e1] outline-none focus:border-[#accfb6]"
						/>
					</div>

					<div>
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
						className="w-full rounded-xl border border-[#323534] bg-[#111413] px-3 py-3 text-sm text-[#e1e3e1] outline-none focus:border-[#accfb6]"
						/>
					</div>
					</div>

					{/* Error */}
					{error && (
					<p className="rounded-lg border border-red-500/20 bg-red-500/10 px-3 py-2 text-sm text-red-300">
						{error}
					</p>
					)}

					{/* Actions */}
					<div className="flex justify-end gap-3 border-t border-[#323534] pt-5">
					<button
						type="button"
						onClick={onClose}
						disabled={saving}
						className="rounded-xl border border-[#323534] px-4 py-2.5 text-sm text-[#a5aaa4] transition hover:bg-[#282b29] disabled:opacity-50"
					>
						Cancel
					</button>

					<button
						type="button"
						onClick={handleSave}
						disabled={saving || loadingDestinations}
						className="inline-flex items-center gap-2 rounded-xl bg-[#accfb6] px-5 py-2.5 text-sm font-semibold text-[#111413] transition hover:bg-[#c0ddc8] disabled:cursor-not-allowed disabled:opacity-50"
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
	);
}
