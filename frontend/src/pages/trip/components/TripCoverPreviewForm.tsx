
import { useEffect, useState, type ChangeEvent } from "react";
import { useFormContext } from "react-hook-form";

import {
  ImagePlus,
  Trash2,
  MapPin,
  CalendarDays,
  Clock,
  Mountain,
  Image as ImageIcon,
  Compass,
  Activity,
} from "lucide-react";

import type { CreateTripFormData } from "../types/trip";
import { useDestinations } from "../context/DestinationContext";


const formatDate = (date: string) => {
  if (!date) return "Date not selected";

  return new Date(`${date}T00:00:00`).toLocaleDateString("en-US", {
    weekday: "long",
    day: "numeric",
    month: "long",
    year: "numeric",
  });
};

export default function TripCoverPreviewForm() {
  const {
    watch,
    setValue,
    formState: { errors },
  } = useFormContext<CreateTripFormData>();

  // Get the selected cover and itinerary from React Hook Form.
  const coverImage = watch("coverImage");
  const itineraryDays = watch("itineraryDays") ?? [];

  // Get destinations from the shared context.
  const {
    destinations,
    loadingDestinations,
    destinationError,
  } = useDestinations();

  const [preview, setPreview] = useState<string | null>(null);

  // Generate a temporary URL for the selected cover image.
  useEffect(() => {
    if (!coverImage) {
      setPreview(null);
      return;
    }

    const imageUrl = URL.createObjectURL(coverImage);

    setPreview(imageUrl);

    // Clean up the temporary URL when the image changes or component unmounts.
    return () => URL.revokeObjectURL(imageUrl);
  }, [coverImage]);

  // Handle image selection.
  const handleImageChange = (event: ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0] ?? null;

    if (!file) return;

    setValue("coverImage", file, {
      shouldDirty: true,
      shouldValidate: true,
    });

    // Clear the input so the same file can be selected again.
    event.target.value = "";
  };

  // Remove the selected cover.
  const removeImage = () => {
    setValue("coverImage", null, {
      shouldDirty: true,
      shouldValidate: true,
    });
  };

  // Find the destination associated with a day.
  const getDestination = (destinationId: string) => {
    return destinations.find(
      (destination) => destination.id === destinationId
    );
  };

  // Calculate itinerary statistics.
  const totalActivities = itineraryDays.reduce(
    (total, day) => total + (day.activities?.length ?? 0),
    0
  );

  return (
    <div className="space-y-10">
      {/* INTRODUCTION */}
      <div className="space-y-2">
        <div className="flex items-center gap-2 text-[#D9A477]">
          <Compass size={17} />

          <span className="text-xs font-semibold uppercase tracking-[0.2em]">
            Final step
          </span>
        </div>

        <h2 className="font-serif text-2xl text-[#e1e3e1] sm:text-3xl">
          Your adventure is taking shape
        </h2>

        <p className="max-w-2xl text-sm leading-6 text-[#8c928c]">
          Choose a cover that captures the spirit of your trip,
          then review your itinerary before publishing it.
        </p>
      </div>

      {/* COVER IMAGE SECTION */}
      <section className="space-y-4">
        <div className="flex items-center gap-3">
          <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-[#D9A477]/10 text-[#D9A477]">
            <ImageIcon size={19} />
          </div>

          <div>
            <h3 className="font-serif text-xl text-[#e1e3e1]">
              Trip cover
            </h3>

            <p className="text-xs text-[#8c928c]">
              Give your adventure a visual identity.
            </p>
          </div>
        </div>

        {!preview ? (
          <label
            htmlFor="trip-cover"
            className="group flex cursor-pointer flex-col items-center justify-center rounded-2xl border border-dashed border-[#8c928c]/50 bg-[#191c1b] px-5 py-9 text-center transition hover:border-[#D9A477] hover:bg-[#D9A477]/5"
          >
            <div className="mb-4 flex h-14 w-14 items-center justify-center rounded-2xl bg-[#D9A477]/10 text-[#D9A477] transition group-hover:scale-105">
              <ImagePlus size={25} />
            </div>

            <span className="text-sm font-semibold text-[#e1e3e1]">
              Upload your cover image
            </span>

            <span className="mt-2 text-xs text-[#8c928c]">
              Choose a JPG, PNG or WebP image
            </span>

            <span className="mt-1 text-xs text-[#8c928c]">
              Maximum file size: 5 MB
            </span>

            <input
              id="trip-cover"
              type="file"
              accept="image/jpeg,image/png,image/webp"
              onChange={handleImageChange}
              className="hidden"
            />
          </label>
        ) : (
          <div className="overflow-hidden rounded-2xl border border-[#424843] bg-[#191c1b]">
            <div className="relative">
              <img
                src={preview}
                alt="Selected trip cover"
                className="h-56 w-full object-cover sm:h-72"
              />

              <div className="absolute inset-0 bg-linear-to-t from-[#0c0f0e]/80 via-transparent to-transparent" />

              <div className="absolute bottom-4 left-4">
                <p className="text-xs font-semibold uppercase tracking-widest text-[#D9A477]">
                  Your trip cover
                </p>

                <p className="mt-1 text-sm text-white">
                  {coverImage?.name}
                </p>
              </div>
            </div>

            <div className="flex items-center justify-between gap-3 p-4">
              <label
                htmlFor="trip-cover"
                className="cursor-pointer text-sm font-medium text-[#accfb6] transition hover:text-[#e1e3e1]"
              >
                Change image
              </label>

              <input
                id="trip-cover"
                type="file"
                accept="image/jpeg,image/png,image/webp"
                onChange={handleImageChange}
                className="hidden"
              />

              <button
                type="button"
                onClick={removeImage}
                className="flex items-center gap-2 text-sm text-red-400 transition hover:text-red-300"
              >
                <Trash2 size={15} />
                Remove
              </button>
            </div>
          </div>
        )}

        {errors.coverImage?.message && (
          <p className="text-sm text-red-400">
            {errors.coverImage.message}
          </p>
        )}
      </section>

      {/* ITINERARY OVERVIEW */}
      <section className="space-y-5">
        <div className="flex flex-wrap items-end justify-between gap-3">
          <div>
            <div className="flex items-center gap-2 text-[#D9A477]">
              <Mountain size={17} />

              <span className="text-xs font-semibold uppercase tracking-[0.2em]">
                The journey
              </span>
            </div>

            <h3 className="mt-2 font-serif text-2xl text-[#e1e3e1]">
              Your itinerary
            </h3>

            <p className="mt-1 text-sm text-[#8c928c]">
              A day-by-day look at your adventure.
            </p>
          </div>
        </div>

        {/* Statistics */}
        <div className="grid grid-cols-2 gap-3">
          <div className="rounded-2xl border border-[#424843] bg-[#191c1b] p-4">
            <div className="flex items-center gap-2 text-[#8c928c]">
              <CalendarDays size={16} />
              <span className="text-xs">Planned days</span>
            </div>

            <p className="mt-2 font-serif text-3xl text-[#e1e3e1]">
              {itineraryDays.length}
            </p>
          </div>

          <div className="rounded-2xl border border-[#424843] bg-[#191c1b] p-4">
            <div className="flex items-center gap-2 text-[#8c928c]">
              <Activity size={16} />
              <span className="text-xs">Total activities</span>
            </div>

            <p className="mt-2 font-serif text-3xl text-[#e1e3e1]">
              {totalActivities}
            </p>
          </div>
        </div>

        {/* Destination loading/error */}
        {loadingDestinations && (
          <p className="text-xs text-[#8c928c]">
            Loading destination information...
          </p>
        )}

        {destinationError && (
          <p className="text-xs text-red-400">
            {destinationError} Destination and activity names may be unavailable.
          </p>
        )}

        {/* Empty state */}
        {itineraryDays.length === 0 ? (
          <div className="rounded-2xl border border-dashed border-[#424843] bg-[#191c1b] px-5 py-10 text-center">
            <CalendarDays
              size={28}
              className="mx-auto mb-3 text-[#8c928c]"
            />

            <p className="text-sm font-medium text-[#e1e3e1]">
              Your itinerary is empty
            </p>

            <p className="mt-1 text-xs text-[#8c928c]">
              Go back to the previous step to add your first day.
            </p>
          </div>
        ) : (
          <div className="space-y-5">
            {itineraryDays.map((day, dayIndex) => {
              const destination = getDestination(day.destinationId);

              return (
                <article
                  key={`${day.date}-${dayIndex}`}
                  className="overflow-hidden rounded-2xl border border-[#424843] bg-[#191c1b]"
                >
                  {/* DAY HEADER */}
                  <div className="border-b border-[#424843]/70 bg-[#1d201f] p-5">
                    <div className="flex flex-wrap items-center justify-between gap-3">
                      <div className="flex items-center gap-3">
                        <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-[#D9A477]/10 font-serif text-lg text-[#D9A477]">
                          {String(dayIndex + 1).padStart(2, "0")}
                        </div>

                        <div>
                          <p className="text-xs font-semibold uppercase tracking-widest text-[#D9A477]">
                            Day {dayIndex + 1}
                          </p>

                          <h4 className="mt-1 font-serif text-lg text-[#e1e3e1]">
                            {formatDate(day.date)}
                          </h4>
                        </div>
                      </div>

                      <div className="flex items-center gap-2 rounded-full border border-[#424843] bg-[#111413] px-3 py-2 text-xs text-[#c2c8c1]">
                        <MapPin
                          size={14}
                          className="text-[#D9A477]"
                        />

                        {destination
                          ? `${destination.name} · ${destination.region}`
                          : loadingDestinations
                            ? "Loading destination..."
                            : "Destination not found"}
                      </div>
                    </div>
                  </div>

                  {/* ACTIVITIES */}
                  <div className="p-5">
                    {day.activities?.length ? (
                      <div className="relative space-y-4">
                        {day.activities.map((activity, activityIndex) => {
                          const activityType = destination?.activities?.find(
                            (item) => item.id === activity.activityId
                          );

                          return (
                            <div
                              key={activityIndex}
                              className="relative flex gap-4"
                            >
                              {/* Timeline */}
                              <div className="flex flex-col items-center">
                                <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full border border-[#D9A477]/40 bg-[#D9A477]/10 text-[#D9A477]">
                                  <Activity size={14} />
                                </div>

                                {activityIndex !==
                                  day.activities.length - 1 && (
                                  <div className="mt-2 min-h-8 w-px flex-1 bg-[#424843]" />
                                )}
                              </div>

                              {/* Activity details */}
                              <div className="min-w-0 flex-1 rounded-xl border border-[#424843]/70 bg-[#111413] p-4">
                                <div className="flex flex-wrap items-start justify-between gap-3">
                                  <div>
                                    <p className="text-[10px] font-semibold uppercase tracking-[0.15em] text-[#D9A477]">
                                      {activityType?.name ??
                                        (loadingDestinations
                                          ? "Loading activity..."
                                          : "Activity type not found")}
                                    </p>

                                    <h5 className="mt-1 font-medium text-[#e1e3e1]">
                                      {activity.title ||
                                        `Activity ${activityIndex + 1}`}
                                    </h5>
                                  </div>

                                  <div className="flex shrink-0 items-center gap-1.5 rounded-lg bg-[#282b29] px-2.5 py-1.5 text-xs text-[#c2c8c1]">
                                    <Clock
                                      size={13}
                                      className="text-[#D9A477]"
                                    />

                                    {activity.startTime || "--:--"}

                                    <span className="text-[#8c928c]">
                                      –
                                    </span>

                                    {activity.endTime || "--:--"}
                                  </div>
                                </div>

                                {activity.description && (
                                  <p className="mt-3 text-sm leading-6 text-[#8c928c]">
                                    {activity.description}
                                  </p>
                                )}
                              </div>
                            </div>
                          );
                        })}
                      </div>
                    ) : (
                      <p className="text-sm text-[#8c928c]">
                        No activities planned for this day.
                      </p>
                    )}
                  </div>
                </article>
              );
            })}
          </div>
        )}
      </section>

      {/* FINAL NOTE */}
      <div className="flex items-start gap-3 rounded-xl border border-[#accfb6]/20 bg-[#accfb6]/5 p-4">
        <Compass
          size={18}
          className="mt-0.5 shrink-0 text-[#accfb6]"
        />

        <p className="text-xs leading-5 text-[#c2c8c1]">
          Take a moment to review your dates, destinations and activities.
          You can always go back and make changes before creating your trip.
        </p>
      </div>
    </div>
  );
}
