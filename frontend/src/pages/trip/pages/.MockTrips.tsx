

// import akchour from "../../../images/akchour.png";
// import atlasMountains from "../../../images/atlas-mountains.png";
// import ifrane from "../../../images/ifrane.png";
// import merzouga from "../../../images/Merzouga.jpg";
// import sahara from "../../../images/sahara.png";


// interface trip {
// 	id: string;
// 	title: string;
// 	startDate: string;
// 	endDate: string;

// 	mainDestination?: {
// 	   name: string;
// 	   region?: string;
// 	};


// 	coverImageUrl: string;
// 	description : string;
// }



// export const mockTrips: trip[] = [
//     {
//         id: "trip-1",
//         title: "Akchour Waterfalls Adventure",
//         description:
//             "Discover the beautiful waterfalls of Akchour, hike through the mountains and enjoy a refreshing swim.",
//         startDate: "2026-12-10T00:00:00.000Z",
//         endDate: "2026-12-13T00:00:00.000Z",
//         coverImageUrl: akchour,
//         mainDestination: {
//             name: "Akchour",
//             region: "Chefchaouen",
//         },
//     },
//     {
//         id: "trip-2",
//         title: "Atlas Mountains Expedition",
//         description:
//             "An unforgettable mountain adventure with hiking, camping and breathtaking landscapes.",
//         startDate: "2026-12-20T00:00:00.000Z",
//         endDate: "2026-12-24T00:00:00.000Z",
//         coverImageUrl: atlasMountains,
//         mainDestination: {
//             name: "Atlas Mountains",
//             region: "Marrakech-Safi",
//         },
//     },
//     {
//         id: "trip-3",
//         title: "Ifrane Winter Escape",
//         description:
//             "Explore the peaceful cedar forests and beautiful landscapes of Morocco's little Switzerland.",
//         startDate: "2026-01-15T00:00:00.000Z",
//         endDate: "2026-01-18T00:00:00.000Z",
//         coverImageUrl: ifrane,
//         mainDestination: {
//             name: "Ifrane",
//             region: "Fès-Meknès",
//         },
//     },
//     {
//         id: "trip-4",
//         title: "Merzouga Desert Journey",
//         description:
//             "Experience the golden dunes, camel rides and magical nights under the desert stars.",
//         startDate: "2026-03-05T00:00:00.000Z",
//         endDate: "2026-03-08T00:00:00.000Z",
//         coverImageUrl: merzouga,
//         mainDestination: {
//             name: "Merzouga",
//             region: "Drâa-Tafilalet",
//         },
//     },
//     {
//         id: "trip-5",
//         title: "Sahara Camping Experience",
//         description:
//             "Spend a few days exploring the Sahara, sandboarding and enjoying traditional desert camping.",
//         startDate: "2026-11-20T00:00:00.000Z",
//         endDate: "2026-11-23T00:00:00.000Z",
//         coverImageUrl: sahara,
//         mainDestination: {
//             name: "Sahara Desert",
//             region: "Drâa-Tafilalet",
//         },
//     },
// ];





import akchour from "../../../images/akchour.png";
import atlasMountains from "../../../images/atlas-mountains.png";
import ifrane from "../../../images/ifrane.png";
import merzouga from "../../../images/Merzouga.jpg";
import sahara from "../../../images/sahara.png";



export interface trip {
    id: string;
    title: string;
    description?: string;
    startDate: string;
    endDate: string;



    coverImageUrl?: string;
    difficulty: "BEGINNER" | "INTERMEDIATE" | "EXPERT";
    maxParticipants: number;

    participants?: {
        id: string;
    }[];

    mainDestination?: {
        name: string;
        region?: string;
    };
}




export const mockTrips: trip[] = [
    {
        id: "trip-1",
        title: "Akchour Waterfalls Adventure",
        description:
            "Explore the beautiful waterfalls of Akchour, hike through the mountains and enjoy a refreshing swim.",
        startDate: "2026-12-10T00:00:00.000Z",
        endDate: "2026-12-13T00:00:00.000Z",
        coverImageUrl: akchour,
        difficulty: "INTERMEDIATE",
        maxParticipants: 12,
        participants: [
            { id: "user-1" },
            { id: "user-2" },
            { id: "user-3" },
        ],
        mainDestination: {
            name: "Akchour",
            region: "Chefchaouen",
        },
    },

    {
        id: "trip-2",
        title: "Atlas Mountains Expedition",
        description:
            "Discover breathtaking mountain landscapes with hiking, camping and unforgettable views.",
        startDate: "2026-12-20T00:00:00.000Z",
        endDate: "2026-12-24T00:00:00.000Z",
        coverImageUrl: atlasMountains,
        difficulty: "EXPERT",
        maxParticipants: 8,
        participants: [
            { id: "user-1" },
            { id: "user-2" },
        ],
        mainDestination: {
            name: "Atlas Mountains",
            region: "Marrakech-Safi",
        },
    },

    {
        id: "trip-3",
        title: "Ifrane Nature Escape",
        description:
            "Enjoy peaceful cedar forests, beautiful lakes and relaxing walks through the mountains.",
        startDate: "2026-01-15T00:00:00.000Z",
        endDate: "2026-01-18T00:00:00.000Z",
        coverImageUrl: ifrane,
        difficulty: "BEGINNER",
        maxParticipants: 15,
        participants: [
            { id: "user-1" },
            { id: "user-2" },
            { id: "user-3" },
            { id: "user-4" },
        ],
        mainDestination: {
            name: "Ifrane",
            region: "Fès-Meknès",
        },
    },

    {
        id: "trip-4",
        title: "Merzouga Desert Journey",
        description:
            "Experience golden dunes, camel rides and magical nights under the stars in the Sahara.",
        startDate: "2026-03-05T00:00:00.000Z",
        endDate: "2026-03-08T00:00:00.000Z",
        coverImageUrl: merzouga,
        difficulty: "INTERMEDIATE",
        maxParticipants: 10,
        participants: [
            { id: "user-1" },
            { id: "user-2" },
            { id: "user-3" },
        ],
        mainDestination: {
            name: "Merzouga",
            region: "Drâa-Tafilalet",
        },
    },

    {
        id: "trip-5",
        title: "Sahara Camping Experience",
        description:
            "Spend an adventurous weekend exploring the desert, sandboarding and enjoying traditional camping.",
        startDate: "2026-11-20T00:00:00.000Z",
        endDate: "2026-11-23T00:00:00.000Z",
        coverImageUrl: sahara,
        difficulty: "BEGINNER",
        maxParticipants: 5,
        participants: [
            { id: "user-1" },
            { id: "user-2" },
            { id: "user-3" },
            { id: "user-4" },
            { id: "user-5" },
        ],
        mainDestination: {
            name: "Sahara Desert",
            region: "Drâa-Tafilalet",
        },
    },
];
