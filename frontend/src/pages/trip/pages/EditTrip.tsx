
import { useEffect, useState, useRef } from "react";

import {
	FormProvider,
	useForm,
} from "react-hook-form";

import {
	Link,
	useNavigate,
	useParams,
	useOutletContext,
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

import EditTripInformationForm from "./EditTripInformationForm";
import { toast } from "sonner";
import { getImageUrl } from "@/utils/getAvatarUrl";

export default function EditTripPage() {
	const { id } = useParams<{ id: string }>();

	const { accessToken, user, isInitializing, apiFetch, apiUpload } = useAuth();

	const navigate = useNavigate();

	const [trip, setTrip] = useState<TripDetails | null>(null);
	const [loading, setLoading] = useState(true);
	const [saving, setSaving] = useState(false);
	const [error, setError] = useState("");

	const [coverFile, setCoverFile] = useState<File | null>(null);
	const [coverPreview, setCoverPreview] = useState<string | null>(null);
	const [coverUploadProgress, setCoverUploadProgress] = useState<number | null>(null);


	const coverPreviewUrlRef = useRef<string | null>(null);
	const isSavingRef = useRef(false);
	const authenticationError =!isInitializing && (!accessToken || !id) ? "Please log in to edit this trip." : "";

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


	useEffect(() => {
		if (isInitializing)
			return;

		if (!accessToken || !id)
			return;

		const controller = new AbortController();

		const loadTrip = async () => {
			try {
					setLoading(true);
					setError("");

					const response = await apiFetch(`/trips/${id}`,
					{
						signal: controller.signal,
					});

					if (!response.ok)
					{
						throw new Error("Unable to load this trip.");
					}

					const data: TripDetails = await response.json();


					if (data.creator.id !== user?.id)
					{
						throw new Error("You are not allowed to edit this trip.");
					}

					setTrip(data);

					reset({
						title: data.title,
						description: data.description ?? "",
						mainDestinationId: data.mainDestination.id ?? "",
						startDate: data.startDate.slice(0, 10),
						endDate: data.endDate.slice(0, 10),
						maxParticipants: data.maxParticipants,
						difficulty: data.difficulty,
						itineraryDays: [],
						coverImage: null,
					});
				} catch (err)
				{
					if (err instanceof Error && err.name !== "AbortError") {
					setError(err.message);
				}
			} finally {
				if (!controller.signal.aborted)
				{
					setLoading(false);
				}
			}
			};

		loadTrip();

		return () => controller.abort();
	}, [id, accessToken, user?.id, isInitializing, reset, apiFetch]);

	useEffect(() => {
		return () => {
		if (coverPreviewUrlRef.current) {
			URL.revokeObjectURL(coverPreviewUrlRef.current);
		}
		};
	}, []);

	const handleCoverChange = (event: React.ChangeEvent<HTMLInputElement>) => {
		const file = event.target.files?.[0];

		if (!file)
			return;

		const allowedTypes = [
		"image/jpeg",
		"image/png",
		"image/webp",
		];

		if (!allowedTypes.includes(file.type))
		{
			const message = "Please choose a JPG, PNG, or WebP image.";

			setError(message);
			toast.error(message);
			event.target.value = "";
			return;
		}

		if (file.size > 5 * 1024 * 1024)
		{
			const message = "The cover image must be smaller than 5 MB.";
			setError(message);
			toast.error(message);

			event.target.value = "";
			return;
		}

		if (coverPreviewUrlRef.current)
		{
			URL.revokeObjectURL(coverPreviewUrlRef.current);
		}

		const previewUrl = URL.createObjectURL(file);
		coverPreviewUrlRef.current = previewUrl;

		setCoverFile(file);
		setCoverPreview(previewUrl);
		setError("");
		event.target.value = "";
	};

	const handleCancelCoverReplacement = () => {
		if (coverPreviewUrlRef.current)
		{
			URL.revokeObjectURL(coverPreviewUrlRef.current);
			coverPreviewUrlRef.current = null;
		}
		setCoverFile(null);
		setCoverPreview(null);
	};


	const handleSave = async (values: CreateTripFormData) => {
		if (!id || !accessToken || isSavingRef.current)
			return;
		isSavingRef.current = true;
		try {
				setSaving(true);
				setError("");
				setCoverUploadProgress(null);

				const response = await apiFetch(`/trips/${id}`,
				{
					method: "PATCH",
					headers: {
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

				if (!response.ok)
				{
					throw new Error(data?.message || "Unable to update the trip.");
				}

					if (coverFile)
					{
						const formData = new FormData();

						formData.append("file", coverFile);

						setCoverUploadProgress(0);
						await apiUpload(`/trips/${id}/cover`,
							formData,
							{
								onProgress : setCoverUploadProgress,
							},
						);

						setCoverUploadProgress(100);
					}

				await refreshTrip();
				toast.success("Trip updated successfully!");
				navigate(`/trips/${id}`);
			} catch (err) {
				setCoverUploadProgress(null);
				const errorMessage = err instanceof Error ? err.message : "Something went wrong while updating the trip.";

				setError(errorMessage);
				toast.error(errorMessage);
		} finally {
			isSavingRef.current = false;
			setSaving(false);
		}
	};

	if (authenticationError) {
		return (
			<div className="min-h-screen bg-[#0c0f0e] flex flex-col items-center justify-center px-4">
				<p className="text-red-400">{authenticationError}</p>

				<Link
				to="/trips"
				className="mt-5 text-[#A8CBB4] hover:underline"
				>
				Back to trips
				</Link>
			</div>
		);
	}

	if (isInitializing || loading)
	{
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

	if (!trip)
		return null;

	const existingCover = getImageUrl(trip.coverImageUrl);

	return (
			<div className="fixed inset-0 z-50 flex items-start justify-center overflow-x-hidden overflow-y-auto bg-black/75 p-0 backdrop-blur-sm sm:items-center sm:p-4">
				<div className="relative my-0 min-h-dvh w-full min-w-0 overflow-x-hidden border border-white/10 bg-[#151A17] p-3 text-white shadow-2xl sm:my-6 sm:min-h-0 sm:max-h-[90dvh] sm:max-w-2xl sm:overflow-y-auto sm:rounded-2xl sm:p-6 lg:p-8">
				{/* Header */}
				<div className="flex items-start justify-between gap-3">
					<div>
						<div className="flex flex-wrap items-center gap-3">
						<h1 className="text-xl font-semibold sm:text-2xl">
							Edit Trip
						</h1>

						<span className="rounded-full border border-[#D9A477] bg-[#D9A477]/10 px-2 py-1 text-sm text-[#D9A477]">
							Subol
						</span>
						</div>

						<p className="mt-2 max-w-md text-xs leading-5 text-white/45 sm:text-sm">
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
						className="min-w-0 space-y-6"
					>

						{/* Trip information */}
						<section className="min-w-0">
							<h2 className="mb-4 text-lg font-semibold">
								Trip Information
							</h2>

							<EditTripInformationForm currentDestination={trip.mainDestination} />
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
										className="h-40 w-full object-cover sm:h-52"
									/>

								<div className="flex flex-col gap-3 p-3 sm:flex-row sm:items-center sm:justify-between sm:p-4">
										<label
										htmlFor="edit-trip-cover"
											className="w-full cursor-pointer text-sm text-[#A8CBB4] hover:underline sm:w-fit"
										>
										Change Photo
										</label>

										{coverFile && (
										<button
											type="button"
											onClick={handleCancelCoverReplacement}
											disabled={saving}
											className="flex w-full items-center gap-2 text-sm text-[#D9A477] hover:underline sm:w-fit"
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
								className="flex cursor-pointer flex-col items-center rounded-xl border border-dashed border-white/20 bg-[#0D1210] px-4 py-7 text-center transition hover:border-[#A8CBB4] sm:px-5 sm:py-9"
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
								disabled={saving}
								className="hidden"
							/>
						</section>
						{/* Cover upload progress */}
						{coverUploadProgress !== null && (
							<div
								className="space-y-2 rounded-xl border border-[#accfb6]/20 bg-[#accfb6]/5 p-4"
								role="status"
								aria-live="polite"
							>
								<div className="flex items-center justify-between gap-3">
								<p className="text-sm font-medium text-[#e1e3e1]">
									{coverUploadProgress === 100
									? "Cover uploaded. Finishing trip update..."
									: "Uploading trip cover..."}
								</p>

								<span className="text-sm font-semibold tabular-nums text-[#accfb6]">
									{coverUploadProgress}%
								</span>
								</div>

								<div
								className="h-2 w-full overflow-hidden rounded-full bg-[#282b29]"
								role="progressbar"
								aria-label="Trip cover upload progress"
								aria-valuemin={0}
								aria-valuemax={100}
								aria-valuenow={coverUploadProgress}
								>
								<div
									className="h-full rounded-full bg-[#accfb6] transition-all duration-200"
									style={{ width: `${coverUploadProgress}%` }}
								/>
								</div>

								<p className="text-xs text-[#8c928c]">
								Please wait while your cover image is uploaded.
								</p>
							</div>
						)}

						{/* Error */}
						{error && (
						<p 
							role="alert"
							className="rounded-xl border border-red-500/20 bg-red-500/10 p-3 text-sm text-red-400">
							{error}
						</p>
						)}

						{/* Actions */}
						<div className="flex flex-col-reverse gap-3 border-t border-white/10 pt-5 sm:flex-row sm:justify-end">

						<Link
							to={`/trips/${id}`}
							className="w-full rounded-xl border border-white/15 px-5 py-3 text-center text-sm text-white/80 transition hover:bg-white/5 sm:w-auto"
						>
							Cancel
						</Link>

						<button
							type="submit"
							disabled={saving}
							className="inline-flex w-full items-center justify-center gap-2 rounded-xl bg-[#A8CBB4] px-5 py-3 text-sm font-semibold text-[#193526] transition hover:bg-[#bddbc6] disabled:cursor-not-allowed disabled:opacity-50 sm:w-auto"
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
