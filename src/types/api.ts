export interface User {
  id: number;
  first_name: string;
  last_name: string;
  username: string;
  email: string;
  phone: string;
  address: string;
  image?: string;
  balance?: number;
  is_client: boolean;
  is_staff_member: boolean;
}

export interface WastePickup {
  id: number;
  client: User;
  pickup_address: string;
  waste_type: 'DOMESTIC' | 'COMMERCIAL' | 'HAZARDOUS' | 'RECYCLABLE';
  notes?: string;
  scheduled_date: string;
  assigned_staff?: User;
  status: 'PENDING' | 'COMPLETED' | 'MISSED';
  date_requested: string;
}

export interface Payment {
  id: number;
  client: User;
  amount: string;
  date_paid: string;
  payment_method: 'ONLINE' | 'CASH';
  transaction_ref?: string;
  receipt_image?: string;
  is_confirmed: boolean;
}

export interface Message {
  id: number;
  sender: User;
  receiver: number;
  content: string;
  timestamp: string;
}

export interface CreateWastePickup {
  pickup_address: string;
  waste_type: 'DOMESTIC' | 'COMMERCIAL' | 'HAZARDOUS' | 'RECYCLABLE';
  notes?: string;
  scheduled_date: string;
}

export interface CreatePayment {
  amount: string;
  payment_method: 'ONLINE' | 'CASH';
  transaction_ref?: string;
  receipt_image?: File;
}

export interface CreateMessage {
  receiver: number;
  content: string;
}

export interface PaymentInitiate {
  email: string;
  amount: string;
}

export interface PaymentResponse {
  authorization_url: string;
  access_code: string;
  reference: string;
}