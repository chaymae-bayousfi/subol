
export type TripStatus = "DRAFT" | "PUBLISHED" | "CANCELLED";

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
	communityId? : string | null;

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
