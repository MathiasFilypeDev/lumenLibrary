export type BookCategory =
  | 'Tecnologia'
  | 'Ficção'
  | 'Desenvolvimento Pessoal'
  | 'Acadêmico';

export type CategoryFilter = 'Todos' | BookCategory;

export interface UserProfile {
  uid: string;
  name: string;
  email: string;
  createdAt: number; // epoch ms (mapeado para Timestamp no Firestore)
}

export interface CartItem {
  id: string; // itemId em users/{userId}/cartItems/{itemId}
  bookId: string;
  title: string;
  price: number;
  coverUrl: string;
  quantity: number;
}

export interface Book {
  id: string; // bookId em books/{bookId}
  title: string;
  author: string;
  category: BookCategory;
  price: number;
  description: string;
  coverUrl: string;
  stock: number;
  isFeatured: boolean;
}

export interface OrderItem {
  bookId: string;
  title: string;
  price: number;
  coverUrl: string;
  quantity: number;
  subtotal: number;
}

export type PaymentStatus = 'approved' | 'declined' | 'pending';
export type PaymentMethod = 'credit_card' | 'pix' | 'gateway';

export interface Order {
  id: string; // orderId em orders/{orderId}
  userId: string;
  items: OrderItem[];
  totalAmount: number;
  paymentStatus: PaymentStatus;
  paymentMethod?: PaymentMethod;
  paymentId: string;
  createdAt: number;
}

export interface SupportChatMeta {
  userId: string;
  updatedAt: number;
}

export interface ChatMessage {
  id: string; // messageId em supportChats/{userId}/messages/{messageId}
  sender: 'user' | 'ai';
  text: string;
  createdAt: number;
  recommendedBookIds?: string[];
}

export interface AppFeedback {
  id: string; // feedbackId em appFeedback/{feedbackId}
  userId: string;
  userName: string;
  rating: number; // 1 a 5
  comment: string;
  createdAt: number;
}

export type AppScreen =
  | 'auth'
  | 'catalog'
  | 'details'
  | 'cart'
  | 'checkout'
  | 'chat'
  | 'feedback';
