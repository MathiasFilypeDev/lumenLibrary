import {
  createUserWithEmailAndPassword,
  onAuthStateChanged,
  signInWithEmailAndPassword,
  signOut,
  updateProfile,
} from 'firebase/auth';
import {
  addDoc,
  collection,
  deleteDoc,
  doc,
  getDoc,
  getDocs,
  onSnapshot,
  orderBy,
  query,
  runTransaction,
  setDoc,
  Timestamp,
  where,
  writeBatch,
} from 'firebase/firestore';
import { SEED_BOOKS } from '../data/seedBooks';
import { auth, db, isFirebaseConfigured } from '../lib/firebase';
import {
  AppFeedback,
  Book,
  CartItem,
  ChatMessage,
  Order,
  OrderItem,
  PaymentMethod,
  UserProfile,
} from '../types/models';
import { generateId } from '../utils/formatters';

type Listener = () => void;

const STORAGE_KEYS = {
  users: 'lumen_users_v1',
  sessionUid: 'lumen_session_uid_v1',
  books: 'lumen_books_v1',
  carts: 'lumen_carts_v1',
  orders: 'lumen_orders_v1',
  chats: 'lumen_chats_v1',
  feedbacks: 'lumen_feedbacks_v1',
};

interface StoredLocalUser extends UserProfile {
  password: string;
}

const listeners = new Map<string, Set<Listener>>();

function emit(channel: string): void {
  listeners.get(channel)?.forEach((fn) => fn());
}

function subscribeChannel(channel: string, fn: Listener): () => void {
  if (!listeners.has(channel)) {
    listeners.set(channel, new Set());
  }
  listeners.get(channel)!.add(fn);
  return () => {
    listeners.get(channel)?.delete(fn);
  };
}

function readJson<T>(key: string, fallback: T): T {
  try {
    const raw = localStorage.getItem(key);
    if (!raw) return fallback;
    return JSON.parse(raw) as T;
  } catch {
    return fallback;
  }
}

function writeJson<T>(key: string, data: T): void {
  localStorage.setItem(key, JSON.stringify(data));
}

function delay(ms = 320): Promise<void> {
  return new Promise((resolve) => setTimeout(resolve, ms));
}

function ensureLocalSeed(): void {
  const existingBooks = readJson<Book[]>(STORAGE_KEYS.books, []);
  if (existingBooks.length === 0) {
    writeJson(STORAGE_KEYS.books, SEED_BOOKS);
  }

  const existingUsers = readJson<Record<string, StoredLocalUser>>(STORAGE_KEYS.users, {});
  if (Object.keys(existingUsers).length === 0) {
    const demoUid = 'demo-user-focus';
    existingUsers[demoUid] = {
      uid: demoUid,
      name: 'Ana Carolina Silva',
      email: 'leitor@lumenlivros.com.br',
      password: '123456',
      createdAt: Date.now() - 86400000 * 3,
    };
    writeJson(STORAGE_KEYS.users, existingUsers);
  }

  const existingFeedbacks = readJson<AppFeedback[]>(STORAGE_KEYS.feedbacks, []);
  if (existingFeedbacks.length === 0) {
    writeJson<AppFeedback[]>(STORAGE_KEYS.feedbacks, [
      {
        id: 'fb-seed-1',
        userId: 'seed-reader-1',
        userName: 'Marcos Vinícius',
        rating: 5,
        comment:
          'Navegação super limpa no celular e o atendimento IA recomendou exatamente o livro de arquitetura que eu precisava.',
        createdAt: Date.now() - 3600000 * 18,
      },
      {
        id: 'fb-seed-2',
        userId: 'seed-reader-2',
        userName: 'Juliana Ferreira',
        rating: 5,
        comment:
          'Checkout rápido com Pix e busca instantânea por autor funcionando muito bem.',
        createdAt: Date.now() - 3600000 * 5,
      },
    ]);
  }
}

