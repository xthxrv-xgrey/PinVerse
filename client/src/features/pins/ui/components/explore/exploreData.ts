export interface ExploreCategory {
  name: string;
  description: string;
  image: string;
}

export const EXPLORE_CATEGORIES: ExploreCategory[] = [
  {
    name: "Cars",
    description: "Machines & motion",
    image:
      "https://images.unsplash.com/photo-1503376780353-7e6692767b70?w=800&q=85",
  },
  {
    name: "Bikes",
    description: "Ride your passion",
    image:
      "https://images.unsplash.com/photo-1558981806-ec527fa84c39?w=800&q=85",
  },
  {
    name: "Landscapes",
    description: "Beyond the horizon",
    image:
      "https://images.unsplash.com/photo-1470770841072-f978cf4d019e?w=800&q=85",
  },
  {
    name: "Night city",
    description: "After dark",
    image:
      "https://images.unsplash.com/photo-1519608487953-e999c86e7455?w=800&q=85",
  },
  {
    name: "Anime",
    description: "Worlds of imagination",
    image:
      "https://images.unsplash.com/photo-1578632767115-351597cf2477?w=800&q=85",
  },
  {
    name: "Food",
    description: "A feast for the eyes",
    image:
      "https://images.unsplash.com/photo-1546069901-ba9599a7e63c?w=800&q=85",
  },
  {
    name: "Room decor",
    description: "Spaces that inspire",
    image:
      "https://images.unsplash.com/photo-1616486338812-3dadae4b4ace?w=800&q=85",
  },
  {
    name: "Street style",
    description: "Wear your identity",
    image:
      "https://images.unsplash.com/photo-1529139574466-a303027c1d8b?w=800&q=85",
  },
  {
    name: "Superheroes",
    description: "Heroes & legends",
    image:
      "https://images.unsplash.com/photo-1635863138275-d9b33299680b?w=800&q=85",
  },
  {
    name: "Animals",
    description: "Wild and wonderful",
    image:
      "https://images.unsplash.com/photo-1450778869180-41d0601e046e?w=800&q=85",
  },
  {
    name: "Art",
    description: "Creativity unleashed",
    image:
      "https://images.unsplash.com/photo-1541961017774-22349e4a1262?w=800&q=85",
  },
  {
    name: "Space",
    description: "Explore the unknown",
    image:
      "https://images.unsplash.com/photo-1462331940025-496dfbfc7564?w=800&q=85",
  },
];

export const EXPLORE_TAGS = [
  "Y2K",
  "Cottagecore",
  "Dark academia",
  "Old money",
  "Clean girl",
  "Coquette",
  "Gorpcore",
  "Streetwear",
  "Cyberpunk",
  "Lo-fi",
  "Retro 80s",
  "Vaporwave",
  "Quiet luxury",
  "Soft life",
  "Gym motivation",
  "Gaming setup",
  "Desk setup",
  "Film photography",
  "Minimalist",
  "Maximalist",
  "Golden hour",
  "Moody",
  "Aesthetic wallpaper",
  "Tattoo ideas",
  "Vintage posters",
  "Travel diaries",
];

export const exploreSearchUrl = (term: string) =>
  `/explore?q=${encodeURIComponent(term)}`;
