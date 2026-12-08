
import { useMemo, useState } from "react";
import { useOutletContext } from "react-router-dom";
import {
  CalendarDays,
  Clock,
  Mountain,
  Route,
  ClipboardList,
  Pencil,
  Plus,
  Trash2,
} from "lucide-react";

import type {
  TripOutletContext,
  ItineraryItemDetails,
} from "../types/trip";

import { useAuth } from "@/context/useAuth";
import EditItineraryModal from "./Itinerary/EditItinerary";
import AddItineraryModal from "./Itinerary/AddItineraty";
import ConfirmDeleteModal from "@/components/ui/DeleteConfirm";


const API_URL = "http://localhost:3000";

function getImageUrl(path: string | null) {
  if (!path) return null;
  if (path.startsWith("http")) return path;
  return `${API_URL}${path}`;
}

function formatDay(date: string) {
  return new Date(date).toLocaleDateString("en-US", {
    weekday: "long",
    month: "long",
    day: "numeric",
  });
}

function formatTime(date: string) {
  return new Date(date).toLocaleTimeString("en-US", {
    hour: "2-digit",
    minute: "2-digit",
  });
}

export default function ItineraryTrip() {
  const { trip, refreshTrip } =
    useOutletContext<TripOutletContext>();

  const { user, accessToken } = useAuth();

  const isCreator = user?.id === trip.creator.id;

  const [editingItem, setEditingItem] =
    useState<ItineraryItemDetails | null>(null);

  const [showAddModal, setShowAddModal] = useState(false);
  // const [deletingItemId, setDeletingItemId] = useState<string | null>(null);
  const [successMessage, setSuccessMessage] = useState("");
  const [errorMessage, setErrorMessage] = useState("");
  const [deletingItem, setDeletingItem] =useState<ItineraryItemDetails | null>(null);

    const [isDeleting, setIsDeleting] = useState(false);
    const [deleteError, setDeleteError] = useState<string | null>(null);

  const groupedItems = useMemo(() => {
    const sortedItems = [...(trip.itineraryItems ?? [])].sort(
      (a, b) =>
        new Date(a.startAt).getTime() -
        new Date(b.startAt).getTime(),
    );

    const groups: Record<string, typeof sortedItems> = {};

    sortedItems.forEach((item) => {
      const day = new Date(item.startAt).toDateString();

      if (!groups[day]) {
        groups[day] = [];
      }

      groups[day].push(item);
    });

    return Object.entries(groups);
  }, [trip.itineraryItems]);

  function showSuccess(message: string) {
    setSuccessMessage(message);
    setErrorMessage("");

    window.setTimeout(() => {
      setSuccessMessage("");
    }, 3000);
  }

  function handleUpdated() {
    showSuccess("Itinerary updated successfully!");
  }

  const handleDelete = async () => {
    if (!deletingItem || !accessToken) return;

    setIsDeleting(true);
    setDeleteError(null);

    try {
        const response = await fetch(
            `${API_URL}/trips/${trip.id}/itinerary/${deletingItem.id}`,
            {
                method: "DELETE",
                headers: {
                    Authorization: `Bearer ${accessToken}`,
                },
            }
        );

        const data = await response.json().catch(() => null);

        if (!response.ok) {
            throw new Error(
                data?.message || "Failed to remove this activity."
            );
        }

        await refreshTrip();

        setDeletingItem(null);
        showSuccess("Activity removed successfully.");
    } catch (error) {
        setDeleteError(
            error instanceof Error
                ? error.message
                : "Something went wrong while removing the activity."
        );
    } finally {
        setIsDeleting(false);
    }
};

  return (
    <div className="space-y-8">
      {/* Page heading */}
      <div className="flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <div className="flex items-center gap-2 text-xs uppercase tracking-[0.2em] text-[#accfb6]">
            <Route size={15} />
            Trip plan
          </div>

          <h2 className="mt-2 text-2xl font-serif text-[#e1e3e1] sm:text-3xl">
            Itinerary
          </h2>

          <p className="mt-2 text-sm text-[#8c928c]">
            Follow the activities and destinations planned for this trip.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-3">
          <div className="inline-flex items-center gap-2 text-sm text-[#8c928c]">
            <CalendarDays size={16} className="text-[#accfb6]" />
            {trip.itineraryItems?.length ?? 0} activities planned
          </div>

          {isCreator && accessToken && (
            <button
              type="button"
              onClick={() => setShowAddModal(true)}
              className="inline-flex items-center gap-2 rounded-xl bg-[#accfb6] px-4 py-2.5 text-sm font-semibold text-[#111413] transition hover:bg-[#c0ddc8]"
            >
              <Plus size={16} />
              Add activity
            </button>
          )}
        </div>
      </div>

      {/* Error message */}
      {errorMessage && (
        <div className="rounded-xl border border-red-500/20 bg-red-500/10 px-4 py-3 text-sm text-red-300">
          {errorMessage}
        </div>
      )}

      {/* Empty state */}
      {groupedItems.length === 0 ? (
        <div className="rounded-2xl border border-[#282b29] bg-[#191c1b] px-6 py-14 text-center">
          <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-2xl bg-[#accfb6]/10">
            <ClipboardList size={26} className="text-[#accfb6]" />
          </div>

          <h3 className="mt-5 text-lg font-semibold text-[#e1e3e1]">
            No itinerary yet
          </h3>

          <p className="mx-auto mt-2 max-w-md text-sm text-[#8c928c]">
            {isCreator
              ? "Start planning your trip by adding your first activity."
              : "The trip organizer has not added any activities to the itinerary yet. Check back later for updates."}
          </p>

          {isCreator && accessToken && (
            <button
              type="button"
              onClick={() => setShowAddModal(true)}
              className="mt-5 inline-flex items-center gap-2 rounded-xl bg-[#accfb6] px-5 py-2.5 text-sm font-semibold text-[#111413] transition hover:bg-[#c0ddc8]"
            >
              <Plus size={16} />
              Add your first activity
            </button>
          )}
        </div>
      ) : (
        <div className="space-y-8">
          {groupedItems.map(([day, items], dayIndex) => (
            <section
              key={day}
              className="rounded-2xl border border-[#282b29] bg-[#191c1b] p-5 sm:p-7"
            >
              {/* Day heading */}
              <div className="mb-7 flex items-center gap-4">
                <div className="flex h-12 w-12 shrink-0 flex-col items-center justify-center rounded-xl bg-[#accfb6]/10">
                  <span className="text-[10px] uppercase text-[#8c928c]">
                    Day
                  </span>

                  <span className="text-lg font-semibold text-[#accfb6]">
                    {dayIndex + 1}
                  </span>
                </div>

                <div>
                  <h3 className="font-semibold text-[#e1e3e1]">
                    {formatDay(items[0].startAt)}
                  </h3>

                  <p className="mt-1 text-xs text-[#8c928c]">
                    {items.length}{" "}
                    {items.length === 1 ? "activity" : "activities"}
                  </p>
                </div>
              </div>

              {/* Activities timeline */}
              <div className="space-y-6">
                {items.map((item, index) => (
                  <div
                    key={item.id}
                    className="relative flex gap-4"
                  >
                    {/* Timeline icon */}
                    <div className="flex flex-col items-center">
                      <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full border border-[#accfb6]/30 bg-[#accfb6]/10">
                        <Mountain
                          size={16}
                          className="text-[#accfb6]"
                        />
                      </div>

                      {index !== items.length - 1 && (
                        <div className="mt-2 w-px flex-1 bg-[#323534]" />
                      )}
                    </div>

                    {/* Activity information */}
                    <div className="min-w-0 flex-1 rounded-xl border border-[#323534] bg-[#1d201f] p-4">
                      <div className="flex flex-wrap items-center gap-2 text-xs text-[#8c928c]">
                        <Clock
                          size={14}
                          className="text-[#ffb68c]"
                        />
                        {formatTime(item.startAt)} –{" "}
                        {formatTime(item.endAt)}
                      </div>

                      <div className="mt-3 flex flex-wrap items-start justify-between gap-3">
                        <div className="flex min-w-0 items-center gap-3">
                          {item.activity.imageUrl ? (
                            <img
                              src={getImageUrl(item.activity.imageUrl) ?? ""}
                              alt={item.activity.name}
                              className="h-14 w-14 shrink-0 rounded-xl object-cover"
                            />
                          ) : (
                            <div className="flex h-14 w-14 shrink-0 items-center justify-center rounded-xl bg-[#accfb6]/10">
                              <Mountain
                                size={22}
                                className="text-[#accfb6]"
                              />
                            </div>
                          )}

                          <div className="min-w-0">
                            <h4 className="font-semibold text-[#e1e3e1]">
                              {item.title}
                            </h4>

                            <p className="mt-1 text-xs text-[#8c928c]">
                              {item.activity.name}
                            </p>

                            <p className="mt-1 text-xs text-[#8c928c]">
                              {item.destination.name}
                            </p>
                          </div>
                        </div>

                        {/* Creator actions */}
                        {isCreator && accessToken && (
                          <div className="flex shrink-0 items-center gap-2">
                            <button
                              type="button"
                              onClick={() => setEditingItem(item)}
                              disabled={isDeleting}
                              aria-label={`Edit ${item.title}`}
                              className="inline-flex items-center gap-2 rounded-lg border border-[#accfb6]/20 px-3 py-2 text-xs text-[#accfb6] transition hover:bg-[#accfb6]/10 disabled:opacity-50"
                            >
                              <Pencil size={14} />
                              Edit
                            </button>

                             <button
                                type="button"
                                onClick={() => {
                                    setDeleteError(null);
                                    setDeletingItem(item);
                                }}
                                disabled={isDeleting}
                                className="flex items-center gap-2 rounded-lg px-3 py-2
                                          text-sm text-red-400 transition hover:bg-red-500/10
                                          disabled:opacity-50"
                             >
                              <Trash2 size={14} />
                              Remove
                          </button>
                          </div>
                        )}
                      </div>

                      {item.description && (
                        <p className="mt-2 text-sm leading-relaxed text-[#a5aaa4]">
                          {item.description}
                        </p>
                      )}
                    </div>
                  </div>
                ))}
              </div>
            </section>
          ))}
        </div>
      )}

      {/* Add modal */}
      {showAddModal && accessToken && (
        <AddItineraryModal
          trip={trip}
          accessToken={accessToken}
          refreshTrip={refreshTrip}
          onClose={() => setShowAddModal(false)}
          onAdded={() => showSuccess("Activity added successfully!")}
        />
      )}

      {/* Edit modal */}
      {editingItem && accessToken && (
        <EditItineraryModal
          item={editingItem}
          trip={trip}
          accessToken={accessToken}
          refreshTrip={refreshTrip}
          onClose={() => setEditingItem(null)}
          onUpdated={handleUpdated}
        />
      )}
      {deletingItem && (
        <ConfirmDeleteModal
            title="Remove activity?"
            message={`Are you sure you want to remove "${deletingItem.title}" from this trip's itinerary? This action cannot be undone.`}
            isDeleting={isDeleting}
            error={deleteError}
            onConfirm={handleDelete}
            onCancel={() => {
                if (!isDeleting) {
                    setDeletingItem(null);
                    setDeleteError(null);
                }
            }}
        />
    )}

      {/* Success message */}
      {successMessage && (
        <div className="fixed bottom-6 right-6 z-60 rounded-xl border border-[#accfb6]/20 bg-[#1d201f] px-5 py-3 text-sm text-[#accfb6] shadow-xl">
          {successMessage}
        </div>
      )}
    </div>
  );
}
