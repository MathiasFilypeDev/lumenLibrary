import { useCallback, useEffect, useState } from 'react';
import { Loader2, BookOpen } from 'lucide-react';
import { AppShell } from './components/AppShell';
import { Toast, ToastMessage } from './components/Toast';
import { AuthScreen } from './screens/AuthScreen';
import { BookDetailsScreen } from './screens/BookDetailsScreen';
import { CartScreen } from './screens/CartScreen';
import { CatalogScreen } from './screens/CatalogScreen';
import { CheckoutScreen } from './screens/CheckoutScreen';
import { FeedbackScreen } from './screens/FeedbackScreen';
import { SupportChatScreen } from './screens/SupportChatScreen';
import { buildAssistantReply } from './services/aiAssistant';
import { dataService } from './services/dataService';
import {
  AppFeedback,
  AppScreen,
  Book,
  CartItem,
  ChatMessage,
  Order,
  PaymentMethod,
  UserProfile,
} from './types/models';

export function App() {
  const [authReady, setAuthReady] = useState(false);
  const [user, setUser] = useState<UserProfile | null>(null);
  const [screen, setScreen] = useState<AppScreen>('catalog');

  const [books, setBooks] = useState<Book[]>([]);
  const [booksLoading, setBooksLoading] = useState(true);
  const [booksError, setBooksError] = useState<string | null>(null);
  const [selectedBookId, setSelectedBookId] = useState<string | null>(null);

  const [cartItems, setCartItems] = useState<CartItem[]>([]);
  const [orders, setOrders] = useState<Order[]>([]);
  const [chatMessages, setChatMessages] = useState<ChatMessage[]>([]);
  const [chatTyping, setChatTyping] = useState(false);
  const [feedbacks, setFeedbacks] = useState<AppFeedback[]>([]);

  const [toast, setToast] = useState<ToastMessage | null>(null);
  const isCloudMode = dataService.isCloudMode();

  const showToast = useCallback((type: 'success' | 'error', text: string) => {
    const id = `${Date.now()}`;
    setToast({ id, type, text });
    setTimeout(() => {
      setToast((prev) => (prev?.id === id ? null : prev));
    }, 3400);
  }, []);

  // 1. Subscrição de Autenticação (sessão persistida ou redirecionamento automático)
  useEffect(() => {
    const unsub = dataService.subscribeAuth((nextUser) => {
      setUser(nextUser);
      setAuthReady(true);
      if (nextUser) {
        setScreen((prev) => (prev === 'auth' ? 'catalog' : prev));
      } else {
        setScreen('auth');
        setSelectedBookId(null);
        setCartItems([]);
        setOrders([]);
        setChatMessages([]);
      }
    });
    return unsub;
  }, []);

  // 2. Subscrição do Catálogo de Livros e Avaliações
  useEffect(() => {
    setBooksLoading(true);
    setBooksError(null);
    let unsubBooks = () => {};
    let unsubFeedback = () => {};

    try {
      unsubBooks = dataService.subscribeBooks((list) => {
        setBooks(list);
        setBooksLoading(false);
      });
      unsubFeedback = dataService.subscribeFeedbacks((list) => {
        setFeedbacks(list);
      });
    } catch (err) {
      setBooksError((err as Error).message || 'Erro ao carregar livros.');
      setBooksLoading(false);
    }

    return () => {
      unsubBooks();
      unsubFeedback();
    };
  }, []);

  // 3. Subscrições específicas do usuário autenticado (cartItems, orders, supportChats)
  useEffect(() => {
    if (!user) return;
    const unsubCart = dataService.subscribeCart(user.uid, setCartItems);
    const unsubOrders = dataService.subscribeUserOrders(user.uid, setOrders);
    const unsubChat = dataService.subscribeChatMessages(user.uid, setChatMessages);

    return () => {
      unsubCart();
      unsubOrders();
      unsubChat();
    };
  }, [user]);

  const navigate = (nextScreen: AppScreen) => {
    setScreen(nextScreen);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleOpenBook = (book: Book) => {
    setSelectedBookId(book.id);
    navigate('details');
  };

  const handleOpenBookById = (bookId: string) => {
    const found = books.find((b) => b.id === bookId);
    if (found) {
      handleOpenBook(found);
    } else {
      showToast('error', 'Livro não encontrado no catálogo.');
    }
  };

  const handleAddToCart = async (book: Book, quantity = 1) => {
    if (!user) return;
    try {
      await dataService.addToCart(user.uid, book, quantity);
      showToast('success', `"${book.title}" adicionado ao carrinho!`);
    } catch (err) {
      const msg = (err as Error).message || 'Erro ao adicionar ao carrinho.';
      showToast('error', msg);
      throw err;
    }
  };

  const handleUpdateCartQuantity = async (
    itemId: string,
    nextQty: number,
    maxStock?: number
  ) => {
    if (!user) return;
    await dataService.updateCartQuantity(user.uid, itemId, nextQty, maxStock);
  };

  const handleRemoveCartItem = async (itemId: string) => {
    if (!user) return;
    await dataService.removeFromCart(user.uid, itemId);
    showToast('success', 'Item removido do carrinho.');
  };

  const handleConfirmPayment = async (
    paymentMethod: PaymentMethod,
    simulateOutcome: 'approve' | 'decline'
  ): Promise<Order> => {
    if (!user) {
      throw new Error('Sessão expirada. Faça login novamente.');
    }
    const order = await dataService.processCheckout({
      userId: user.uid,
      cartItems,
      paymentMethod,
      simulateOutcome,
    });
    showToast('success', `Pedido #${order.id} confirmado!`);
    return order;
  };

  const handleSendChatMessage = async (text: string) => {
    if (!user) return;
    await dataService.appendChatMessage(user.uid, {
      sender: 'user',
      text,
    });
    setChatTyping(true);
    try {
      await new Promise((resolve) => setTimeout(resolve, 680));
      const reply = buildAssistantReply(text, books, orders, cartItems, user.name);
      await dataService.appendChatMessage(user.uid, {
        sender: 'ai',
        text: reply.text,
        recommendedBookIds: reply.recommendedBookIds,
      });
    } finally {
      setChatTyping(false);
    }
  };

  const handleClearChat = async () => {
    if (!user) return;
    await dataService.clearChatHistory(user.uid);
    showToast('success', 'Histórico da conversa limpo.');
  };

  const handleSubmitFeedback = async (rating: number, comment: string) => {
    if (!user) return;
    await dataService.submitFeedback({
      userId: user.uid,
      userName: user.name,
      rating,
      comment,
    });
    showToast('success', 'Avaliação enviada com sucesso! Obrigado.');
  };

  const handleLogout = async () => {
    await dataService.logout();
    showToast('success', 'Você saiu da sua conta.');
  };

  if (!authReady) {
    return (
      <div className="min-h-screen bg-[#FAF8F5] flex flex-col items-center justify-center gap-3 text-zinc-700">
        <div className="w-12 h-12 rounded-2xl bg-zinc-900 text-amber-300 flex items-center justify-center shadow-sm">
          <BookOpen className="w-6 h-6" />
        </div>
        <div className="flex items-center gap-2 text-sm font-medium">
          <Loader2 className="w-4 h-4 animate-spin text-amber-700" />
          <span>Carregando Lumen Livros...</span>
        </div>
      </div>
    );
  }

  const cartCount = cartItems.reduce((sum, item) => sum + item.quantity, 0);
  const selectedBook = books.find((b) => b.id === selectedBookId) || books[0];

  return (
    <>
      <Toast toast={toast} onDismiss={() => setToast(null)} />

      {!user ? (
        <AuthScreen
          isCloudMode={isCloudMode}
          onSuccessToast={(msg) => showToast('success', msg)}
        />
      ) : (
        <AppShell
          user={user}
          currentScreen={screen}
          cartCount={cartCount}
          isCloudMode={isCloudMode}
          onNavigate={navigate}
          onLogout={handleLogout}
        >
          {screen === 'catalog' && (
            <CatalogScreen
              user={user}
              books={books}
              booksLoading={booksLoading}
              booksError={booksError}
              cartCount={cartCount}
              onOpenBook={handleOpenBook}
              onQuickAdd={(book) => handleAddToCart(book, 1)}
              onNavigate={navigate}
            />
          )}

          {screen === 'details' && selectedBook && (
            <BookDetailsScreen
              book={selectedBook}
              cartItems={cartItems}
              onBack={() => navigate('catalog')}
              onAddToCart={handleAddToCart}
              onNavigate={navigate}
            />
          )}

          {screen === 'cart' && (
            <CartScreen
              items={cartItems}
              books={books}
              onUpdateQuantity={handleUpdateCartQuantity}
              onRemoveItem={handleRemoveCartItem}
              onOpenBookById={handleOpenBookById}
              onNavigate={navigate}
            />
          )}

          {screen === 'checkout' && (
            <CheckoutScreen
              user={user}
              cartItems={cartItems}
              orders={orders}
              onBackToCart={() => navigate('cart')}
              onConfirmPayment={handleConfirmPayment}
              onNavigate={navigate}
            />
          )}

          {screen === 'chat' && (
            <SupportChatScreen
              user={user}
              books={books}
              messages={chatMessages}
              isTyping={chatTyping}
              onSendMessage={handleSendChatMessage}
              onClearChat={handleClearChat}
              onOpenBookById={handleOpenBookById}
            />
          )}

          {screen === 'feedback' && (
            <FeedbackScreen
              user={user}
              feedbacks={feedbacks}
              onSubmitFeedback={handleSubmitFeedback}
              onNavigate={navigate}
            />
          )}
        </AppShell>
      )}
    </>
  );
}

export default App;
