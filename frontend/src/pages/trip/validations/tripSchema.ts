
import * as yup from "yup";
import type {
	CreateTripFormData,
	TripDifficulty,
	ItineraryDayFormData,
	ItineraryActivityFormData,
} from "../types/trip";




const isValidDate = (value: string): boolean => {

	if (!/^\d{4}-\d{2}-\d{2}$/.test(value)) {
		return false;
	}

	const [year, month, day] = value.split("-").map(Number);

	const date = new Date(Date.UTC(year, month - 1, day));

	return (
		date.getUTCFullYear() === year &&
		date.getUTCMonth() === month - 1 &&
		date.getUTCDate() === day
	);
};

const getTodayDateString = (): string => {
	const today = new Date();

	return [
		today.getFullYear(),
		String(today.getMonth() + 1).padStart(2, "0"),
		String(today.getDate()).padStart(2, "0"),
	].join("-");
};

//Activity

const itineraryActivitySchema: yup.ObjectSchema<ItineraryActivityFormData> = yup.object({

	title: yup
	.string()
	.trim()
	.required("Activity title is required.")
	.max(100, "Activity title cannot exceed 100 characters."),

	description: yup
	.string()
	.max(500, "Description cannot exceed 500 characters.")
	.defined(),

	activityId: yup
	.string()
	.required("Please choose an activity type."),

	startTime: yup
	.string()
	.required("Start time is required.")
	.matches(
		/^([01]\d|2[0-3]):[0-5]\d$/,
		"Please enter a valid start time."
	),

	endTime: yup
	.string()
	.required("End time is required.")
	.matches(
	  /^([01]\d|2[0-3]):[0-5]\d$/,
	  "Please enter a valid end time."
	)
	.test(
	"end-after-start",
	"End time must be after start time.",
	function (value) {
		const { startTime } = this.parent;

		if (!startTime || !value) return true;

		return value > startTime;
	}
	),
});


//Days

const itineraryDaySchema: yup.ObjectSchema<ItineraryDayFormData> = yup.object({

	date: yup
	.string()
	.required("Please choose a date.")
	.test(
	"valid-day-date",
	"Please enter a valid date.",
	(value) =>
		!value || isValidDate(value)
	),

	destinationId: yup
	.string()
	.required("Please choose a destination for this day."),

	activities: yup
	.array()
	.of(itineraryActivitySchema)
	.defined()
	.min(1, "Please add at least one activity to this day.")
	.required("Please add activities to this day."),
});


// trip

export const tripSchema: yup.ObjectSchema<CreateTripFormData> = yup.object({

	title: yup
	.string()
	.trim()
	.required("Trip title is required.")
	.max(100, "Title cannot exceed 100 characters."),

	description: yup
	.string()
	.max(1000, "Description cannot exceed 1000 characters.")
	.defined(),

	mainDestinationId: yup
	.string()
	.nullable()
	.defined()
	.test(
		"destination-required",
		"Please choose a destination.",
		(value) => typeof value === "string" && value.trim().length > 0
	),

	startDate: yup
	.string()
	.required("Start date is required.")
	.test("valid-start-date",
		"Please enter a valid start date.",
		(value) => !value || isValidDate(value)
	)
	.test("start-date-not-past",
		"Trip start date cannot be in the past.",
		(value) => {
			if (!value || !isValidDate(value)) {
				return true;
			}

			return value >= getTodayDateString();
		}
	),

	endDate: yup
	.string()
	.required("End date is required.")
	.test(
		"valid-end-date",
		"Please enter a valid end date.",
		(value) => !value || isValidDate(value)
	)
	.test(
		"end-date",
		"End date must be after  the start date.",
	function (value) {
		const { startDate } = this.parent;

		if (!startDate || !value)
			return true;

		return value > startDate;
	}
	),

	maxParticipants: yup
	.number()
	.typeError("Please enter a valid number.")
	.integer("Must be a whole number.")
	.required("Maximum participants is required.")
	.min(1, "At least one participant is required.")
	.max(100, "Maximum is 100 participants."),

	difficulty: yup
	.mixed<TripDifficulty>()
	.oneOf(
		["BEGINNER", "INTERMEDIATE", "EXPERT"],
		"Please select a valid difficulty."
	)
	.required("Please select a difficulty level."),


	// Itinerary days

	itineraryDays: yup
	.array()
	.of(itineraryDaySchema)
	.defined()
	.min(1, "Please add at least one day to your itinerary.")
	.required("Please add at least one day.")
	.test(
		 "maximum-activities",
	"You cannot add more than 30 activities.",
	(days) => {
		const totalActivities =
		days?.reduce(
			(total, day) => total + (day.activities?.length ?? 0),
			0
		) ?? 0;

		return totalActivities <= 30;
	})
	// Every day must be within the trip dates.
	.test(
		"itinerary-dates-within-trip",
		"All itinerary days must be within the trip dates.",
		function (days) {
			const { startDate, endDate } = this.parent;

			if (!startDate || !endDate || !days?.length) {
				return true;
			}

			const invalidIndex = days.findIndex(
			(day) =>	day.date && (day.date < startDate || day.date > endDate));

		if (invalidIndex === -1) return true;

		return this.createError({
			path: `itineraryDays[${invalidIndex}].date`,
			message: "This day must be within your trip dates.",
		});
	}
	)

	// Avoid creating two separate days for the same date.
	.test(
		"unique-day-dates",
		"You cannot add the same date more than once.",
		function (days) {
		if (!days?.length)
			return true;

		const seenDates = new Set<string>();

		const duplicateIndex = days.findIndex((day) => {
			if (!day.date)
				return false;

			if (seenDates.has(day.date))
				return true;

			seenDates.add(day.date);
			return false;
		});

		if (duplicateIndex === -1)
			return true;

		return this.createError({
			path: `itineraryDays[${duplicateIndex}].date`,
			message: "You already have a day with this date.",
		});
	}
	),

	coverImage: yup
	.mixed<File>()
	.nullable()
	.defined()
	.test(
		"file-size",
		"Image must not exceed 5MB.",
		(file) => !file || file.size <= 5 * 1024 * 1024
	)
	.test(
		"file-type",
		"Only JPG, PNG and WebP images are allowed.",
		(file) => !file || ["image/jpeg", "image/png", "image/webp"].includes(file.type)
),
});

export type TripFormValues = yup.InferType<typeof tripSchema>;
