import { useState } from 'react';
import {
  ArrowLeft,
  CreditCard,
  QrCode,
  ShieldCheck,
  CheckCircle2,
  XCircle,
  Loader2,
  Receipt,
  BookOpen,
  Star,
  Clock,
} from 'lucide-react';
import {
  AppScreen,
  CartItem,
  Order,
  PaymentMethod,
  UserProfile,
} from '../types/models';
import { formatCurrencyBRL, formatDateTimeBR } from '../utils/formatters';

interface CheckoutScreenProps {
  user: UserProfile;
  cartItems: CartItem[];
  orders: Order[];
  onBackToCart: () => void;
  onConfirmPayment: (
    paymentMethod: PaymentMethod,
    simulateOutcome: 'approve' | 'decline'
  ) => Promise<Order>;
  onNavigate: (screen: AppScreen) => void;
}

const PAYMENT_OPTIONS: Array<{
  id: PaymentMethod;
  title: string;
  subtitle: string;
  icon: typeof CreditCard;
}> = [
  {
    id: 'credit_card',
    title: 'Cartão de Crédito',
    subtitle: 'Aprovação imediata em até 3x sem juros',
    icon: CreditCard,
  },
  {
    id: 'pix',
    title: 'Pix Instantâneo',
    subtitle: 'Código QR e compensação em segundos',
    icon: QrCode,
  },
  {
    id: 'gateway',
    title: 'Gateway Integrado Lumen Pay',
    subtitle: 'Checkout seguro criptografado ponta a ponta',
    icon: ShieldCheck,
  },
];