function mapFirebaseAuthError(err: unknown): string {
  const code = (err as { code?: string })?.code ?? '';
  switch (code) {
    case 'auth/invalid-email':
      return 'O e-mail informado não tem um formato válido.';
    case 'auth/user-not-found':
    case 'auth/wrong-password':
    case 'auth/invalid-credential':
      return 'E-mail ou senha incorretos. Verifique seus dados e tente novamente.';
    case 'auth/email-already-in-use':
      return 'Já existe uma conta cadastrada com este e-mail.';
    case 'auth/weak-password':
      return 'A senha deve ter pelo menos 6 caracteres.';
    case 'auth/too-many-requests':
      return 'Muitas tentativas seguidas. Aguarde alguns instantes e tente novamente.';
    default:
      return (err as Error)?.message || 'Não foi possível concluir a autenticação.';
  }
}

function toEpochMs(value: unknown): number {
  if (typeof value === 'number') return value;
  if (value && typeof (value as { toMillis?: () => number }).toMillis === 'function') {
    return (value as { toMillis: () => number }).toMillis();
  }
  return Date.now();
}

export const dataService = {
  isCloudMode(): boolean {
    return isFirebaseConfigured;
  },

  // ---------------------------------------------------------------------------
  // AUTENTICAÇÃO & PERFIL (users/{userId})
  // ---------------------------------------------------------------------------
  subscribeAuth(callback: (user: UserProfile | null) => void): () => void {
    if (isFirebaseConfigured && auth && db) {
      return onAuthStateChanged(auth, async (fbUser) => {
        if (!fbUser) {
          callback(null);
          return;
        }
        try {
          const snap = await getDoc(doc(db!, 'users', fbUser.uid));
          if (snap.exists()) {
            const data = snap.data();
            callback({
              uid: fbUser.uid,
              name: String(data.name || fbUser.displayName || 'Leitor'),
              email: String(data.email || fbUser.email || ''),
              createdAt: toEpochMs(data.createdAt),
            });
          } else {
            const fallbackProfile: UserProfile = {
              uid: fbUser.uid,
              name: fbUser.displayName || 'Leitor',
              email: fbUser.email || '',
              createdAt: Date.now(),
            };
            await setDoc(doc(db!, 'users', fbUser.uid), {
              name: fallbackProfile.name,
              email: fallbackProfile.email,
              createdAt: Timestamp.fromMillis(fallbackProfile.createdAt),
            });
            callback(fallbackProfile);
          }
        } catch {
          callback({
            uid: fbUser.uid,
            name: fbUser.displayName || 'Leitor',
            email: fbUser.email || '',
            createdAt: Date.now(),
          });
        }
      });
    }

    ensureLocalSeed();
    const notify = () => {
      const uid = localStorage.getItem(STORAGE_KEYS.sessionUid);
      if (!uid) {
        callback(null);
        return;
      }
      const users = readJson<Record<string, StoredLocalUser>>(STORAGE_KEYS.users, {});
      const found = users[uid];
      if (!found) {
        callback(null);
        return;
      }
      callback({
        uid: found.uid,
        name: found.name,
        email: found.email,
        createdAt: found.createdAt,
      });
    };
    notify();
    return subscribeChannel('auth', notify);
  },

  async signUp(name: string, email: string, password: string): Promise<UserProfile> {
    const cleanName = name.trim();
    const cleanEmail = email.trim().toLowerCase();

    if (cleanName.length < 2) {
      throw new Error('Informe seu nome completo para criar a conta.');
    }
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(cleanEmail)) {
      throw new Error('Informe um endereço de e-mail válido.');
    }
    if (password.length < 6) {
      throw new Error('A senha precisa ter no mínimo 6 caracteres.');
    }

    if (isFirebaseConfigured && auth && db) {
      try {
        const cred = await createUserWithEmailAndPassword(auth, cleanEmail, password);
        await updateProfile(cred.user, { displayName: cleanName });
        const now = Date.now();
        await setDoc(doc(db, 'users', cred.user.uid), {
          name: cleanName,
          email: cleanEmail,
          createdAt: Timestamp.fromMillis(now),
        });
        return { uid: cred.user.uid, name: cleanName, email: cleanEmail, createdAt: now };
      } catch (err) {
        throw new Error(mapFirebaseAuthError(err));
      }
    }

    await delay(420);
    ensureLocalSeed();
    const users = readJson<Record<string, StoredLocalUser>>(STORAGE_KEYS.users, {});
    const duplicate = Object.values(users).find((u) => u.email === cleanEmail);
    if (duplicate) {
      throw new Error('Já existe uma conta cadastrada com este e-mail.');
    }

    const uid = generateId('USR').toLowerCase();
    const newUser: StoredLocalUser = {
      uid,
      name: cleanName,
      email: cleanEmail,
      password,
      createdAt: Date.now(),
    };
    users[uid] = newUser;
    writeJson(STORAGE_KEYS.users, users);
    localStorage.setItem(STORAGE_KEYS.sessionUid, uid);
    emit('auth');
    return {
      uid: newUser.uid,
      name: newUser.name,
      email: newUser.email,
      createdAt: newUser.createdAt,
    };
  },

  async signIn(email: string, password: string): Promise<UserProfile> {
    const cleanEmail = email.trim().toLowerCase();
    if (!cleanEmail || !password) {
      throw new Error('Preencha e-mail e senha para entrar.');
    }

    if (isFirebaseConfigured && auth && db) {
      try {
        const cred = await signInWithEmailAndPassword(auth, cleanEmail, password);
        const snap = await getDoc(doc(db, 'users', cred.user.uid));
        const data = snap.data();
        return {
          uid: cred.user.uid,
          name: String(data?.name || cred.user.displayName || 'Leitor'),
          email: String(data?.email || cred.user.email || cleanEmail),
          createdAt: toEpochMs(data?.createdAt),
        };
      } catch (err) {
        throw new Error(mapFirebaseAuthError(err));
      }
    }

    await delay(380);
    ensureLocalSeed();
    const users = readJson<Record<string, StoredLocalUser>>(STORAGE_KEYS.users, {});
    const found = Object.values(users).find(
      (u) => u.email === cleanEmail && u.password === password
    );
    if (!found) {
      throw new Error('E-mail ou senha incorretos. Verifique seus dados e tente novamente.');
    }
    localStorage.setItem(STORAGE_KEYS.sessionUid, found.uid);
    emit('auth');
    return {
      uid: found.uid,
      name: found.name,
      email: found.email,
      createdAt: found.createdAt,
    };
  },

  async logout(): Promise<void> {
    if (isFirebaseConfigured && auth) {
      await signOut(auth);
      return;
    }
    localStorage.removeItem(STORAGE_KEYS.sessionUid);
    emit('auth');
  },

  // ---------------------------------------------------------------------------
  // CATÁLOGO DE LIVROS (books/{bookId})
  // ---------------------------------------------------------------------------
  subscribeBooks(callback: (books: Book[]) => void): () => void {
    if (isFirebaseConfigured && db) {
      const booksRef = collection(db, 'books');
      // Garante seed inicial se a coleção estiver vazia
      getDocs(booksRef).then(async (snapshot) => {
        if (snapshot.empty) {
          const batch = writeBatch(db!);
          for (const book of SEED_BOOKS) {
            const { id, ...payload } = book;
            batch.set(doc(db!, 'books', id), payload);
          }
          await batch.commit();
        }
      });

      return onSnapshot(booksRef, (snapshot) => {
        const list: Book[] = snapshot.docs.map((d) => {
          const data = d.data();
          return {
            id: d.id,
            title: String(data.title || ''),
            author: String(data.author || ''),
            category: data.category as Book['category'],
            price: Number(data.price || 0),
            description: String(data.description || ''),
            coverUrl: String(data.coverUrl || ''),
            stock: Number(data.stock ?? 0),
            isFeatured: Boolean(data.isFeatured),
          };
        });
        callback(list);
      });
    }

    ensureLocalSeed();
    const notify = () => {
      callback(readJson<Book[]>(STORAGE_KEYS.books, SEED_BOOKS));
    };
    notify();
    return subscribeChannel('books', notify);
  },

  // ---------------------------------------------------------------------------
  // CARRINHO DE COMPRAS (users/{userId}/cartItems/{itemId})
  // ---------------------------------------------------------------------------
  subscribeCart(userId: string, callback: (items: CartItem[]) => void): () => void {
    if (isFirebaseConfigured && db) {
      const cartRef = collection(db, 'users', userId, 'cartItems');
      return onSnapshot(cartRef, (snapshot) => {
        const items: CartItem[] = snapshot.docs.map((d) => {
          const data = d.data();
          return {
            id: d.id,
            bookId: String(data.bookId),
            title: String(data.title),
            price: Number(data.price),
            coverUrl: String(data.coverUrl),
            quantity: Number(data.quantity),
          };
        });
        callback(items);
      });
    }

    const notify = () => {
      const allCarts = readJson<Record<string, CartItem[]>>(STORAGE_KEYS.carts, {});
      callback(allCarts[userId] || []);
    };
    notify();
    return subscribeChannel(`cart:${userId}`, notify);
  },

  async addToCart(userId: string, book: Book, quantityToAdd = 1): Promise<void> {
    if (book.stock <= 0) {
      throw new Error('Este livro está temporariamente esgotado.');
    }

    if (isFirebaseConfigured && db) {
      const itemRef = doc(db, 'users', userId, 'cartItems', book.id);
      await runTransaction(db, async (tx) => {
        const existingSnap = await tx.get(itemRef);
        const currentQty = existingSnap.exists()
          ? Number(existingSnap.data().quantity || 0)
          : 0;
        const nextQty = currentQty + quantityToAdd;
        if (nextQty > book.stock) {
          throw new Error(
            `Quantidade excede o estoque disponível (${book.stock} unidade${
              book.stock === 1 ? '' : 's'
            }).`
          );
        }
        tx.set(itemRef, {
          bookId: book.id,
          title: book.title,
          price: book.price,
          coverUrl: book.coverUrl,
          quantity: nextQty,
        });
      });
      return;
    }

    await delay(220);
    const allCarts = readJson<Record<string, CartItem[]>>(STORAGE_KEYS.carts, {});
    const userCart = [...(allCarts[userId] || [])];
    const index = userCart.findIndex((i) => i.bookId === book.id);

    if (index >= 0) {
      const nextQty = userCart[index].quantity + quantityToAdd;
      if (nextQty > book.stock) {
        throw new Error(
          `Estoque máximo atingido: apenas ${book.stock} unidade${
            book.stock === 1 ? '' : 's'
          } disponível.`
        );
      }
      userCart[index] = { ...userCart[index], quantity: nextQty };
    } else {
      if (quantityToAdd > book.stock) {
        throw new Error(`Apenas ${book.stock} unidade(s) em estoque.`);
      }
      userCart.push({
        id: book.id,
        bookId: book.id,
        title: book.title,
        price: book.price,
        coverUrl: book.coverUrl,
        quantity: quantityToAdd,
      });
    }

    allCarts[userId] = userCart;
    writeJson(STORAGE_KEYS.carts, allCarts);
    emit(`cart:${userId}`);
  },

  async updateCartQuantity(
    userId: string,
    itemId: string,
    nextQuantity: number,
    maxStock?: number
  ): Promise<void> {
    if (nextQuantity <= 0) {
      await this.removeFromCart(userId, itemId);
      return;
    }
    if (typeof maxStock === 'number' && nextQuantity > maxStock) {
      throw new Error(`Limite de estoque: ${maxStock} unidade(s) disponíveis.`);
    }

    if (isFirebaseConfigured && db) {
      await setDoc(
        doc(db, 'users', userId, 'cartItems', itemId),
        { quantity: nextQuantity },
        { merge: true }
      );
      return;
    }

    const allCarts = readJson<Record<string, CartItem[]>>(STORAGE_KEYS.carts, {});
    const userCart = (allCarts[userId] || []).map((item) =>
      item.id === itemId ? { ...item, quantity: nextQuantity } : item
    );
    allCarts[userId] = userCart;
    writeJson(STORAGE_KEYS.carts, allCarts);
    emit(`cart:${userId}`);
  },

  async removeFromCart(userId: string, itemId: string): Promise<void> {
    if (isFirebaseConfigured && db) {
      await deleteDoc(doc(db, 'users', userId, 'cartItems', itemId));
      return;
    }

    const allCarts = readJson<Record<string, CartItem[]>>(STORAGE_KEYS.carts, {});
    allCarts[userId] = (allCarts[userId] || []).filter((item) => item.id !== itemId);
    writeJson(STORAGE_KEYS.carts, allCarts);
    emit(`cart:${userId}`);
  },

  // ---------------------------------------------------------------------------
  // PEDIDOS & CHECKOUT (orders/{orderId})
  // ---------------------------------------------------------------------------
  subscribeUserOrders(userId: string, callback: (orders: Order[]) => void): () => void {
    if (isFirebaseConfigured && db) {
      const q = query(collection(db, 'orders'), where('userId', '==', userId));
      return onSnapshot(q, (snapshot) => {
        const list: Order[] = snapshot.docs
          .map((d) => {
            const data = d.data();
            return {
              id: d.id,
              userId: String(data.userId),
              items: (data.items as OrderItem[]) || [],
              totalAmount: Number(data.totalAmount || 0),
              paymentStatus: data.paymentStatus as Order['paymentStatus'],
              paymentMethod: data.paymentMethod as PaymentMethod | undefined,
              paymentId: String(data.paymentId || ''),
              createdAt: toEpochMs(data.createdAt),
            };
          })
          .sort((a, b) => b.createdAt - a.createdAt);
        callback(list);
      });
    }

    const notify = () => {
      const allOrders = readJson<Order[]>(STORAGE_KEYS.orders, []);
      callback(
        allOrders
          .filter((o) => o.userId === userId)
          .sort((a, b) => b.createdAt - a.createdAt)
      );
    };
    notify();
    return subscribeChannel(`orders:${userId}`, notify);
  },

  async processCheckout(params: {
    userId: string;
    cartItems: CartItem[];
    paymentMethod: PaymentMethod;
    simulateOutcome: 'approve' | 'decline';
  }): Promise<Order> {
    const { userId, cartItems, paymentMethod, simulateOutcome } = params;
    if (cartItems.length === 0) {
      throw new Error('Seu carrinho está vazio.');
    }

    const totalAmount = cartItems.reduce(
      (sum, item) => sum + item.price * item.quantity,
      0
    );
    const paymentId = generateId('TXN');

    if (simulateOutcome === 'decline') {
      await delay(950);
      throw new Error(
        `Pagamento recusado pelo gateway (código ${paymentId}). Seus itens foram mantidos no carrinho para você tentar novamente.`
      );
    }

    const orderItems: OrderItem[] = cartItems.map((item) => ({
      bookId: item.bookId,
      title: item.title,
      price: item.price,
      coverUrl: item.coverUrl,
      quantity: item.quantity,
      subtotal: Number((item.price * item.quantity).toFixed(2)),
    }));

    if (isFirebaseConfigured && db) {
      const orderRef = doc(collection(db, 'orders'));
      const now = Date.now();
      await runTransaction(db, async (tx) => {
        // Valida e decrementa estoque de cada livro
        for (const item of cartItems) {
          const bookRef = doc(db!, 'books', item.bookId);
          const bookSnap = await tx.get(bookRef);
          if (!bookSnap.exists()) {
            throw new Error(`Livro "${item.title}" não encontrado no catálogo.`);
          }
          const currentStock = Number(bookSnap.data().stock ?? 0);
          if (currentStock < item.quantity) {
            throw new Error(
              `Estoque insuficiente para "${item.title}" (${currentStock} disponível).`
            );
          }
          tx.update(bookRef, { stock: currentStock - item.quantity });
        }

        tx.set(orderRef, {
          userId,
          items: orderItems,
          totalAmount: Number(totalAmount.toFixed(2)),
          paymentStatus: 'approved',
          paymentMethod,
          paymentId,
          createdAt: Timestamp.fromMillis(now),
        });

        for (const item of cartItems) {
          tx.delete(doc(db!, 'users', userId, 'cartItems', item.id));
        }
      });

      return {
        id: orderRef.id,
        userId,
        items: orderItems,
        totalAmount: Number(totalAmount.toFixed(2)),
        paymentStatus: 'approved',
        paymentMethod,
        paymentId,
        createdAt: now,
      };
    }

    await delay(950);
    const books = readJson<Book[]>(STORAGE_KEYS.books, SEED_BOOKS);
    const updatedBooks = books.map((book) => {
      const cartMatch = cartItems.find((i) => i.bookId === book.id);
      if (!cartMatch) return book;
      if (book.stock < cartMatch.quantity) {
        throw new Error(
          `Estoque insuficiente para "${book.title}" (${book.stock} disponível).`
        );
      }
      return { ...book, stock: book.stock - cartMatch.quantity };
    });

    const newOrder: Order = {
      id: generateId('PED'),
      userId,
      items: orderItems,
      totalAmount: Number(totalAmount.toFixed(2)),
      paymentStatus: 'approved',
      paymentMethod,
      paymentId,
      createdAt: Date.now(),
    };

    const allOrders = readJson<Order[]>(STORAGE_KEYS.orders, []);
    writeJson(STORAGE_KEYS.orders, [newOrder, ...allOrders]);
    writeJson(STORAGE_KEYS.books, updatedBooks);

    const allCarts = readJson<Record<string, CartItem[]>>(STORAGE_KEYS.carts, {});
    allCarts[userId] = [];
    writeJson(STORAGE_KEYS.carts, allCarts);

    emit('books');
    emit(`cart:${userId}`);
    emit(`orders:${userId}`);

    return newOrder;
  },

  // ---------------------------------------------------------------------------
  // CHAT DE ATENDIMENTO / IA (supportChats/{userId}/messages/{messageId})
  // ---------------------------------------------------------------------------
  subscribeChatMessages(
    userId: string,
    callback: (messages: ChatMessage[]) => void
  ): () => void {
    if (isFirebaseConfigured && db) {
      const msgsRef = collection(db, 'supportChats', userId, 'messages');
      const q = query(msgsRef, orderBy('createdAt', 'asc'));
      return onSnapshot(q, (snapshot) => {
        const list: ChatMessage[] = snapshot.docs.map((d) => {
          const data = d.data();
          return {
            id: d.id,
            sender: data.sender as 'user' | 'ai',
            text: String(data.text || ''),
            createdAt: toEpochMs(data.createdAt),
            recommendedBookIds: Array.isArray(data.recommendedBookIds)
              ? (data.recommendedBookIds as string[])
              : undefined,
          };
        });
        callback(list);
      });
    }

    const notify = () => {
      const allChats = readJson<Record<string, ChatMessage[]>>(STORAGE_KEYS.chats, {});
      callback(allChats[userId] || []);
    };
    notify();
    return subscribeChannel(`chat:${userId}`, notify);
  },

  async appendChatMessage(
    userId: string,
    message: Omit<ChatMessage, 'id' | 'createdAt'>
  ): Promise<ChatMessage> {
    const now = Date.now();
    if (isFirebaseConfigured && db) {
      await setDoc(
        doc(db, 'supportChats', userId),
        {
          userId,
          updatedAt: Timestamp.fromMillis(now),
        },
        { merge: true }
      );
      const docRef = await addDoc(
        collection(db, 'supportChats', userId, 'messages'),
        {
          sender: message.sender,
          text: message.text,
          recommendedBookIds: message.recommendedBookIds || [],
          createdAt: Timestamp.fromMillis(now),
        }
      );
      return {
        id: docRef.id,
        sender: message.sender,
        text: message.text,
        recommendedBookIds: message.recommendedBookIds,
        createdAt: now,
      };
    }

    const allChats = readJson<Record<string, ChatMessage[]>>(STORAGE_KEYS.chats, {});
    const newMessage: ChatMessage = {
      id: generateId('MSG'),
      sender: message.sender,
      text: message.text,
      recommendedBookIds: message.recommendedBookIds,
      createdAt: now,
    };
    allChats[userId] = [...(allChats[userId] || []), newMessage];
    writeJson(STORAGE_KEYS.chats, allChats);
    emit(`chat:${userId}`);
    return newMessage;
  },

  async clearChatHistory(userId: string): Promise<void> {
    if (isFirebaseConfigured && db) {
      const snap = await getDocs(collection(db, 'supportChats', userId, 'messages'));
      const batch = writeBatch(db);
      snap.docs.forEach((d) => batch.delete(d.ref));
      await batch.commit();
      return;
    }

    const allChats = readJson<Record<string, ChatMessage[]>>(STORAGE_KEYS.chats, {});
    allChats[userId] = [];
    writeJson(STORAGE_KEYS.chats, allChats);
    emit(`chat:${userId}`);
  },

  // ---------------------------------------------------------------------------
  // AVALIAÇÃO DA QUALIDADE DO APP (appFeedback/{feedbackId})
  // ---------------------------------------------------------------------------
  subscribeFeedbacks(callback: (items: AppFeedback[]) => void): () => void {
    if (isFirebaseConfigured && db) {
      const q = query(collection(db, 'appFeedback'), orderBy('createdAt', 'desc'));
      return onSnapshot(q, (snapshot) => {
        const list: AppFeedback[] = snapshot.docs.map((d) => {
          const data = d.data();
          return {
            id: d.id,
            userId: String(data.userId),
            userName: String(data.userName || 'Leitor'),
            rating: Number(data.rating || 5),
            comment: String(data.comment || ''),
            createdAt: toEpochMs(data.createdAt),
          };
        });
        callback(list);
      });
    }

    ensureLocalSeed();
    const notify = () => {
      const list = readJson<AppFeedback[]>(STORAGE_KEYS.feedbacks, []);
      callback([...list].sort((a, b) => b.createdAt - a.createdAt));
    };
    notify();
    return subscribeChannel('feedbacks', notify);
  },

  async submitFeedback(params: {
    userId: string;
    userName: string;
    rating: number;
    comment: string;
  }): Promise<AppFeedback> {
    const { userId, userName, rating, comment } = params;
    if (rating < 1 || rating > 5) {
      throw new Error('Selecione uma nota de 1 a 5 estrelas.');
    }
    const cleanComment = comment.trim();
    if (cleanComment.length < 5) {
      throw new Error('Escreva um breve comentário (mínimo 5 caracteres) sobre sua experiência.');
    }

    const now = Date.now();
    if (isFirebaseConfigured && db) {
      const docRef = await addDoc(collection(db, 'appFeedback'), {
        userId,
        userName,
        rating,
        comment: cleanComment,
        createdAt: Timestamp.fromMillis(now),
      });
      return {
        id: docRef.id,
        userId,
        userName,
        rating,
        comment: cleanComment,
        createdAt: now,
      };
    }

    await delay(400);
    const newFeedback: AppFeedback = {
      id: generateId('FB'),
      userId,
      userName,
      rating,
      comment: cleanComment,
      createdAt: now,
    };
    const existing = readJson<AppFeedback[]>(STORAGE_KEYS.feedbacks, []);
    writeJson(STORAGE_KEYS.feedbacks, [newFeedback, ...existing]);
    emit('feedbacks');
    return newFeedback;
  },
};
