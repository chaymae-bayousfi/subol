import * as yup from "yup";
import type { CreateTripFormData, TripDifficulty, CreateItineraryItemDto } from "../types/trip";



const itineraryItemSchema: yup.ObjectSchema<CreateItineraryItemDto> =
  yup.object({

	title: yup
	.string()
	.trim()
	.required("Activity title is required"),

	description: yup
	.string()
	.optional(),

	startAt: yup
	.string()
	.required("Start time is required"),

	endAt: yup
	.string()
	.required("End time is required"),

	order: yup
	.number()
	.integer()
	.min(0)
	.required(),

	destinationId: yup
	.string()
	.required("Destination is required"),

	activityId: yup
	.string()
	.required("Activity is required"),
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

			return value > startDate;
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
	.default([]),

	coverImage : yup
	.mixed<File>()
	.nullable()
	.defined(),
});


export type TripFormValues = yup.InferType<typeof tripSchema>;