export function CheckoutScreen({
  user,
  cartItems,
  orders,
  onBackToCart,
  onConfirmPayment,
  onNavigate,
}: CheckoutScreenProps) {
  const [paymentMethod, setPaymentMethod] = useState<PaymentMethod>('pix');
  const [simulateOutcome, setSimulateOutcome] = useState<'approve' | 'decline'>(
    'approve'
  );
  const [processing, setProcessing] = useState(false);
  const [paymentError, setPaymentError] = useState<string | null>(null);
  const [confirmedOrder, setConfirmedOrder] = useState<Order | null>(null);

  const totalAmount = cartItems.reduce(
    (sum, item) => sum + item.price * item.quantity,
    0
  );
  const totalBooks = cartItems.reduce((sum, item) => sum + item.quantity, 0);

  const handlePay = async () => {
    setPaymentError(null);
    setProcessing(true);
    try {
      const order = await onConfirmPayment(paymentMethod, simulateOutcome);
      setConfirmedOrder(order);
    } catch (err) {
      setPaymentError(
        (err as Error).message || 'Falha ao processar o pagamento.'
      );
    } finally {
      setProcessing(false);
    }
  };

  // Estado de Pedido Confirmado
  if (confirmedOrder) {
    return (
      <div className="max-w-2xl mx-auto space-y-6 animate-fade-up">
        <div className="bg-white rounded-3xl border border-emerald-200 p-6 sm:p-8 shadow-xs text-center space-y-5">
          <div className="w-16 h-16 rounded-3xl bg-emerald-100 text-emerald-700 flex items-center justify-center mx-auto">
            <CheckCircle2 className="w-9 h-9" />
          </div>

          <div>
            <span className="inline-block px-3 py-1 rounded-full bg-emerald-50 text-emerald-800 text-xs font-semibold border border-emerald-200">
              Pagamento Aprovado
            </span>
            <h1 className="font-display text-2xl sm:text-3xl font-bold text-zinc-900 mt-3">
              Pedido Confirmado!
            </h1>
            <p className="text-sm text-zinc-600 mt-1.5">
              Obrigado pela sua compra, {user.name.split(' ')[0]}. Seu pedido foi registrado no Cloud Firestore e seu carrinho foi limpo.
            </p>
          </div>

          <div className="bg-stone-50 rounded-2xl border border-stone-200/80 p-4 text-left space-y-2.5 text-sm">
            <div className="flex justify-between gap-2">
              <span className="text-zinc-500 shrink-0">Número do Pedido</span>
              <span className="font-mono font-bold text-zinc-900 break-all text-right">
                #{confirmedOrder.id}
              </span>
            </div>
            <div className="flex justify-between gap-2">
              <span className="text-zinc-500 shrink-0">Código da Transação</span>
              <span className="font-mono font-semibold text-zinc-800 break-all text-right">
                {confirmedOrder.paymentId}
              </span>
            </div>
            <div className="flex justify-between gap-2">
              <span className="text-zinc-500">Data e Hora</span>
              <span className="text-zinc-800">
                {formatDateTimeBR(confirmedOrder.createdAt)}
              </span>
            </div>
            <div className="pt-2.5 border-t border-stone-200 space-y-1.5">
              {confirmedOrder.items.map((item) => (
                <div
                  key={item.bookId}
                  className="flex justify-between text-xs text-zinc-700"
                >
                  <span>
                    {item.quantity}x {item.title}
                  </span>
                  <span className="font-semibold">
                    {formatCurrencyBRL(item.subtotal)}
                  </span>
                </div>
              ))}
            </div>
            <div className="pt-2.5 border-t border-stone-200 flex justify-between items-baseline">
              <span className="font-semibold text-zinc-900">Total Pago</span>
              <span className="text-xl font-bold text-emerald-700">
                {formatCurrencyBRL(confirmedOrder.totalAmount)}
              </span>
            </div>
          </div>

          <div className="flex flex-col sm:flex-row gap-3 pt-2">
            <button
              type="button"
              onClick={() => onNavigate('catalog')}
              className="flex-1 h-12 rounded-2xl bg-zinc-900 hover:bg-zinc-800 text-white text-sm font-semibold inline-flex items-center justify-center gap-2 transition-colors"
            >
              <BookOpen className="w-4 h-4 text-amber-300" />
              <span>Voltar ao Catálogo</span>
            </button>
            <button
              type="button"
              onClick={() => onNavigate('feedback')}
              className="flex-1 h-12 rounded-2xl bg-amber-50 hover:bg-amber-100 border border-amber-200 text-amber-900 text-sm font-semibold inline-flex items-center justify-center gap-2 transition-colors"
            >
              <Star className="w-4 h-4 text-amber-600" />
              <span>Avaliar Experiência</span>
            </button>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-6 animate-fade-up">
      {/* Voltar */}
      <div className="flex items-center justify-between">
        <button
          type="button"
          onClick={onBackToCart}
          className="inline-flex items-center gap-2 px-3.5 py-2 rounded-2xl bg-white border border-stone-200 text-sm font-semibold text-zinc-700 hover:bg-stone-100 transition-colors"
        >
          <ArrowLeft className="w-4 h-4" />
          <span>Voltar ao Carrinho</span>
        </button>
        <span className="text-xs font-semibold text-zinc-500 flex items-center gap-1.5">
          <ShieldCheck className="w-4 h-4 text-emerald-600" />
          <span>Ambiente Seguro</span>
        </span>
      </div>

      <div>
        <p className="text-xs font-semibold uppercase tracking-wider text-amber-700">
          Checkout Integrado
        </p>
        <h1 className="font-display text-2xl sm:text-3xl font-bold text-zinc-900">
          Finalização da Compra e Pagamento
        </h1>
      </div>

      {cartItems.length === 0 ? (
        <div className="bg-white rounded-3xl border border-stone-200/80 p-8 text-center space-y-4">
          <Receipt className="w-10 h-10 text-zinc-400 mx-auto" />
          <h2 className="font-display text-xl font-bold text-zinc-900">
            Nenhum item pendente para checkout
          </h2>
          <p className="text-sm text-zinc-500 max-w-sm mx-auto">
            Adicione livros ao carrinho antes de prosseguir para o pagamento.
          </p>
          <button
            type="button"
            onClick={() => onNavigate('catalog')}
            className="px-6 py-3 rounded-2xl bg-zinc-900 text-white text-sm font-semibold hover:bg-zinc-800 transition-colors"
          >
            Ir para o Catálogo
          </button>
        </div>
      ) : (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
          {/* Seleção de pagamento + Simulação */}
          <div className="lg:col-span-7 space-y-5">
            <section className="bg-white rounded-3xl border border-stone-200/80 p-5 sm:p-6 shadow-xs space-y-4">
              <h2 className="font-display text-lg font-bold text-zinc-900">
                1. Método de Pagamento
              </h2>

              <div className="space-y-2.5">
                {PAYMENT_OPTIONS.map((opt) => {
                  const Icon = opt.icon;
                  const active = paymentMethod === opt.id;
                  return (
                    <button
                      key={opt.id}
                      type="button"
                      onClick={() => {
                        setPaymentMethod(opt.id);
                        setPaymentError(null);
                      }}
                      className={`w-full text-left p-4 rounded-2xl border transition-all flex items-center gap-3.5 ${
                        active
                          ? 'border-zinc-900 bg-stone-50 ring-1 ring-zinc-900'
                          : 'border-stone-200 hover:border-stone-300 bg-white'
                      }`}
                    >
                      <div
                        className={`w-10 h-10 rounded-xl flex items-center justify-center shrink-0 ${
                          active
                            ? 'bg-zinc-900 text-amber-300'
                            : 'bg-stone-100 text-zinc-600'
                        }`}
                      >
                        <Icon className="w-5 h-5" />
                      </div>
                      <div className="flex-1 min-w-0">
                        <p className="text-sm font-bold text-zinc-900">
                          {opt.title}
                        </p>
                        <p className="text-xs text-zinc-500 mt-0.5">
                          {opt.subtitle}
                        </p>
                      </div>
                      <div
                        className={`w-5 h-5 rounded-full border-2 flex items-center justify-center ${
                          active ? 'border-zinc-900' : 'border-stone-300'
                        }`}
                      >
                        {active && (
                          <div className="w-2.5 h-2.5 rounded-full bg-zinc-900" />
                        )}
                      </div>
                    </button>
                  );
                })}
              </div>
            </section>

            {/* Painel de simulação de gateway para testes/vídeo */}
            <section className="bg-white rounded-3xl border border-stone-200/80 p-5 sm:p-6 shadow-xs space-y-3.5">
              <div className="flex items-center justify-between">
                <h2 className="font-display text-lg font-bold text-zinc-900">
                  2. Simulação do Gateway (Teste de Usabilidade)
                </h2>
              </div>
              <p className="text-xs text-zinc-500 leading-relaxed">
                Escolha a resposta do gateway integrado para validar tanto o fluxo de aprovação quanto a retenção segura do carrinho em caso de recusa.
              </p>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                <button
                  type="button"
                  onClick={() => {
                    setSimulateOutcome('approve');
                    setPaymentError(null);
                  }}
                  className={`p-3.5 rounded-2xl border text-left flex items-center gap-2.5 transition-all ${
                    simulateOutcome === 'approve'
                      ? 'bg-emerald-50 border-emerald-500 text-emerald-950'
                      : 'bg-white border-stone-200 text-zinc-700 hover:bg-stone-50'
                  }`}
                >
                  <CheckCircle2
                    className={`w-5 h-5 shrink-0 ${
                      simulateOutcome === 'approve'
                        ? 'text-emerald-600'
                        : 'text-zinc-400'
                    }`}
                  />
                  <div>
                    <span className="block text-xs font-bold">
                      Aprovar Pagamento
                    </span>
                    <span className="block text-[11px] opacity-80">
                      Gera pedido e limpa carrinho
                    </span>
                  </div>
                </button>

                <button
                  type="button"
                  onClick={() => {
                    setSimulateOutcome('decline');
                    setPaymentError(null);
                  }}
                  className={`p-3.5 rounded-2xl border text-left flex items-center gap-2.5 transition-all ${
                    simulateOutcome === 'decline'
                      ? 'bg-rose-50 border-rose-500 text-rose-950'
                      : 'bg-white border-stone-200 text-zinc-700 hover:bg-stone-50'
                  }`}
                >
                  <XCircle
                    className={`w-5 h-5 shrink-0 ${
                      simulateOutcome === 'decline'
                        ? 'text-rose-600'
                        : 'text-zinc-400'
                    }`}
                  />
                  <div>
                    <span className="block text-xs font-bold">
                      Simular Recusa
                    </span>
                    <span className="block text-[11px] opacity-80">
                      Mantém itens no carrinho
                    </span>
                  </div>
                </button>
              </div>

              {paymentError && (
                <div
                  role="alert"
                  className="mt-2 rounded-2xl bg-rose-50 border border-rose-200 p-4 flex items-start gap-2.5 text-sm text-rose-800 animate-fade-up"
                >
                  <XCircle className="w-5 h-5 text-rose-600 shrink-0 mt-0.5" />
                  <div>
                    <p className="font-semibold">Transação não autorizada</p>
                    <p className="text-xs mt-0.5 leading-relaxed">{paymentError}</p>
                  </div>
                </div>
              )}
            </section>
          </div>

          {/* Resumo do Pedido */}
          <aside className="lg:col-span-5 bg-white rounded-3xl border border-stone-200/80 p-5 sm:p-6 shadow-xs space-y-5 lg:sticky lg:top-24">
            <h2 className="font-display text-lg font-bold text-zinc-900">
              Resumo do Pedido
            </h2>

            <div className="divide-y divide-stone-100 max-h-64 overflow-y-auto pr-1">
              {cartItems.map((item) => (
                <div
                  key={item.id}
                  className="py-3 first:pt-0 last:pb-0 flex items-center gap-3"
                >
                  <img
                    src={item.coverUrl}
                    alt={item.title}
                    className="w-11 aspect-[24/34] rounded-lg object-cover shrink-0 border border-stone-200"
                  />
                  <div className="flex-1 min-w-0">
                    <p className="text-xs font-bold text-zinc-900 truncate">
                      {item.title}
                    </p>
                    <p className="text-[11px] text-zinc-500">
                      {item.quantity}x {formatCurrencyBRL(item.price)}
                    </p>
                  </div>
                  <span className="text-xs font-bold text-zinc-900 shrink-0">
                    {formatCurrencyBRL(item.price * item.quantity)}
                  </span>
                </div>
              ))}
            </div>

            <div className="pt-3 border-t border-stone-200 space-y-2 text-sm">
              <div className="flex justify-between text-zinc-600">
                <span>Itens ({totalBooks})</span>
                <span>{formatCurrencyBRL(totalAmount)}</span>
              </div>
              <div className="flex justify-between text-zinc-600">
                <span>Frete</span>
                <span className="text-emerald-700 font-semibold">Grátis</span>
              </div>
              <div className="flex justify-between items-baseline pt-2 border-t border-stone-100">
                <span className="font-bold text-zinc-900">Total a Pagar</span>
                <span className="text-2xl font-bold text-zinc-900">
                  {formatCurrencyBRL(totalAmount)}
                </span>
              </div>
            </div>

            <button
              type="button"
              disabled={processing}
              onClick={handlePay}
              className="w-full h-12 rounded-2xl bg-zinc-900 hover:bg-zinc-800 active:scale-[0.99] disabled:opacity-70 text-white font-semibold text-sm flex items-center justify-center gap-2 shadow-sm transition-all"
            >
              {processing ? (
                <>
                  <Loader2 className="w-4 h-4 animate-spin text-amber-300" />
                  <span>Processando pagamento...</span>
                </>
              ) : (
                <>
                  <ShieldCheck className="w-4 h-4 text-emerald-400" />
                  <span>
                    Confirmar Pagamento • {formatCurrencyBRL(totalAmount)}
                  </span>
                </>
              )}
            </button>
          </aside>
        </div>
      )}

      {/* Histórico rápido de pedidos já realizados pelo usuário */}
      {orders.length > 0 && (
        <section className="bg-white rounded-3xl border border-stone-200/80 p-5 sm:p-6 shadow-xs space-y-3">
          <h2 className="font-display text-base font-bold text-zinc-900 flex items-center gap-2">
            <Clock className="w-4 h-4 text-amber-700" />
            <span>Seus Pedidos Anteriores ({orders.length})</span>
          </h2>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            {orders.slice(0, 4).map((ord) => (
              <div
                key={ord.id}
                className="rounded-2xl border border-stone-200/80 bg-stone-50/70 p-3.5 text-xs space-y-1.5"
              >
                <div className="flex items-center justify-between">
                  <span className="font-mono font-bold text-zinc-900">
                    #{ord.id}
                  </span>
                  <span className="px-2 py-0.5 rounded-full bg-emerald-100 text-emerald-800 font-semibold text-[10px]">
                    Aprovado
                  </span>
                </div>
                <p className="text-zinc-600 truncate">
                  {ord.items.map((i) => `${i.quantity}x ${i.title}`).join(', ')}
                </p>
                <div className="flex items-center justify-between pt-1 text-zinc-500">
                  <span>{formatDateTimeBR(ord.createdAt)}</span>
                  <span className="font-bold text-zinc-900">
                    {formatCurrencyBRL(ord.totalAmount)}
                  </span>
                </div>
              </div>
            ))}
          </div>
        </section>
      )}
    </div>
  );
}
