
import { useFormContext, useFieldArray } from "react-hook-form";
import type { ChangeEvent } from "react";
import type { CreateTripFormData } from "../types/trip";

import { Trash2, Plus, CalendarDays, MapPin } from "lucide-react";
import { useDestinations } from "../context/DestinationContext";

const MAX_ACTIVITIES = 30;

const labelClass =
  "mb-2 block text-xs font-semibold uppercase tracking-[0.12em] text-[#c2c8c1]";

const inputClass =   "w-full rounded-xl border border-[#424843]/80 bg-[#191c1b] px-4 py-3 text-sm text-[#e1e3e1] outline-none transition focus:border-[#accfb6] focus:ring-2 focus:ring-[#accfb6]/10 disabled:opacity-50";

// --------------------------------------------------
// One itinerary day
// --------------------------------------------------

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
    watch,
    setValue,
    formState: { errors },
  } = useFormContext<CreateTripFormData>();

  // Each day has its own activities array.
  const {
    fields: activityFields,
    append: appendActivity,
    remove: removeActivity,
  } = useFieldArray({
    control,
    name: `itineraryDays.${dayIndex}.activities`,
  });

  // Get the destination selected for this day.
  const selectedDestinationId = watch(
    `itineraryDays.${dayIndex}.destinationId`
  );

  const selectedDestination = destinations.find(
    (destination) => destination.id === selectedDestinationId
  );

  // Add an activity to this specific day.
  const handleAddActivity = () => {
    if (totalActivities >= MAX_ACTIVITIES) return;

    appendActivity({
      title: "",
      description: "",
      activityId: "",
      startTime: "",
      endTime: "",
    });
  };

  // When the destination changes, clear the activity types.
  const handleDestinationChange = (
    event: ChangeEvent<HTMLSelectElement>
  ) => {
    const newDestinationId = event.target.value;

    setValue(
      `itineraryDays.${dayIndex}.destinationId`,
      newDestinationId,
      {
        shouldValidate: true,
        shouldDirty: true,
      }
    );

    activityFields.forEach((_, activityIndex) => {
      setValue(
        `itineraryDays.${dayIndex}.activities.${activityIndex}.activityId`,
        "",
        {
          shouldValidate: true,
          shouldDirty: true,
        }
      );
    });
  };

  const dayErrors = errors.itineraryDays?.[dayIndex];

  return (
    <div className="overflow-hidden rounded-2xl border border-[#424843] bg-[#191c1b]">
      {/* Day header */}
      <div className="flex items-center justify-between border-b border-[#424843]/70 bg-[#1d201f] px-5 py-4">
        <div className="flex items-center gap-3">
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
          className="flex items-center gap-2 text-sm text-red-400 transition hover:text-red-300"
        >
          <Trash2 size={16} />
          Remove day
        </button>
      </div>

      <div className="space-y-6 p-5">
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
        <div>
          <label
            htmlFor={`day-destination-${dayIndex}`}
            className={labelClass}
          >
            Destination
          </label>

          <div className="relative">
            <MapPin
              size={17}
              className="absolute left-4 top-1/2 -translate-y-1/2 text-[#D9A477]"
            />

            <select
              id={`day-destination-${dayIndex}`}
              value={selectedDestinationId ?? ""}
              onChange={handleDestinationChange}
              disabled={loading || destinations.length === 0}
              className={`${inputClass} pl-11`}
            >
              <option value="">Choose a destination</option>

              {destinations.map((destination) => (
                <option
                  key={destination.id}
                  value={destination.id}
                >
                  {destination.name} - {destination.region}
                </option>
              ))}
            </select>
          </div>

          {dayErrors?.destinationId && (
            <p className="mt-2 text-sm text-red-400">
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
                className="space-y-5 rounded-xl border border-[#424843]/70 bg-[#111413] p-4"
              >
                {/* Activity header */}
                <div className="flex items-center justify-between">
                  <h5 className="text-sm font-semibold text-[#D9A477]">
                    Activity {activityIndex + 1}
                  </h5>

                  <button
                    type="button"
                    onClick={() => removeActivity(activityIndex)}
                    className="flex items-center gap-2 text-xs text-red-400 transition hover:text-red-300"
                  >
                    <Trash2 size={14} />
                    Remove
                  </button>
                </div>

                {/* Activity type */}
                <div>
                  <label
                    htmlFor={`activity-type-${dayIndex}-${activityIndex}`}
                    className={labelClass}
                  >
                    Activity type
                  </label>

                  <select
                    id={`activity-type-${dayIndex}-${activityIndex}`}
                    className={inputClass}
                    disabled={
                      !selectedDestination ||
                      selectedDestination.activities.length === 0
                    }
                    {...register(
                      `itineraryDays.${dayIndex}.activities.${activityIndex}.activityId`
                    )}
                  >
                    <option value="">
                      {selectedDestination
                        ? "Choose an activity"
                        : "Choose a destination first"}
                    </option>

                    {selectedDestination?.activities.map((activity) => (
                      <option
                        key={activity.id}
                        value={activity.id}
                      >
                        {activity.name}
                      </option>
                    ))}
                  </select>

                  {activityErrors?.activityId && (
                    <p className="mt-2 text-sm text-red-400">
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
                <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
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

// --------------------------------------------------
// Main itinerary form
// --------------------------------------------------

export default function ItineraryForm() {
  const {
    control,
    watch,
    formState: { errors },
  } = useFormContext<CreateTripFormData>();

  // Get the shared destination data from the context.
  const {
    destinations,
    loadingDestinations,
    destinationError,
  } = useDestinations();

  // Main array: itinerary days.
  const {
    fields: dayFields,
    append: appendDay,
    remove: removeDay,
  } = useFieldArray({
    control,
    name: "itineraryDays",
  });

  // Watch all days to calculate the total number of activities.
  const itineraryDays = watch("itineraryDays") ?? [];

  const totalActivities = itineraryDays.reduce(
    (total, day) => total + (day.activities?.length ?? 0),
    0
  );

  // Add a new day.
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
    <div className="space-y-6">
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
          <div className="rounded-2xl border border-dashed border-[#424843] bg-[#111413]/80 px-6 py-12 text-center">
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

      <div className="flex justify-end">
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
        // className="flex w-full items-center justify-center gap-2 rounded-xl border border-dashed border-[#accfb6]/60 bg-[#accfb]/5 px-4 py-4 text-sm font-semibold text-[rgba(79,51,18,0.83)] transition hover:border-[#accfb6] hover:bg-[#accfb6]/10 disabled:cursor-not-allowed disabled:opacity-40"
      >
        <Plus size={18} />
        Add another day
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
