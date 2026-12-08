
const API_URL = "http://localhost:3000";

export async function sendFriendRequest(receiverId: string, accessToken: string)
{
	const response = await fetch(`${API_URL}/friends/request`, {
		method: "POST",
		headers: {
			"Content-Type": "application/json",
			Authorization: `Bearer ${accessToken}`,
		},
		body: JSON.stringify({ receiverId }),
	});

	const data = await response.json();

	if (!response.ok) {
		throw new Error(data.message || "Could not send friend request.");
	}

	return data;
}
