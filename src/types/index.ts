export type ProductCategory =
  | "dresses"
  | "bags"
  | "2-piece sets"
  | "bikini sets"
  | "tops"
  | "rompers"
  | "trousers"
  | "jumpsuits"
  | "shorts";

export interface Product {
  id: string;
  name: string;
  description: string;
  price: number;
  category: ProductCategory;
  images: string[];
  sizes?: string[];
  colors?: string[];
  inStock: boolean;
  stockCount: number;
  featured: boolean;
  isNewArrival?: boolean;
  createdAt: Date;
}

export interface CartItem {
  product: Product;
  quantity: number;
  selectedSize?: string;
  selectedColor?: string;
}

export interface OrderItem {
  productId: string;
  productName: string;
  quantity: number;
  price: number;
  size?: string;
  color?: string;
}

export interface Order {
  id: string;
  customerName?: string;
  customerEmail?: string;
  customerPhone?: string;
  customerAddress: string;
  paymentMethod: string;
  items: OrderItem[]; // ✅ FIXED: Changed from CartItem[] to OrderItem[]
  totalAmount: number;
  status: "pending" | "paid" | "packed" | "dispatched";
  createdAt: Date;
  notes?: string;
}

export interface User {
  uid: string;
  email: string;
  role: "admin" | "customer";
  name?: string;
  phone?: string;
}
