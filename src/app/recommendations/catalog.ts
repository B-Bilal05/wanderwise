import type { Destination } from "./types";

export const DESTINATION_CATALOG: Destination[] = [
  { city: "Tokyo", country: "Japon", flag: "🇯🇵", description: "Cuisine, quartiers animés et traditions.", popularity: 1, tags: { culture: 0.9, food: 0.9, history: 0.6, architecture: 0.8, nightlife: 0.8, shopping: 0.9, family: 0.7, budget: 0.4 } },
  { city: "Marrakech", country: "Maroc", flag: "🇲🇦", description: "Souks, jardins et patrimoine vivant.", popularity: 2, tags: { culture: 0.9, food: 0.8, history: 0.9, architecture: 0.9, adventure: 0.5, budget: 0.7, luxury: 0.5 } },
  { city: "Rome", country: "Italie", flag: "🇮🇹", description: "Antiquité, musées et cuisine italienne.", popularity: 3, tags: { culture: 0.9, food: 0.9, history: 1, architecture: 0.9, nightlife: 0.5, family: 0.6, luxury: 0.5 } },
  { city: "Bangkok", country: "Thaïlande", flag: "🇹🇭", description: "Temples, cuisine de rue et marchés.", popularity: 4, tags: { culture: 0.8, food: 1, history: 0.6, architecture: 0.6, nightlife: 0.8, shopping: 0.8, budget: 0.9, adventure: 0.5 } },
  { city: "New York", country: "États-Unis", flag: "🇺🇸", description: "Musées, spectacles et quartiers iconiques.", popularity: 5, tags: { culture: 0.9, food: 0.9, architecture: 0.9, nightlife: 0.9, shopping: 1, family: 0.7, luxury: 0.8 } },
  { city: "Barcelona", country: "Espagne", flag: "🇪🇸", description: "Architecture, plages et vie nocturne.", popularity: 6, tags: { beach: 0.7, culture: 0.9, food: 0.9, history: 0.7, architecture: 1, nightlife: 0.9, shopping: 0.7, family: 0.6 } },
  { city: "Paris", country: "France", flag: "🇫🇷", description: "Art, monuments et gastronomie.", popularity: 7, tags: { culture: 1, food: 0.9, history: 0.9, architecture: 1, nightlife: 0.7, shopping: 0.9, family: 0.6, luxury: 0.8 } },
  { city: "Lisbon", country: "Portugal", flag: "🇵🇹", description: "Collines, musique et douceur de vivre.", popularity: 8, tags: { beach: 0.5, culture: 0.8, food: 0.8, history: 0.8, architecture: 0.8, nightlife: 0.7, budget: 0.7, nature: 0.4 } },
  { city: "Amsterdam", country: "Pays-Bas", flag: "🇳🇱", description: "Canaux, musées et balades à vélo.", popularity: 9, tags: { culture: 0.9, food: 0.6, history: 0.8, architecture: 0.9, nightlife: 0.7, shopping: 0.6, family: 0.6 } },
  { city: "Cape Town", country: "Afrique du Sud", flag: "🇿🇦", description: "Montagne, littoral et aventures en plein air.", popularity: 10, tags: { beach: 0.8, nature: 1, adventure: 0.9, food: 0.7, culture: 0.7, nightlife: 0.5, budget: 0.6 } },
  { city: "Kyoto", country: "Japon", flag: "🇯🇵", description: "Temples, jardins et quartiers historiques.", popularity: 11, tags: { culture: 1, food: 0.7, history: 1, architecture: 0.9, nature: 0.8, family: 0.5 } },
  { city: "Istanbul", country: "Turquie", flag: "🇹🇷", description: "Histoire, bazars et rencontres entre continents.", popularity: 12, tags: { culture: 0.9, food: 0.9, history: 1, architecture: 0.9, shopping: 0.8, budget: 0.7, nightlife: 0.6 } },
  { city: "Bali", country: "Indonésie", flag: "🇮🇩", description: "Plages, rizières et bien-être.", popularity: 13, tags: { beach: 1, nature: 0.9, adventure: 0.7, culture: 0.7, food: 0.7, budget: 0.7, luxury: 0.7 } },
  { city: "Cairo", country: "Égypte", flag: "🇪🇬", description: "Sites antiques et portes du désert.", popularity: 14, tags: { culture: 0.9, history: 1, architecture: 0.8, adventure: 0.6, food: 0.7, budget: 0.8 } },
  { city: "Rio de Janeiro", country: "Brésil", flag: "🇧🇷", description: "Plages urbaines, musique et panoramas.", popularity: 15, tags: { beach: 1, nature: 0.8, adventure: 0.7, culture: 0.7, food: 0.8, nightlife: 0.9 } },
  { city: "Prague", country: "Tchéquie", flag: "🇨🇿", description: "Vieille ville, châteaux et cafés.", popularity: 16, tags: { culture: 0.8, food: 0.6, history: 0.9, architecture: 1, nightlife: 0.6, budget: 0.8 } },
  { city: "Athens", country: "Grèce", flag: "🇬🇷", description: "Vestiges antiques et cuisine méditerranéenne.", popularity: 17, tags: { culture: 0.9, food: 0.8, history: 1, architecture: 0.9, beach: 0.4, budget: 0.6 } },
  { city: "Dubai", country: "Émirats arabes unis", flag: "🇦🇪", description: "Architecture contemporaine, shopping et désert.", popularity: 18, tags: { luxury: 1, shopping: 1, architecture: 0.9, food: 0.8, adventure: 0.6, family: 0.7, nightlife: 0.7 } },
  { city: "London", country: "Royaume-Uni", flag: "🇬🇧", description: "Théâtre, musées et quartiers cosmopolites.", popularity: 19, tags: { culture: 1, food: 0.8, history: 0.8, architecture: 0.9, nightlife: 0.8, shopping: 0.9, family: 0.7 } },
  { city: "Mexico City", country: "Mexique", flag: "🇲🇽", description: "Cuisine, art et histoire préhispanique.", popularity: 20, tags: { culture: 0.9, food: 1, history: 0.9, architecture: 0.8, nightlife: 0.7, budget: 0.8, shopping: 0.6 } },
  { city: "Vancouver", country: "Canada", flag: "🇨🇦", description: "Nature, océan et activités de plein air.", popularity: 21, tags: { nature: 1, adventure: 0.8, beach: 0.5, food: 0.7, family: 0.7, luxury: 0.5 } },
  { city: "Hanoi", country: "Vietnam", flag: "🇻🇳", description: "Cuisine de rue et vieux quartiers animés.", popularity: 22, tags: { culture: 0.8, food: 1, history: 0.8, architecture: 0.7, budget: 0.9, adventure: 0.5 } },
  { city: "Sydney", country: "Australie", flag: "🇦🇺", description: "Plages, port et sorties en plein air.", popularity: 23, tags: { beach: 0.9, nature: 0.8, adventure: 0.7, food: 0.8, nightlife: 0.7, family: 0.8 } },
  { city: "Milan", country: "Italie", flag: "🇮🇹", description: "Design, mode et cuisine lombarde.", popularity: 24, tags: { culture: 0.8, food: 0.8, history: 0.6, architecture: 0.9, shopping: 1, luxury: 0.8, nightlife: 0.6 } },
  { city: "Fes", country: "Maroc", flag: "🇲🇦", description: "Médina ancienne, artisanat et traditions.", popularity: 25, tags: { culture: 1, food: 0.7, history: 1, architecture: 0.9, budget: 0.8 } },
  { city: "Essaouira", country: "Maroc", flag: "🇲🇦", description: "Bord de mer, médina et ambiance paisible.", popularity: 26, tags: { beach: 0.9, culture: 0.8, food: 0.8, history: 0.7, nature: 0.6, budget: 0.8 } },
  { city: "Queenstown", country: "Nouvelle-Zélande", flag: "🇳🇿", description: "Lacs, montagnes et activités d’aventure.", popularity: 27, tags: { nature: 1, adventure: 1, food: 0.6, luxury: 0.5, family: 0.5 } },
  { city: "Cancun", country: "Mexique", flag: "🇲🇽", description: "Plages, récifs et sites mayas à proximité.", popularity: 28, tags: { beach: 1, nature: 0.7, adventure: 0.6, history: 0.6, family: 0.8, luxury: 0.7 } },
  { city: "Vienna", country: "Autriche", flag: "🇦🇹", description: "Musique classique, palais et cafés.", popularity: 29, tags: { culture: 1, food: 0.7, history: 0.9, architecture: 1, family: 0.6, luxury: 0.6 } },
  { city: "Zanzibar", country: "Tanzanie", flag: "🇹🇿", description: "Plages tropicales, épices et patrimoine swahili.", popularity: 30, tags: { beach: 1, nature: 0.8, adventure: 0.6, culture: 0.7, food: 0.7, budget: 0.7 } },
  { city: "Seoul", country: "Corée du Sud", flag: "🇰🇷", description: "Culture pop, palais et cuisine coréenne.", popularity: 31, tags: { culture: 0.9, food: 0.9, history: 0.7, architecture: 0.8, nightlife: 0.9, shopping: 0.9 } },
  { city: "Buenos Aires", country: "Argentine", flag: "🇦🇷", description: "Tango, cafés et architecture européenne.", popularity: 32, tags: { culture: 0.9, food: 0.9, history: 0.7, architecture: 0.8, nightlife: 0.8, budget: 0.7 } },
  { city: "Singapore", country: "Singapour", flag: "🇸🇬", description: "Cuisine, jardins futuristes et quartiers culturels.", popularity: 33, tags: { culture: 0.8, food: 1, architecture: 0.9, shopping: 0.9, family: 0.8, luxury: 0.7 } },
  { city: "Budapest", country: "Hongrie", flag: "🇭🇺", description: "Bains thermaux, architecture et soirées.", popularity: 34, tags: { culture: 0.8, food: 0.7, history: 0.8, architecture: 0.9, nightlife: 0.8, budget: 0.8 } },
  { city: "Nairobi", country: "Kenya", flag: "🇰🇪", description: "Nature, culture urbaine et safaris accessibles.", popularity: 35, tags: { nature: 0.9, adventure: 0.9, culture: 0.7, food: 0.6, budget: 0.7 } },
  { city: "Nice", country: "France", flag: "🇫🇷", description: "Riviera, mer et villages de l’arrière-pays.", popularity: 36, tags: { beach: 0.9, culture: 0.7, food: 0.8, nature: 0.7, luxury: 0.6, family: 0.7 } },
];

export function normalizeCity(city: string): string {
  return city
    .normalize("NFD")
    .replace(/\p{Diacritic}/gu, "")
    .trim()
    .toLocaleLowerCase();
}
