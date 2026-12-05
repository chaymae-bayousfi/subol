
import { useCallback, useEffect, useState } from "react";
import { Link, useOutletContext } from "react-router-dom";
import {
  Users,
  Crown,
  UserRound,
  Check,
  X,
  LoaderCircle,
  RefreshCw,
} from "lucide-react";

import { useAuth } from "@/context/useAuth";
import ConfirmDeleteModal from "@/components/ui/DeleteConfirm";
import type { TripDetails } from "../types/trip";

const API_URL = "http://localhost:3000";

// The shape returned by your participants endpoints.
interface Participant {
  userId: string;
  tripId: string;
  status: "ACCEPTED" | "PENDING" | "REJECTED";
  requestedAt: string;

  user: {
    id: string;
    profile: {
      userName: string | null;
      firstName: string | null;
      lastName: string | null;
      avatarUrl: string | null;
    } | null;
  };
}

interface TripOutletContext {
  trip: TripDetails;
  refreshTrip: () => Promise<void> | void;
}

type ParticipantStatus = "ACCEPTED" | "REJECTED";

function getPersonName(person: Participant["user"] | TripDetails["creator"]) {
  const profile = person.profile;

  if (!profile) return "Unknown user";

  const fullName = [profile.firstName, profile.lastName]
    .filter(Boolean)
    .join(" ");

  return fullName || profile.userName || "Unknown user";
}

function getImageUrl(path: string | null | undefined) {
  if (!path) return null;
  if (path.startsWith("http")) return path;
  return `${API_URL}${path}`;
}

function getInitial(name: string) {
  return name.charAt(0).toUpperCase();
}

async function getTripParticipants(
  tripId: string,
  accessToken: string,
  isCreator: boolean
): Promise<{
  participants: Participant[];
  pendingRequests: Participant[];
  }> {
    const headers = {
      Authorization: `Bearer ${accessToken}`,
    };

    const participantsResponse = await fetch(
      `${API_URL}/trips/${tripId}/participants`,
      { headers }
    );

    const participantsData = await participantsResponse.json();

    if (!participantsResponse.ok) {
      throw new Error(
        participantsData.message || "Unable to load participants."
      );
    }

    let pendingRequests: Participant[] = [];

    if (isCreator) {
      const requestsResponse = await fetch(
        `${API_URL}/trips/${tripId}/participants/requests`,
        { headers }
      );

      const requestsData = await requestsResponse.json();

      if (!requestsResponse.ok) {
        throw new Error(
          requestsData.message || "Unable to load pending requests."
        );
      }

      pendingRequests = requestsData;
    }

    return {
      participants: participantsData,
      pendingRequests,
    };
}

