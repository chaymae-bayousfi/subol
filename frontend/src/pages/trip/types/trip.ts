
export type TripStatus = "DRAFT" | "IN_PROGRESS" | "PLANNED" | "COMPLETED";

export type TripDifficulty =  "BEGINNER" | "INTERMEDIATE" | "EXPERT";



export interface Trip {
	id: string;
	title: string;
	coverImageUrl?: string | null;
	mainDestinationId: string | null;

	description?: string | null;

	startDate: string;
	endDate: string;


	status: TripStatus;
	maxParticipants: number;
	difficulty: TripDifficulty;

	creatorId : string;

	createdAt : string;
	updatedAt : string;

}


export interface CreateTripDto {

	title: string;

	description?: string;
	mainDestinationId: string;


	startDate: string;
	endDate: string;

	maxParticipants: number;
	difficulty:TripDifficulty;
}


export interface ItineraryItem {
	id : string;
	title : string;
	description? : string | null;

	startAt : string;
	endAt: string;

	tripId : string;
	destinationId : string;
	activityId : string;

	order : number;

	createdAt : string;
	updatedAt : string;
}


export interface CreateItineraryItemDto{
	title : string;
	description? : string;

	startAt : string;
	endAt: string;

	order : number;

	destinationId : string;
	activityId : string;
}


// one activity inside the itinerry day

export interface ItineraryActivityFormData {
	title: string;
	description: string;
	activityId: string;
	startTime: string;
	endTime: string;
}

//one itinerary day
export interface ItineraryDayFormData {
	date: string;
	destinationId: string;
	activities: ItineraryActivityFormData[];
}


export interface CreateTripFormData extends Omit<CreateTripDto, "mainDestinationId"> {
	mainDestinationId: string | null;
	itineraryDays: ItineraryDayFormData[];
	coverImage: File | null;
}



export type TripInfoField =
	| "title"
	| "description"
	| "mainDestinationId"
	| "startDate"
	| "endDate"
	| "maxParticipants"
	| "difficulty";


export interface TripDetails {
	id: string;
	title: string;
	coverImageUrl: string | null;
	description: string | null;
	startDate: string;
	endDate: string;
	difficulty: "BEGINNER" | "INTERMEDIATE" | "EXPERT";
	maxParticipants: number;
	status: TripStatus;

	mainDestination: {
		id: string;
		name: string;
		region: string | null;
		mainImageUrl: string | null;
	};

	creator: {
		id: string;
		profile: {
		userName: string;
		firstName: string;
		lastName: string;
		avatarUrl: string | null;
		} | null;
	};

	participants: {
		userId: string;
		status: string;
	}[];

	conversation: { id: string } | null;

	itineraryItems:ItineraryItemDetails[];
}

export interface ItineraryItemDetails {
	id: string;
	order: number;
	title: string;
	description: string | null;

	destinationId: string;
	activityId: string;

	startAt: string;
	endAt: string;

	destination: {
		id: string;
		name: string;
		description: string;
		mainImageUrl: string | null;
		difficulty: TripDifficulty | null;
		activities: {
		activity: {
			id: string;
			name: string;
			description: string | null;
			imageUrl: string | null;
		};
		}[];
	};

	activity: {
		id: string;
		name: string;
		description: string | null;
		imageUrl: string | null;
		difficulty: TripDifficulty | null;
	};
}

export interface DestinationOption {
	id: string;
	name: string;
	activities: {
		id: string;
		name: string;
		imageUrl: string | null;
	}[];
}

export interface UpdateItineraryItemDto {
	title?: string;
	destinationId?: string;
	activityId?: string;
	description?: string;
	startAt?: string;
	endAt?: string;
	order?: number;
}

export interface TripOutletContext {
	trip: TripDetails;
	refreshTrip: () => Promise<void>;
}


export interface Activity {
	id: string;
	name: string;
	description?: string | null;
	imageUrl?: string | null;
	difficulty?: string | null;
}

export interface Destination {
	id: string;
	name: string;
	region: string;
	description?: string | null;
	mainImageUrl?: string | null;
	difficulty?: string | null;
	activities: Activity[];
}
