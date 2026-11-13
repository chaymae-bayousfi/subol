import * as yup from "yup";
import type { CreateTripFormData, TripDifficulty, CreateItineraryItemDto } from "../types/trip";



const itineraryItemSchema: yup.ObjectSchema<CreateItineraryItemDto> =
yup.object({

	title: yup
		.string()
		.trim()
		.required("Activity title is required.")
		.max(100, "Activity title cannot exceed 100 characters."),

	description: yup
		.string()
		.max(500, "Description cannot exceed 500 characters.")
		.optional(),

	startAt: yup
		.string()
		.required("Start time is required.")
		.test(
			"valid-start-time",
			"Please enter a valid start date and time.",
			(value) => !value || !Number.isNaN(Date.parse(value))
		),

	endAt: yup
		.string()
		.required("End time is required.")
		.test(
			"valid-end-time",
			"Please enter a valid end date and time.",
			(value) => !value || !Number.isNaN(Date.parse(value))
		)
		.test(
			"end-after-start",
			"End time must be after start time.",
			function (value) {
				const { startAt } = this.parent;

				if (!startAt || !value) return true;

				return Date.parse(value) > Date.parse(startAt);
			}
		),

	order: yup
		.number()
		.integer("Order must be a whole number.")
		.min(0, "Invalid itinerary order.")
		.required(),

	destinationId: yup
		.string()
		.required("Please choose a destination."),

	activityId: yup
		.string()
		.required("Please choose an activity."),
});

export const tripSchema: yup.ObjectSchema<CreateTripFormData> = yup.object({


	title : yup
	.string()
	.trim().required("Trip  title is required.")
	.max(100, "Title cannot exceed 100 characters."),

	description: yup
	.string()
	.max(1000, "Description cannot exceed 1000 characters.")
	.optional(),

	mainDestinationId :yup
	.string()
	.nullable()
	.defined()
	.test(
		"destination-required",
		"Please choose a destination",
		(value) => typeof value === "string" && value.trim().length > 0
	),

	startDate : yup
	.string()
	.required("Start date is required.")
	.test(
		"valid-start-date",
		"Please enter a valid start date",
		value => !value || !Number.isNaN(Date.parse(value))
	),


	endDate : yup
	.string()
	.required("End date is required.")
	.test(
		"valid-end-date",
		"Please enter a valid end date",
		value => !value || !Number.isNaN(Date.parse(value))
	)
	.test(
		"end-date",
		"End date must be after the start date.",
		function (value){
			const {startDate} = this.parent;

			if (!startDate || !value) return true;

			return value >= startDate;
		}
	),

	maxParticipants : yup
	.number()
	.typeError("Please enter a valid number.")
	.integer("Must be a whole number")
	.required("Maximum Participant is required.")
	.min(1, "At least one participant is required.")
	.max(100, "Maximum is 100 participants."),

	difficulty : yup
	.mixed<TripDifficulty>()
	.oneOf(["BEGINNER", "INTERMEDIATE", "EXPERT"],"please select a valid  difficulty.")
	.required("please select a difficulty level."),

	itineraryItems : yup
	.array()
	.of(itineraryItemSchema)
	.defined()
	.default([])
	.min(1,"Please add at least one itinerary item")
	.required("please add at least one itinerary item")
	.test(
		 "itinerary-dates-within-trip",
		 "Itinerary dates must be within the trip dates.",
		 function (items) {
		 const { startDate, endDate } = this.parent;

			if (!startDate || !endDate || !items?.length) {
			 return true;
			}

			const invalidIndex = items.findIndex((item) => {
				if (!item.startAt || !item.endAt) return false;

				   const activityStartDate = item.startAt.slice(0, 10);
				   const activityEndDate = item.endAt.slice(0, 10);

				return (
				   activityStartDate < startDate ||
				   activityStartDate > endDate ||
				   activityEndDate < startDate ||
				   activityEndDate > endDate
				);
			});

		   if (invalidIndex === -1) return true;

			return this.createError({
			path: `itineraryItems[${invalidIndex}].startAt`,
			message: "Activity must take place within the trip dates.",
			});
		}
	),

	coverImage : yup
	.mixed<File>()
	.nullable()
	.defined(),
});


export type TripFormValues = yup.InferType<typeof tripSchema>;
