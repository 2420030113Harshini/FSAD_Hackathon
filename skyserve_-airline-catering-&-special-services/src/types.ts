export interface User {
  id: number;
  email: string;
  name: string;
  role: 'passenger' | 'admin';
  points?: number;
}

export interface Meal {
  id: number;
  name: string;
  description: string;
  price: number;
  category: string;
  image_url: string;
  calories: number;
  ingredients: string; // JSON string
  protein: number;
  carbs: number;
  fat: number;
  cuisine: string;
}

export interface Service {
  id: number;
  name: string;
  description: string;
  price: number;
}

export interface Flight {
  id: number;
  flight_number: string;
  origin: string;
  destination: string;
  departure_time: string;
}

export interface Booking {
  id: number;
  user_id: number;
  flight_id: number;
  meal_id: number | null;
  service_ids: string; // JSON string
  status: string;
  created_at: string;
  flight_number?: string;
  origin?: string;
  destination?: string;
  meal_name?: string;
  user_name?: string;
}
