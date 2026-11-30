import { useEffect, useState } from "react";
import {
  FormProvider,
  useForm,
} from "react-hook-form";
import {
  Link,
  useNavigate,
  useParams,
} from "react-router-dom";
import { ArrowLeft, Compass, ImagePlus, Trash2 } from "lucide-react";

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

  // The currently selected replacement image.
  const [coverFile, setCoverFile] = useState<File | null>(null);
  const [coverPreview, setCoverPreview] = useState<string | null>(null);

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
    if (isInitializing)
		return;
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

        // Populate the form with the existing trip information.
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

    const allowedTypes = ["image/jpeg", "image/png", "image/webp"];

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

  if (isInitializing || loading) {
    return (
      <div className="min-h-screen bg-[#0c0f0e] flex items-center justify-center">
        <div className="text-center">
          <Compass className="mx-auto mb-3 animate-pulse text-[#accfb6]" size={32} />
          <p className="text-sm text-[#8c928c]">Loading trip information...</p>
        </div>
      </div>
    );
  }

  if (error && !trip) {
    return (
      <div className="min-h-screen bg-[#0c0f0e] flex flex-col items-center justify-center px-4">
        <p className="text-red-400">{error}</p>
        <Link to="/trips" className="mt-5 text-[#accfb6] hover:underline">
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
    <div className="min-h-screen bg-[#0c0f0e] px-4 py-8 text-[#e1e3e1]">
      <div className="mx-auto max-w-3xl">

        <Link
          to={`/trips/${id}`}
          className="mb-6 inline-flex items-center gap-2 text-sm text-[#8c928c] hover:text-[#accfb6]"
        >
          <ArrowLeft size={16} />
          Back to trip
        </Link>

        <div className="mb-8">
          <p className="text-xs uppercase tracking-[0.2em] text-[#D9A477]">
            Trip settings
          </p>
          <h1 className="mt-2 font-serif text-3xl sm:text-4xl">
            Edit your adventure
          </h1>
          <p className="mt-3 text-sm text-[#8c928c]">
            Update the main information about {trip.title}.
          </p>
        </div>

        <FormProvider {...methods}>
          <form onSubmit={handleSubmit(handleSave)} className="space-y-8">

            {/* General trip information */}
            <section className="rounded-2xl border border-[#282b29] bg-[#191c1b] p-5 sm:p-7">
              <h2 className="mb-6 font-serif text-xl">
                Trip information
              </h2>

              <TripInformationForm />
            </section>

            {/* Cover image */}
            <section className="rounded-2xl border border-[#282b29] bg-[#191c1b] p-5 sm:p-7">
              <div className="mb-5 flex items-center gap-3">
                <ImagePlus className="text-[#D9A477]" size={20} />
                <div>
                  <h2 className="font-serif text-xl">Trip cover</h2>
                  <p className="text-xs text-[#8c928c]">
                    Select a new image to replace the current cover.
                  </p>
                </div>
              </div>

              {coverPreview || existingCover ? (
                <div className="overflow-hidden rounded-xl border border-[#424843]">
                  <img
                    src={coverPreview || existingCover || ""}
                    alt="Trip cover"
                    className="h-56 w-full object-cover"
                  />

                  <div className="flex items-center justify-between gap-3 p-4">
                    <label
                      htmlFor="edit-trip-cover"
                      className="cursor-pointer text-sm text-[#accfb6] hover:text-white"
                    >
                      Choose another image
                    </label>

                    {coverFile && (
                      <button
                        type="button"
                        onClick={() => setCoverFile(null)}
                        className="flex items-center gap-2 text-sm text-red-400 hover:text-red-300"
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
                  className="flex cursor-pointer flex-col items-center rounded-xl border border-dashed border-[#69766b] bg-[#111413] px-5 py-9 text-center hover:border-[#D9A477]"
                >
                  <ImagePlus size={28} className="mb-3 text-[#D9A477]" />
                  <span className="text-sm font-medium">
                    Upload a cover image
                  </span>
                  <span className="mt-2 text-xs text-[#8c928c]">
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

            {error && (
              <p className="rounded-xl border border-red-500/20 bg-red-500/10 p-4 text-sm text-red-400">
                {error}
              </p>
            )}

            <div className="flex flex-col-reverse gap-3 sm:flex-row sm:justify-end">
              <Link
                to={`/trips/${id}`}
                className="rounded-xl border border-[#424843] px-6 py-3 text-center text-sm text-[#c2c8c1] hover:bg-[#191c1b]"
              >
                Cancel
              </Link>

              <button
                type="submit"
                disabled={saving}
                className="rounded-xl bg-[#accfb6] px-6 py-3 text-sm font-semibold text-[#111413] transition hover:bg-[#c1dfc9] disabled:cursor-not-allowed disabled:opacity-50"
              >
                {saving ? "Saving changes..." : "Save changes"}
              </button>
            </div>
          </form>
        </FormProvider>
      </div>
    </div>
  );
}