export default function ParticipantsTrips() {
  const { trip, refreshTrip } = useOutletContext<TripOutletContext>();
  const { user, accessToken } = useAuth();

  const isCreator = user?.id === trip.creator.id;

  const [participants, setParticipants] = useState<Participant[]>([]);
  const [pendingRequests, setPendingRequests] = useState<Participant[]>([]);

  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const [processingUserId, setProcessingUserId] = useState<string | null>(null);

  // Remove participant modal.
  const [participantToRemove, setParticipantToRemove] =
    useState<Participant | null>(null);

  const [isRemoving, setIsRemoving] = useState(false);
  const [removeError, setRemoveError] = useState<string | null>(null);

  const [successMessage, setSuccessMessage] = useState("");

  // Refresh participants after an action.
  const refreshParticipants = useCallback(async () => {
    if (!accessToken) return;

    try {
      const result = await getTripParticipants(
        trip.id,
        accessToken,
        isCreator
      );

      setParticipants(result.participants);
      setPendingRequests(result.pendingRequests);
      setError(null);
    } catch (err) {
      setError(
        err instanceof Error ? err.message : "Something went wrong."
      );
    } finally {
      setLoading(false);
    }
  }, [trip.id, accessToken, isCreator]);

// Initial loading when the component mounts or its dependencies change.
  useEffect(() => {
    if (!accessToken) return;

    let cancelled = false;

    getTripParticipants(trip.id, accessToken, isCreator)
      .then((result) => {
        if (cancelled) return;

        setParticipants(result.participants);
        setPendingRequests(result.pendingRequests);
        setError(null);
      })
      .catch((err: unknown) => {
        if (cancelled) return;

        setError(
          err instanceof Error ? err.message : "Something went wrong."
        );
      })
      .finally(() => {
        if (!cancelled) {
          setLoading(false);
        }
      });

    return () => {
      cancelled = true;
    };
}, [trip.id, accessToken, isCreator]);


  // Approve or reject a pending request.
  const handleRequest = async (
    userId: string,
    status: ParticipantStatus
  ) => {
    if (!accessToken) return;

    try {
      setProcessingUserId(userId);
      setError(null);
      setSuccessMessage("");

      const response = await fetch(
        `${API_URL}/trips/${trip.id}/participants/${userId}`,
        {
          method: "PATCH",
          headers: {
            Authorization: `Bearer ${accessToken}`,
            "Content-Type": "application/json",
          },
          body: JSON.stringify({ status }),
        }
      );

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.message || "Unable to update request.");
      }

     await refreshParticipants();
      await refreshTrip();

      setSuccessMessage(
        status === "ACCEPTED"
          ? "Join request approved successfully."
          : "Join request rejected successfully."
      );
    } catch (err) {
      setError(
        err instanceof Error ? err.message : "Something went wrong."
      );
    } finally {
      setProcessingUserId(null);
    }
  };

  // Remove an accepted participant.
  const handleRemoveParticipant = async () => {
    if (!participantToRemove || !accessToken) return;

    try {
      setIsRemoving(true);
      setRemoveError(null);

      const response = await fetch(
        `${API_URL}/trips/${trip.id}/participants/${participantToRemove.userId}`,
        {
          method: "DELETE",
          headers: {
            Authorization: `Bearer ${accessToken}`,
          },
        }
      );

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.message || "Unable to remove participant.");
      }

      setParticipantToRemove(null);
      setSuccessMessage("Participant removed successfully.");

      await refreshParticipants();
      await refreshTrip();
    } catch (err) {
      setRemoveError(
        err instanceof Error ? err.message : "Something went wrong."
      );
    } finally {
      setIsRemoving(false);
    }
  };

  const creatorName = getPersonName(trip.creator);
  const creatorAvatar = getImageUrl(trip.creator.profile?.avatarUrl);

  // User must be authenticated.
  if (!accessToken) {
    return (
      <div className="py-20 text-center text-sm text-[#8c928c]">
        Please log in to view trip participants.
      </div>
    );
  }

  if (loading) {
    return (
      <div className="flex items-center justify-center py-20 text-[#accfb6]">
        <LoaderCircle size={28} className="animate-spin" />
        <span className="ml-3 text-sm text-[#8c928c]">
          Loading participants...
        </span>
      </div>
    );
  }

  if (error && participants.length === 0) {
    return (
      <div className="rounded-2xl border border-red-500/20 bg-[#191c1b] p-6 text-center">
        <p className="text-sm text-red-400">{error}</p>

        <button
          onClick={() => {
            setLoading(true);
            refreshParticipants();
          }}
          className="mt-4 inline-flex items-center gap-2 text-sm text-[#accfb6]"
        >
          <RefreshCw size={15} />
          Try again
        </button>
      </div>
    );
  }

  return (
    <div className="space-y-8">

      {/* Page heading */}
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h2 className="text-2xl font-serif text-[#e1e3e1]">
            Trip participants
          </h2>

          <p className="mt-2 text-sm text-[#8c928c]">
            Meet the people joining this adventure.
          </p>
        </div>

        <div className="flex items-center gap-2 rounded-xl border border-[#accfb6]/20 bg-[#accfb6]/10 px-4 py-2">
          <Users size={17} className="text-[#accfb6]" />

          <span className="text-sm text-[#accfb6]">
            {participants.length + 1} / {trip.maxParticipants} members
          </span>
        </div>
      </div>

      {/* Error and success messages */}
      {error && (
        <p className="rounded-xl border border-red-500/20 bg-red-500/10 p-3 text-sm text-red-400">
          {error}
        </p>
      )}

      {successMessage && (
        <p className="rounded-xl border border-[#accfb6]/20 bg-[#accfb6]/10 p-3 text-sm text-[#accfb6]">
          {successMessage}
        </p>
      )}

      {/* Trip creator */}
      <section>
        <h3 className="mb-4 text-sm font-semibold uppercase tracking-wider text-[#8c928c]">
          Trip organizer
        </h3>

        <div className="flex items-center gap-4 rounded-2xl border border-[#accfb6]/30 bg-[#191c1b] p-5">
          <div className="flex h-14 w-14 shrink-0 items-center justify-center overflow-hidden rounded-full border border-[#accfb6]/30 bg-[#282b29]">
            {creatorAvatar ? (
              <img
                src={creatorAvatar}
                alt={creatorName}
                className="h-full w-full object-cover"
              />
            ) : (
              <span className="text-lg font-semibold text-[#accfb6]">
                {getInitial(creatorName)}
              </span>
            )}
          </div>

          <div className="min-w-0 flex-1">
            <Link
              to={`/users/${trip.creator.id}`}
              className="font-medium text-[#e1e3e1] transition hover:text-[#accfb6]"
            >
              {creatorName}

              {isCreator && (
                <span className="ml-2 text-xs text-[#8c928c]">
                  (You)
                </span>
              )}
            </Link>

            <p className="mt-1 text-xs text-[#8c928c]">
              Trip creator
            </p>
          </div>

          <span className="inline-flex items-center gap-1.5 rounded-full border border-[#ffb68c]/20 bg-[#ffb68c]/10 px-3 py-1.5 text-xs text-[#ffb68c]">
            <Crown size={13} />
            Organizer
          </span>
        </div>
      </section>

      {/* Accepted participants */}
      <section>
        <div className="mb-4 flex items-center justify-between">
          <h3 className="text-sm font-semibold uppercase tracking-wider text-[#8c928c]">
            Members ({participants.length})
          </h3>
        </div>

        {participants.length === 0 ? (
          <div className="rounded-2xl border border-[#282b29] bg-[#191c1b] p-8 text-center">
            <Users size={30} className="mx-auto mb-3 text-[#8c928c]" />

            <p className="text-sm text-[#e1e3e1]">
              No participants have joined yet.
            </p>

            <p className="mt-1 text-xs text-[#8c928c]">
              Accepted members will appear here.
            </p>
          </div>
        ) : (
          <div className="flex flex-col gap-3">
            {participants.map((participant) => {
              const name = getPersonName(participant.user);

              const avatar = getImageUrl(
                participant.user.profile?.avatarUrl
              );

              return (
                <div
                  key={participant.userId}
                  className="flex items-center gap-3 rounded-2xl border border-[#282b29] bg-[#191c1b] p-4"
                >
                  <div className="flex h-12 w-12 shrink-0 items-center justify-center overflow-hidden rounded-full bg-[#282b29]">
                    {avatar ? (
                      <img
                        src={avatar}
                        alt={name}
                        className="h-full w-full object-cover"
                      />
                    ) : (
                      <span className="font-semibold text-[#accfb6]">
                        {getInitial(name)}
                      </span>
                    )}
                  </div>

                  <div className="min-w-0 flex-1">
                    <Link
                      to={`/users/${participant.userId}`}
                      className="truncate text-sm font-medium text-[#e1e3e1] transition hover:text-[#accfb6]"
                    >
                      {name}
                    </Link>

                    <p className="mt-1 text-xs text-[#8c928c]">
                      @{participant.user.profile?.userName || "member"}
                    </p>
                  </div>

                  <div className="flex shrink-0 items-center gap-2">
                    {isCreator &&
                      participant.userId !== trip.creator.id &&
                      participant.userId !== user?.id && (
                        <button
                          onClick={() => {
                            setRemoveError(null);
                            setParticipantToRemove(participant);
                          }}
                          className="rounded-lg border border-red-500/20 bg-red-500/10 px-3 py-2 text-xs text-red-400 transition hover:bg-red-500/20"
                        >
                          Remove
                        </button>
                      )}
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </section>

      {/* Pending requests - creator only */}
      {isCreator && (
        <section>
          <div className="mb-4 flex items-center justify-between">
            <h3 className="text-sm font-semibold uppercase tracking-wider text-[#8c928c]">
              Pending requests ({pendingRequests.length})
            </h3>
          </div>

          {pendingRequests.length === 0 ? (
            <div className="rounded-2xl border border-[#282b29] bg-[#191c1b] p-6 text-center">
              <UserRound
                size={28}
                className="mx-auto mb-3 text-[#8c928c]"
              />

              <p className="text-sm text-[#e1e3e1]">
                No pending join requests.
              </p>

              <p className="mt-1 text-xs text-[#8c928c]">
                New requests will appear here.
              </p>
            </div>
          ) : (
            <div className="space-y-3">
              {pendingRequests.map((request) => {
                const name = getPersonName(request.user);

                const avatar = getImageUrl(
                  request.user.profile?.avatarUrl
                );

                const isProcessing =
                  processingUserId === request.userId;

                return (
                  <div
                    key={request.userId}
                    className="flex flex-wrap items-center gap-3 rounded-2xl border border-[#282b29] bg-[#191c1b] p-4"
                  >
                    <div className="flex h-12 w-12 shrink-0 items-center justify-center overflow-hidden rounded-full bg-[#282b29]">
                      {avatar ? (
                        <img
                          src={avatar}
                          alt={name}
                          className="h-full w-full object-cover"
                        />
                      ) : (
                        <span className="font-semibold text-[#accfb6]">
                          {getInitial(name)}
                        </span>
                      )}
                    </div>

                    <div className="min-w-0 flex-1">
                      <p className="truncate text-sm font-medium text-[#e1e3e1]">
                        {name}
                      </p>

                      <p className="mt-1 text-xs text-[#8c928c]">
                        Requested to join this trip
                      </p>
                    </div>

                    <div className="flex items-center gap-2">
                      <button
                        disabled={isProcessing}
                        onClick={() =>
                          handleRequest(request.userId, "ACCEPTED")
                        }
                        className="inline-flex items-center gap-1.5 rounded-lg bg-[#accfb6] px-3 py-2 text-xs font-medium text-[#111413] transition hover:bg-[#c1dfc8] disabled:opacity-50"
                      >
                        {isProcessing ? (
                          <LoaderCircle
                            size={14}
                            className="animate-spin"
                          />
                        ) : (
                          <Check size={14} />
                        )}
                        Approve
                      </button>

                      <button
                        disabled={isProcessing}
                        onClick={() =>
                          handleRequest(request.userId, "REJECTED")
                        }
                        className="inline-flex items-center gap-1.5 rounded-lg border border-red-500/20 bg-red-500/10 px-3 py-2 text-xs text-red-400 transition hover:bg-red-500/20 disabled:opacity-50"
                      >
                        <X size={14} />
                        Reject
                      </button>
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </section>
      )}

      {/* Remove participant confirmation */}
      {participantToRemove && (
        <ConfirmDeleteModal
          title="Remove participant?"
          message={`Are you sure you want to remove ${getPersonName(participantToRemove.user)} from this trip?`}
          isDeleting={isRemoving}
          error={removeError}
          onConfirm={handleRemoveParticipant}
          onCancel={() => {
            if (!isRemoving) {
              setParticipantToRemove(null);
              setRemoveError(null);
            }
          }}
        />
      )}
    </div>
  );
}
