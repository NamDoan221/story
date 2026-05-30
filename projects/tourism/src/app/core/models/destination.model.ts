export type DestinationType = 'beach' | 'mountain' | 'city' | 'cultural' | 'nature' | 'island';
export type Region = 'north' | 'central' | 'south';
export type LocalizedText = { vi: string; en: string };
export type ActivityCategory = 'sightseeing' | 'food' | 'adventure' | 'relaxation' | 'culture' | 'shopping' | 'transport';
export type TimeOfDay = 'morning' | 'afternoon' | 'evening' | 'anytime';
export type DataSourceType = 'manual' | 'publicSource' | 'vendor' | 'userReport';
export type TravelParty = 'solo' | 'couple' | 'family' | 'group';
export type TravelStyle = 'budget' | 'mid' | 'comfort' | 'luxury' | 'adventure' | 'relax' | 'food' | 'culture' | 'nature';
export type ServiceCategory = 'tour' | 'stay' | 'transport' | 'guide' | 'ticket';

export interface DataSource {
  type: DataSourceType;
  label: LocalizedText;
  url?: string;
}

export interface DataConfidence {
  score: number;
  lastUpdated: string;
  source: DataSource;
  note: LocalizedText;
}

export interface CostBreakdown {
  entrance?: { min: number; max: number };
  foodPerDay?: { min: number; max: number };
  transportLocal?: { min: number; max: number };
  stayPerNight?: { min: number; max: number };
}

export interface Seasonality {
  bestMonths: number[];
  avoidMonths?: number[];
  note: LocalizedText;
}

export interface BookingOption {
  id: string;
  label: LocalizedText;
  category: ServiceCategory;
  priceFrom: number;
  provider: string;
  url?: string;
  sponsored?: boolean;
}

export interface Activity {
  id: string;
  destinationId: string;
  title: LocalizedText;
  category: ActivityCategory;
  duration: LocalizedText;
  estimatedCost: { min: number; max: number };
  description: LocalizedText;
  imageUrl?: string;
  bestTimeOfDay?: TimeOfDay;
  serviceId?: string;
  confidence: DataConfidence;
}

export interface Destination {
  id: string;
  slug: string;
  name: LocalizedText;
  region: Region;
  type: DestinationType[];
  description: LocalizedText;
  excerpt: LocalizedText;
  coverImage: string;
  images: string[];
  bestMonths: number[];
  rating: number;
  reviewCount: number;
  tags: string[];
  highlights: LocalizedText[];
  coordinates: { lat: number; lng: number };
  province: string;
  travelTime: LocalizedText;
  budget: { min: number; max: number };
  confidence?: DataConfidence;
  estimatedCosts?: CostBreakdown;
  suitableFor?: TravelParty[];
  travelStyles?: TravelStyle[];
  seasonality?: Seasonality;
  bookingOptions?: BookingOption[];
  activities?: Activity[];
}

export interface Review {
  id: string;
  destinationId: string;
  author: string;
  avatar: string;
  rating: number;
  content: string;
  date: string;
  helpful: number;
}

export interface TravelService {
  id: string;
  destinationId: string;
  category: ServiceCategory;
  title: LocalizedText;
  provider: string;
  priceFrom: number;
  rating: number;
  responseTime: LocalizedText;
  description: LocalizedText;
  trust: DataConfidence;
  sponsored?: boolean;
}

export interface UserReport {
  id: string;
  destinationId: string;
  field: 'price' | 'openingHours' | 'closed' | 'crowd' | 'tip' | 'other';
  message: string;
  contact?: string;
  createdAt: string;
  status: 'pending' | 'reviewed';
}

export interface TripPreferences {
  region?: Region | 'any';
  scenery?: DestinationType;
  activity?: TravelStyle;
  budgetTier?: 'budget' | 'mid' | 'comfort' | 'luxury';
  budgetVnd?: number;
  month?: number;
  days?: number;
  party?: TravelParty;
  priority?: TravelStyle;
}

export interface DestinationRecommendation {
  destination: Destination;
  score: number;
  reasons: LocalizedText[];
  cautions: LocalizedText[];
  estimatedTripCost: { min: number; max: number };
}

export interface ActivityDay {
  date: string;
  activities: Activity[];
}

export interface ItineraryDay {
  date: string;
  activities: Activity[];
  warnings: LocalizedText[];
  estimatedCost: { min: number; max: number };
}

export interface ItineraryPlan {
  id: string;
  days: ItineraryDay[];
  createdAt: string;
  source: 'manual' | 'recommendation';
}
