export interface Product {
  id: string;
  name: string;
  description: string;
  pricePerKg: number;
  minOrderKg: number;
  image: string;
  vendorId: string;
  vendorName: string;
  rating: number;
}

export interface Vendor {
  id: string;
  name: string;
  location: string;
  specialty: string;
}

export interface Order {
  id: string;
  productId: string;
  quantityKg: number;
  totalPrice: number;
  status: 'pending' | 'confirmed' | 'delivered';
  date: string;
}

export interface ForecastData {
  date: string;
  predictedDemand: number;
  reason: string;
}

export interface Supplier {
  id: string;
  name: string;
  type: 'hog' | 'charcoal' | 'spices';
  contact: string;
}
