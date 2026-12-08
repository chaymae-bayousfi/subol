
import { useEffect, useState } from "react";
import {
	FormProvider,
	useForm,
} from "react-hook-form";
import {
	Link,
	useNavigate,
	useParams,
	useOutletContext
} from "react-router-dom";
import {
	Compass,
	ImagePlus,
	Trash2,
	Check,
	X,
} from "lucide-react";

import { useAuth } from "@/context/useAuth";
import type {
	CreateTripFormData,
	TripDetails,
} from "../types/trip";
import TripInformationForm from "../components/TripInformationForm";


const API_URL = "http://localhost:3000";

	export default function EditTripPage() {
	const { id } = useParams<{ id: string }>();
	const { accessToken, user, isInitializing } = useAuth();
	const navigate = useNavigate();

	const [trip, setTrip] = useState<TripDetails | null>(null);
	const [loading, setLoading] = useState(true);
	const [saving, setSaving] = useState(false);
	const [error, setError] = useState("");

	const [coverFile, setCoverFile] = useState<File | null>(null);
	const [coverPreview, setCoverPreview] = useState<string | null>(null);
	const { refreshTrip } = useOutletContext<{
		trip: TripDetails;
		refreshTrip: () => Promise<void>;
	}>();

	const methods = useForm<CreateTripFormData>({
		defaultValues: {
		title: "",
		description: "",
		mainDestinationId: null,
		startDate: "",
		endDate: "",
		maxParticipants: 15,
		difficulty: "BEGINNER",
		itineraryDays: [],
		coverImage: null,
		},
		mode: "onTouched",
	});

	const { reset, handleSubmit } = methods;

	// Load the existing trip and fill the form.
	useEffect(() => {
		if (isInitializing) return;

		if (!accessToken || !id) {
		setLoading(false);
		setError("Please log in to edit this trip.");
		return;
		}

		const controller = new AbortController();

		const loadTrip = async () => {
		try {
			setLoading(true);
			setError("");

			const response = await fetch(`${API_URL}/trips/${id}`, {
			headers: {
				Authorization: `Bearer ${accessToken}`,
			},
			signal: controller.signal,
			});

			if (!response.ok) {
			throw new Error("Unable to load this trip.");
			}

			const data: TripDetails = await response.json();

			// Only the creator can edit this trip.
			if (data.creator.id !== user?.id) {
			throw new Error("You are not allowed to edit this trip.");
			}

			setTrip(data);

			// Populate the form with existing trip information.
			reset({
			title: data.title,
			description: data.description ?? "",
			mainDestinationId: data.mainDestination.id,
			startDate: data.startDate.slice(0, 10),
			endDate: data.endDate.slice(0, 10),
			maxParticipants: data.maxParticipants,
			difficulty: data.difficulty,
			itineraryDays: [],
			coverImage: null,
			});
		} catch (err) {
			if (err instanceof Error && err.name !== "AbortError") {
			setError(err.message);
			}
		} finally {
			if (!controller.signal.aborted) {
			setLoading(false);
			}
		}
		};

		loadTrip();

		return () => controller.abort();
	}, [id, accessToken, user?.id, isInitializing, reset]);

	// Create and clean up the temporary image preview.
	useEffect(() => {
		if (!coverFile) {
		setCoverPreview(null);
		return;
		}

		const url = URL.createObjectURL(coverFile);
		setCoverPreview(url);

		return () => URL.revokeObjectURL(url);
	}, [coverFile]);

	const handleCoverChange = (
		event: React.ChangeEvent<HTMLInputElement>
	) => {
		const file = event.target.files?.[0];

		if (!file) return;

		const allowedTypes = [
		"image/jpeg",
		"image/png",
		"image/webp",
		];

		if (!allowedTypes.includes(file.type)) {
		setError("Please choose a JPG, PNG, or WebP image.");
		event.target.value = "";
		return;
		}

		if (file.size > 5 * 1024 * 1024) {
		setError("The cover image must be smaller than 5 MB.");
		event.target.value = "";
		return;
		}

		setError("");
		setCoverFile(file);

		// Allows selecting the same file again later.
		event.target.value = "";
	};

	const handleSave = async (values: CreateTripFormData) => {
		if (!id || !accessToken) return;

		try {
		setSaving(true);
		setError("");

		// 1. Update the trip's ordinary information.
		const response = await fetch(`${API_URL}/trips/${id}`, {
			method: "PATCH",
			headers: {
			Authorization: `Bearer ${accessToken}`,
			"Content-Type": "application/json",
			},
			body: JSON.stringify({
			title: values.title,
			description: values.description,
			mainDestinationId: values.mainDestinationId,
			startDate: values.startDate,
			endDate: values.endDate,
			maxParticipants: values.maxParticipants,
			difficulty: values.difficulty,
			}),
		});

		const data = await response.json().catch(() => null);

		if (!response.ok) {
			throw new Error(data?.message || "Unable to update the trip.");
		}

		// 2. Upload a replacement cover only if the user selected one.
		if (coverFile) {
			const formData = new FormData();
			formData.append("file", coverFile);

			const coverResponse = await fetch(
			`${API_URL}/trips/${id}/cover`,
			{
				method: "POST",
				headers: {
				Authorization: `Bearer ${accessToken}`,
				},
				body: formData,
			}
			);

			const coverData = await coverResponse.json().catch(() => null);

			if (!coverResponse.ok) {
			throw new Error(
				coverData?.message ||
				"Trip information was saved, but the cover image could not be uploaded."
			);
			}
		}
		await refreshTrip();

		navigate(`/trips/${id}`);
		} catch (err) {
		setError(
			err instanceof Error
			? err.message
			: "Something went wrong while updating the trip."
		);
		} finally {
		setSaving(false);
		}
	};

	// Loading state.
	if (isInitializing || loading) {
		return (
		<div className="min-h-screen bg-[#0c0f0e] flex items-center justify-center">
			<div className="text-center">
			<Compass
				className="mx-auto mb-3 animate-pulse text-[#A8CBB4]"
				size={32}
			/>
			<p className="text-sm text-white/45">
				Loading trip information...
			</p>
			</div>
		</div>
		);
	}

	// Error state.
	if (error && !trip) {
		return (
		<div className="min-h-screen bg-[#0c0f0e] flex flex-col items-center justify-center px-4">
			<p className="text-red-400">{error}</p>

			<Link
			to="/trips"
			className="mt-5 text-[#A8CBB4] hover:underline"
			>
			Back to trips
			</Link>
		</div>
		);
	}

	if (!trip) return null;

	const existingCover = trip.coverImageUrl
		? trip.coverImageUrl.startsWith("http")
		? trip.coverImageUrl
		: `${API_URL}${trip.coverImageUrl}`
		: null;

	return (
		// Full-screen blurred backdrop.
		<div className="fixed inset-0 z-50 flex items-center justify-center bg-black/75 p-4 backdrop-blur-sm">

		{/* Modal form container. */}
		<div className="relative max-h-[90vh] w-full max-w-2xl overflow-y-auto rounded-2xl border border-white/10 bg-[#151A17] p-6 text-white shadow-2xl sm:p-8">

			{/* Header */}
			<div className="flex items-start justify-between gap-4">
			<div>
				<div className="flex flex-wrap items-center gap-3">
				<h1 className="text-2xl font-semibold">
					Edit Trip
				</h1>

				<span className="rounded-full border border-[#D9A477] bg-[#D9A477]/10 px-2 py-1 text-sm text-[#D9A477]">
					Subol
				</span>
				</div>

				<p className="mt-2 text-sm text-white/45">
				Update your adventure details and trip cover.
				</p>
			</div>

			<Link
				to={`/trips/${id}`}
				aria-label="Close edit trip"
				className="shrink-0 text-white/50 transition hover:text-white"
			>
				<X size={20} />
			</Link>
			</div>

			<div className="my-5 border-t border-white/10" />

			<FormProvider {...methods}>
			<form
				onSubmit={handleSubmit(handleSave)}
				className="space-y-6"
			>

				{/* Trip information */}
				<section>
				<h2 className="mb-4 text-lg font-semibold">
					Trip Information
				</h2>

				<TripInformationForm />
				</section>

				<div className="border-t border-white/10" />

				{/* Cover image */}
				<section>
				<div className="mb-4">
					<h2 className="text-lg font-semibold">
					Trip Cover
					</h2>

					<p className="mt-1 text-sm text-white/45">
					Change the image representing your adventure.
					</p>
				</div>

				{coverPreview || existingCover ? (
					<div className="overflow-hidden rounded-xl border border-white/10">
					<img
						src={coverPreview || existingCover || ""}
						alt="Trip cover"
						className="h-52 w-full object-cover"
					/>

					<div className="flex items-center justify-between gap-3 p-4">
						<label
						htmlFor="edit-trip-cover"
						className="cursor-pointer text-sm text-[#A8CBB4] hover:underline"
						>
						Change Photo
						</label>

						{coverFile && (
						<button
							type="button"
							onClick={() => setCoverFile(null)}
							className="flex items-center gap-2 text-sm text-[#D9A477] hover:underline"
						>
							<Trash2 size={15} />
							Cancel replacement
						</button>
						)}
					</div>
					</div>
				) : (
					<label
					htmlFor="edit-trip-cover"
					className="flex cursor-pointer flex-col items-center rounded-xl border border-dashed border-white/20 bg-[#0D1210] px-5 py-9 text-center transition hover:border-[#A8CBB4]"
					>
					<ImagePlus
						size={30}
						className="mb-3 text-[#A8CBB4]"
					/>

					<span className="text-sm font-medium">
						Upload a cover image
					</span>

					<span className="mt-2 text-xs text-white/40">
						JPG, PNG or WebP · Maximum 5 MB
					</span>
					</label>
				)}

				<input
					id="edit-trip-cover"
					type="file"
					accept="image/jpeg,image/png,image/webp"
					onChange={handleCoverChange}
					className="hidden"
				/>
				</section>

				{/* Error */}
				{error && (
				<p className="rounded-xl border border-red-500/20 bg-red-500/10 p-3 text-sm text-red-400">
					{error}
				</p>
				)}

				{/* Actions */}
				<div className="flex flex-col-reverse gap-3 border-t border-white/10 pt-5 sm:flex-row sm:justify-end">

				<Link
					to={`/trips/${id}`}
					className="rounded-xl border border-white/15 px-5 py-3 text-center text-sm text-white/80 transition hover:bg-white/5"
				>
					Cancel
				</Link>

				<button
					type="submit"
					disabled={saving}
					className="inline-flex items-center justify-center gap-2 rounded-xl bg-[#A8CBB4] px-5 py-3 text-sm font-semibold text-[#193526] transition hover:bg-[#bddbc6] disabled:cursor-not-allowed disabled:opacity-50"
				>
					<Check size={17} />
					{saving ? "Saving..." : "Save Changes"}
				</button>

				</div>
			</form>
			</FormProvider>
		</div>
		</div>
	);
}
