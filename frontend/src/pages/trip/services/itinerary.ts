import type { UpdateItineraryItemDto } from "../types/trip";

const API_URL = "http://localhost:3000";

export async function updateItineraryItem(
	tripId: string,
	itemId: string,
	data: UpdateItineraryItemDto,
	token: string,
) {
	if (!tripId || !itemId) {
		throw new Error("Trip ID or itinerary item ID is missing");
	}
	const response = await fetch(`${API_URL}/trips/${tripId}/itinerary/${itemId}`,
		{
			method: "PATCH",
			headers: {
				"Content-Type": "application/json",
				Authorization: `Bearer ${token}`,
			},
			body: JSON.stringify(data),
			},
	);

	const result = await response.json();

	if (!response.ok) {
		throw new Error(
		result.message || "Could not update the itinerary item",
		);
	}

	return result;
}



