export interface ItineraryRequest {
  destination: string;
  duration: number;
  interests: string[];
  pace: string;
  budget: string;
  startTime: string;
  endTime: string;
}

export interface Activity {
  time: string;
  poiName: string;
  description: string;
  type: 'activity' | 'travel' | 'meal';
  latitude: number;
  longitude: number;
  durationText?: string;
  distanceText?: string;
  modeOfTransport?: string;
}

export interface DayPlan {
  day: number;
  theme: string;
  startTime: string;
  endTime: string;
  activities: Activity[];
}

export interface LocalInsightDetail {
    title: string;
    description: string;
}

export interface LocalInsights {
    oneDistrictOneProduct: LocalInsightDetail;
    mustVisitPlace: LocalInsightDetail;
    localHighlight: LocalInsightDetail;
    mustTryFood: LocalInsightDetail;
    uniqueFood: LocalInsightDetail;
    localEventsFestivals: LocalInsightDetail;
    cultureAndTraditions: LocalInsightDetail;
    artAndCrafts: LocalInsightDetail;
}


export interface Itinerary {
  destination: string;
  duration: number;
  itinerary: DayPlan[];
  localInsights: LocalInsights;
}