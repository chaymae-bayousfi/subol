
import type { FormEvent } from "react";
import { X, Compass } from "lucide-react";

import TripInformationForm from "./TripInformationForm";
import ItineraryForm from "./ItineraryForm";
import TripCoverPreviewForm from "./TripCoverPreviewForm";

interface CreateTripFormProps {
  onSubmit: (event: FormEvent<HTMLFormElement>) => void;
  onCancel: () => void;
  isSubmitting: boolean;
  submissionError: string | null;
  coverUploadProgress: number | null;
}

export default function CreateTripForm({
  onSubmit,
  onCancel,
  isSubmitting,
  submissionError,
  coverUploadProgress,
}: CreateTripFormProps) {
  return (
    <div className="fixed inset-0 z-50 overflow-y-auto bg-black/75 backdrop-blur-sm">
      <div className="flex min-h-dvh items-start justify-center sm:items-center sm:p-4">
        <div
          role="dialog"
          aria-modal="true"
          aria-labelledby="create-trip-title"
          className="
            relative my-0 min-h-100dvh w-full max-w-3xl
            border border-white/10 bg-[#151A17]
            p-4 text-white shadow-2xl
            sm:my-4 sm:min-h-0 sm:max-h-[90dvh]
            sm:overflow-y-auto sm:rounded-2xl sm:p-6
            lg:p-8
          "
        >
          {/* Header */}
          <div className="mb-8 flex items-start justify-between gap-4">
            <div>
              <div className="mb-3 flex items-center gap-2 text-[#accfb6]">
                <Compass size={20} aria-hidden="true" />
                <span className="text-xs font-semibold uppercase tracking-[0.2em]">
                  Plan your adventure
                </span>
              </div>

              <h1
                id="create-trip-title"
                className="font-serif text-2xl font-semibold text-[#e1e3e1] sm:text-3xl"
              >
                Create a New Trip
              </h1>

              <p className="mt-2 text-sm leading-relaxed text-[#8c928c]">
                Organize your journey, plan your itinerary, and share your
                adventure with others.
              </p>
            </div>

            <button
              type="button"
              onClick={onCancel}
              disabled={isSubmitting}
              aria-label="Close create trip form"
              className="
                flex h-10 w-10 shrink-0 items-center justify-center
                rounded-xl border border-white/10
                text-[#c2c8c1] transition
                hover:bg-white/10 hover:text-white
                focus-visible:outline-none
                focus-visible:ring-2 focus-visible:ring-[#accfb6]
                disabled:cursor-not-allowed disabled:opacity-50
              "
            >
              <X size={20} aria-hidden="true" />
            </button>
          </div>

          {/* Form */}
          <form onSubmit={onSubmit} className="space-y-7">
            {/* Trip information */}
            <section aria-label="Trip information">
              <TripInformationForm />
            </section>

            <div className="border-t border-white/10" />

            {/* Itinerary */}
            <section aria-label="Trip itinerary">
              <ItineraryForm />
            </section>

            <div className="border-t border-white/10" />

            {/* Cover and preview */}
            <section aria-label="Trip cover and preview">
              <TripCoverPreviewForm />
            </section>
            {coverUploadProgress !== null && (
              <div
                className="space-y-2 rounded-xl border border-[#accfb6]/20 bg-[#accfb6]/5 p-4"
                role="status"
                aria-live="polite"
              >
                <div className="flex items-center justify-between gap-3">
                  <p className="text-sm font-medium text-[#e1e3e1]">
                    {coverUploadProgress === 100
                    ? "Cover uploaded. Finishing trip creation..."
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
            {/* Submission error */}
            {submissionError && (
              <p
                role="alert"
                aria-live="assertive"
                className="
                  rounded-xl border border-red-500/30
                  bg-red-500/10 p-4 text-sm text-red-300
                "
              >
                {submissionError}
              </p>
            )}

            {/* Actions */}
            <div
              className="
                flex flex-col-reverse gap-3
                border-t border-white/10 pt-5
                sm:flex-row sm:justify-end
              "
            >
              <button
                type="button"
                onClick={onCancel}
                disabled={isSubmitting}
                className="
                  rounded-xl border border-white/10
                  px-6 py-3 text-sm font-semibold
                  text-[#c2c8c1] transition
                  hover:bg-white/5 hover:text-white
                  focus-visible:outline-none
                  focus-visible:ring-2 focus-visible:ring-[#accfb6]
                  disabled:cursor-not-allowed disabled:opacity-50
                "
              >
                Cancel
              </button>

              <button
                type="submit"
                disabled={isSubmitting}
                className="
                  rounded-xl bg-[#accfb6] px-6 py-3
                  text-sm font-bold text-[#111413]
                  transition hover:bg-[#c2dfca]
                  focus-visible:outline-none
                  focus-visible:ring-2 focus-visible:ring-[#accfb6]
                  focus-visible:ring-offset-2
                  focus-visible:ring-offset-[#151A17]
                  disabled:cursor-not-allowed disabled:opacity-50
                "
              >
                {isSubmitting ? "Creating Trip..." : "Create Trip"}
              </button>
            </div>
          </form>
        </div>
      </div>
    </div>
  );
}
