

import atlasImage from "@/images/atlas-mountains.png";
import saharaImage from "@/images/sahara.png";
import akchourImage from "@/images/akchour.png";

export type DestinationPreview = {
    id: string;
    name: string;
    location: string;
    description: string;
    image: string;
    category: string;
};

export const featuredDestinations: DestinationPreview[] = [
  {
    id: "atlas",
    name: "Atlas Mountains",
    location: "High Atlas, Morocco",
    description:
      "Discover breathtaking mountain views and peaceful hiking trails.",
    image: atlasImage,
    category: "Mountain Adventure",
  },
  {
    id: "sahara",
    name: "Sahara Desert",
    location: "Merzouga, Morocco",
    description:
      "Explore golden dunes, beautiful sunsets, and unforgettable desert nights.",
    image: saharaImage,
    category: "Desert Escape",
  },
  {
    id: "akchour",
    name: "Akchour",
    location: "Chefchaouen, Morocco",
    description:
      "Enjoy crystal-clear rivers, green valleys, and stunning waterfalls.",
    image: akchourImage,
    category: "Nature Escape",
  },
];
