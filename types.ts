
export enum Species {
  DOG = 'Perro',
  CAT = 'Gato',
  OTHER = 'Otro',
}

export enum Sex {
  MALE = 'Macho',
  FEMALE = 'Hembra',
  UNKNOWN = 'Desconocido',
}

export enum ActivityLevel {
  LOW = 'Bajo',
  MODERATE = 'Moderado',
  HIGH = 'Alto',
}

export enum BodyCondition {
  UNDERWEIGHT = 'Bajo peso',
  IDEAL = 'Ideal',
  OVERWEIGHT = 'Sobrepeso',
  OBESE = 'Obeso',
}

export interface Pet {
  id: string;
  name: string;
  species: Species;
  breed: string;
  age: number; // in years
  weight: number; // in kg
  sex: Sex;
  isSterilized: boolean;
  activityLevel: ActivityLevel;
  bodyCondition: BodyCondition;
  healthStatus: string; // e.g., "Good", "Chronic kidney disease"
  profileImageUrl?: string;
}

export interface Vaccine {
  name: string;
  date: string; // YYYY-MM-DD
  nextDueDate: string; // YYYY-MM-DD
}

export interface Deworming {
  type: string; // e.g., "Internal", "External"
  date: string; // YYYY-MM-DD
  nextDueDate: string; // YYYY-MM-DD
}

export interface Pathology {
  name: string;
  diagnosisDate: string; // YYYY-MM-DD
  treatment: string;
  notes?: string;
}

export interface Allergy {
  name: string;
  reaction: string;
  notes?: string;
}

export interface HealthRecord {
  id: string;
  petId: string;
  type: 'Vaccine' | 'Deworming' | 'Pathology' | 'Allergy' | 'Appointment' | 'Other';
  date: string; // YYYY-MM-DD
  description: string;
  details?: Vaccine | Deworming | Pathology | Allergy | Appointment;
  veterinarian?: string;
}

export interface Appointment {
  id: string;
  petId: string;
  date: string; // YYYY-MM-DD
  time: string; // HH:MM
  reason: string;
  veterinarian?: string;
  notes?: string;
  // New fields for advanced clinical data
  weightAtVisit?: number;
  analyticalResults?: string; // Information from blood work, etc.
  diagnosis?: string;
}

export interface FoodItem {
  name: string;
  type: 'Pienso' | 'Comida húmeda' | 'Casera' | 'Snack';
  brand?: string;
  composition?: string; // e.g., "30% protein, 15% fat"
  caloriesPerUnit?: number; // e.g., per 100g
}

export interface NutritionLogEntry {
  id: string;
  petId: string;
  date: string; // YYYY-MM-DD
  mealType: string; // e.g., "Desayuno", "Cena", "Snack"
  food: FoodItem;
  amount: number; // in grams or units
  totalCalories?: number;
}

export interface DailyRoutine {
  id: string;
  petId: string;
  date: string; // YYYY-MM-DD
  description: string; // e.g., "Alimentación", "Medicación", "Descanso"
  time: string; // HH:MM
  completed: boolean;
}

export interface LatLng {
  latitude: number;
  longitude: number;
}

export interface WalkEntry {
  id: string;
  petId: string;
  date: string; // YYYY-MM-DD
  startTime: string; // HH:MM
  endTime: string; // HH:MM
  durationMinutes: number;
  distanceKm: number;
  route: LatLng[];
  notes?: string;
}

export interface RiskZone {
  id: string;
  name: string;
  center: LatLng;
  radiusKm: number;
  riskType: 'Garrapatas' | 'Pulgas' | 'Leishmaniosis' | 'Otro';
  seasonalInfo?: string; // e.g., "Verano", "Todo el año"
  recommendations?: string[];
}

export interface ChatMessage {
  id: string;
  sender: 'user' | 'gemini';
  text: string;
  timestamp: string;
}
