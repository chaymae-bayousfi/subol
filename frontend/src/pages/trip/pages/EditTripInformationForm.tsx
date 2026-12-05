
import { useEffect, useState } from "react";

import { useFormContext } from "react-hook-form";

import type { CreateTripFormData } from "../types/trip";

import { useAuth } from "@/context/useAuth";

interface Activity {
  id: string;
  name: string;
  description?: string | null;
  imageUrl?: string | null;
  difficulty?: string | null;
}

interface Destination {
  id: string;
  name: string;
  region: string;
  description?: string | null;
  mainImageUrl?: string | null;
  difficulty?: string | null;
  activities: Activity[];
}

const API_URL = "http://localhost:3000";

const labelClass =
  "mb-3 block text-xs font-semibold uppercase tracking-[0.12em] text-[#c2c8c1]";

const inputClass =
  "w-full rounded-xl border border-[#424843]/80 bg-[#191c1b] px-4 py-3.5 text-sm text-[#e1e3e1] outline-none transition-all duration-200 placeholder:text-[#737a73] hover:border-[#69766b] focus:border-[#accfb6] focus:ring-2 focus:ring-[#accfb6]/10";

export default function EditTripInformationForm() {
  const {
    register,
    watch,
    formState: { errors },
  } = useFormContext<CreateTripFormData>();

  const { accessToken, isInitializing } = useAuth();

  const [destinations, setDestinations] = useState<Destination[]>([]);
  const [loadingDestinations, setLoadingDestinations] = useState(true);
  const [destinationError, setDestinationError] = useState("");

  // Authentication error derived from authentication state
  const authenticationError =
    !isInitializing && !accessToken
      ? "Please log in to load destinations."
      : "";

  const startDate = watch("startDate");

  // Fetch available destinations
  useEffect(() => {
    if (isInitializing || !accessToken) return;

    let cancelled = false;

    const fetchDestinations = async () => {
      try {
        setLoadingDestinations(true);
        setDestinationError("");

        const response = await fetch(`${API_URL}/destinations`, {
          method: "GET",
          headers: {
            Authorization: `Bearer ${accessToken}`,
          },
        });

        if (!response.ok) {
          throw new Error(`Request failed: ${response.status}`);
        }

        const data = await response.json();

        // Support both API response formats:
        // 1. [destination1, destination2]
        // 2. { data: [destination1, destination2] }
        const destinationList = Array.isArray(data)
          ? data
          : data.data;

        if (!Array.isArray(destinationList)) {
          throw new Error("Unexpected destination response.");
        }

        if (!cancelled) {
          setDestinations(destinationList);
        }
      } catch (error) {
        console.error("Failed to fetch destinations:", error);

        if (!cancelled) {
          setDestinationError(
            error instanceof Error
              ? error.message
              : "Something went wrong."
          );
        }
      } finally {
        if (!cancelled) {
          setLoadingDestinations(false);
        }
      }
    };

    fetchDestinations();

    return () => {
      cancelled = true;
    };
  }, [accessToken, isInitializing]);

  // Derive the loading state
  const isLoadingDestinations =
    isInitializing || (!!accessToken && loadingDestinations);

  // End date must be at least one day after start date
  const minDate = startDate
    ? new Date(
        new Date(startDate).getTime() + 86400000
      )
        .toISOString()
        .split("T")[0]
    : undefined;

  return (
    <div className="space-y-8">

      {/* Trip title */}
      <div>
        <label htmlFor="title" className={labelClass}>
          Trip title
        </label>

        <input
          id="title"
          type="text"
          placeholder="e.g Akchour Mountain Escape"
          className={inputClass}
          {...register("title")}
        />

        {errors.title && (
          <p className="mt-2 text-sm text-red-400">
            {errors.title.message}
          </p>
        )}
      </div>

      {/* Description */}
      <div>
        <label htmlFor="description" className={labelClass}>
          Description
        </label>

        <textarea
          id="description"
          rows={4}
          placeholder="Describe your adventure..."
          className={`${inputClass} min-h-32 resize-none leading-6`}
          {...register("description")}
        />

        {errors.description && (
          <p className="mt-2 text-sm text-red-400">
            {errors.description.message}
          </p>
        )}
      </div>

      {/* Main Destination */}
      <div>
        <label htmlFor="mainDestinationId" className={labelClass}>
          Main Destination
        </label>

        <select
          id="mainDestinationId"
          disabled={
            isLoadingDestinations ||
            !!authenticationError ||
            !!destinationError ||
            destinations.length === 0
          }
          className="w-full rounded-xl border border-[#424843]/80 bg-[#191c1b] px-4 py-3.5 text-sm text-[#e1e3e1] outline-none transition-all hover:border-[#69766b] focus:border-[#accfb6] focus:ring-2 focus:ring-[#accfb6]/10 disabled:opacity-50"
          {...register("mainDestinationId")}
        >
          <option value="">
            {isLoadingDestinations
              ? "Loading destinations..."
              : authenticationError
                ? "Login required"
                : "Choose a destination"}
          </option>

          {destinations.map((destination) => (
            <option key={destination.id} value={destination.id}>
              {destination.name} — {destination.region}
            </option>
          ))}
        </select>

        {errors.mainDestinationId && (
          <p className="mt-2 text-sm text-red-400">
            {errors.mainDestinationId.message}
          </p>
        )}

        {(authenticationError || destinationError) && (
          <p className="mt-2 text-sm text-red-400">
            {authenticationError || destinationError}
          </p>
        )}

        {!isLoadingDestinations &&
          !authenticationError &&
          !destinationError &&
          destinations.length === 0 && (
            <p className="mt-2 text-sm text-[#8c928c]">
              No destinations are currently available.
            </p>
          )}
      </div>

      {/* Dates */}
      <div className="grid grid-cols-1 gap-5 sm:grid-cols-2">
        <div>
          <label htmlFor="startDate" className={labelClass}>
            Start Date
          </label>

          <input
            id="startDate"
            type="date"
            className={inputClass}
            {...register("startDate")}
          />

          {errors.startDate && (
            <p className="mt-2 text-sm text-red-400">
              {errors.startDate.message}
            </p>
          )}
        </div>

        <div>
          <label htmlFor="endDate" className={labelClass}>
            End Date
          </label>

          <input
            id="endDate"
            type="date"
            min={minDate}
            className={inputClass}
            {...register("endDate")}
          />

          {errors.endDate && (
            <p className="mt-2 text-sm text-red-400">
              {errors.endDate.message}
            </p>
          )}
        </div>
      </div>

      {/* Maximum participants and difficulty */}
      <div className="grid grid-cols-1 gap-5 sm:grid-cols-2">
        <div>
          <label htmlFor="maxParticipants" className={labelClass}>
            Maximum participants
          </label>

          <input
            id="maxParticipants"
            type="number"
            min={1}
            max={100}
            className={inputClass}
            {...register("maxParticipants", {
              valueAsNumber: true,
            })}
          />

          {errors.maxParticipants && (
            <p className="mt-2 text-sm text-red-400">
              {errors.maxParticipants.message}
            </p>
          )}
        </div>

        <div>
          <label htmlFor="difficulty" className={labelClass}>
            Difficulty
          </label>

          <select
            id="difficulty"
            className="w-full rounded-xl border border-[#424843]/80 bg-[#191c1b] px-4 py-3.5 text-sm text-[#e1e3e1] outline-none transition-all hover:border-[#69766b] focus:border-[#accfb6]"
            {...register("difficulty")}
          >
            <option value="BEGINNER">Beginner</option>
            <option value="INTERMEDIATE">Intermediate</option>
            <option value="EXPERT">Expert</option>
          </select>

          {errors.difficulty && (
            <p className="mt-2 text-sm text-red-400">
              {errors.difficulty.message}
            </p>
          )}
        </div>
      </div>

    </div>
  );
}
