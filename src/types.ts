export type ProductType = 'original' | 'compatible';

export interface PrinterModel {
  id: string;
  name: string;
  brand: string;
}

export interface Product {
  id: string;
  oemCode: string;
  name: string;
  type: ProductType;
  brand: string;
  description: string;
  compatiblePrinters: string[]; // IDs of PrinterModel
  price: number;
  stock: number;
  minThreshold: number;
  location: string;
  supplierId: string;
  lastUpdate: string;
}

export interface StockMovement {
  id: string;
  productId: string;
  type: 'in' | 'out' | 'adjustment' | 'return';
  quantity: number;
  pricePerUnit: number;
  userId: string;
  timestamp: string;
  notes?: string;
  fromLocation?: string;
  toLocation?: string;
}

export interface Client {
  id: string;
  name: string;
  vatNumber: string;
  email: string;
  phone: string;
  address: string;
  priceListId?: string;
  lastPurchaseDate?: string;
}

export interface Supplier {
  id: string;
  name: string;
  vatNumber: string;
  contactName: string;
  email: string;
  phone: string;
  averageDeliveryDays: number;
}

export interface Payment {
  id: string;
  clientId?: string;
  supplierId?: string;
  amount: number;
  dueDate: string;
  status: 'pending' | 'paid' | 'overdue';
  type: 'incoming' | 'outgoing';
  description: string;
}

export interface AgendaEvent {
  id: string;
  title: string;
  description: string;
  date: string;
  type: 'delivery' | 'reminder' | 'appointment';
}

export interface Settings {
  companyName: string;
  vatNumber: string;
  logoUrl?: string;
  theme: 'light' | 'dark';
}
