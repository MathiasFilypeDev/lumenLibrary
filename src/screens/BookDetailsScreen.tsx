import { useEffect, useState } from 'react';
import {
  ArrowLeft,
  ShoppingBag,
  Minus,
  Plus,
  CheckCircle2,
  PackageCheck,
  AlertTriangle,
  XCircle,
  Loader2,
  ArrowRight,
  BookOpenCheck,
} from 'lucide-react';
import { AppScreen, Book, CartItem } from '../types/models';
import { formatCurrencyBRL } from '../utils/formatters';

interface BookDetailsScreenProps {
  book: Book;
  cartItems: CartItem[];
  onBack: () => void;
  onAddToCart: (book: Book, quantity: number) => Promise<void>;
  onNavigate: (screen: AppScreen) => void;
}

export function BookDetailsScreen({
  book,
  cartItems,
  onBack,
  onAddToCart,
  onNavigate,
}: BookDetailsScreenProps) {
  const existingInCart =
    cartItems.find((i) => i.bookId === book.id)?.quantity ?? 0;
  const remainingAvailable = Math.max(0, book.stock - existingInCart);

  const [quantity, setQuantity] = useState(1);
  const [submitting, setSubmitting] = useState(false);
  const [addedFeedback, setAddedFeedback] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    setQuantity(remainingAvailable > 0 ? 1 : 0);
    setError(null);
  }, [book.id, remainingAvailable]);

  const handleDecrement = () => {
    setError(null);
    setQuantity((q) => Math.max(1, q - 1));
  };

  const handleIncrement = () => {
    setError(null);
    setQuantity((q) => Math.min(remainingAvailable, q + 1));
  };

  const handleAdd = async () => {
    if (remainingAvailable <= 0 || quantity <= 0) {
      setError('Você já atingiu o limite disponível em estoque para este título.');
      return;
    }
    setError(null);
    setSubmitting(true);
    try {
      await onAddToCart(book, quantity);
      setAddedFeedback(true);
    } catch (err) {
      setError((err as Error).message || 'Não foi possível adicionar ao carrinho.');
    } finally {
      setSubmitting(false);
    }
  };

  const stockBadge = (() => {
    if (book.stock <= 0) {
      return (
        <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-rose-50 text-rose-700 border border-rose-200 text-xs font-semibold">
          <XCircle className="w-3.5 h-3.5" />
          Esgotado no momento
        </span>
      );
    }
    if (book.stock <= 5) {
      return (
        <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-amber-50 text-amber-800 border border-amber-200 text-xs font-semibold">
          <AlertTriangle className="w-3.5 h-3.5" />
          Últimas {book.stock} unidades em estoque
        </span>
      );
    }
    return (
      <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-emerald-50 text-emerald-800 border border-emerald-200 text-xs font-semibold">
        <PackageCheck className="w-3.5 h-3.5" />
        Disponível ({book.stock} em estoque)
      </span>
    );
  })();

  return (
    <div className="space-y-5 animate-fade-up">
      {/* Barra superior contextual */}
      <div className="flex items-center justify-between">
        <button
          type="button"
          onClick={onBack}
          className="inline-flex items-center gap-2 px-3.5 py-2 rounded-2xl bg-white border border-stone-200 text-sm font-semibold text-zinc-700 hover:bg-stone-100 active:scale-95 transition-all"
        >
          <ArrowLeft className="w-4 h-4" />
          <span>Voltar ao catálogo</span>
        </button>

        <button
          type="button"
          onClick={() => onNavigate('cart')}
          className="inline-flex items-center gap-2 px-3.5 py-2 rounded-2xl bg-white border border-stone-200 text-sm font-semibold text-zinc-800 hover:bg-stone-100 transition-colors"
        >
          <ShoppingBag className="w-4 h-4 text-amber-700" />
          <span>Ver Carrinho</span>
        </button>
      </div>

      {/* Card principal de detalhes */}
      <article className="bg-white rounded-3xl border border-stone-200/80 p-5 sm:p-8 shadow-xs">
        <div className="grid grid-cols-1 md:grid-cols-12 gap-7 items-start">
          {/* Capa em destaque */}
          <div className="md:col-span-5 lg:col-span-4 flex justify-center">
            <div className="w-52 sm:w-64 md:w-full max-w-[280px] aspect-[24/34] rounded-2xl overflow-hidden shadow-xl border border-stone-200/70 bg-stone-100">
              <img
                src={book.coverUrl}
                alt={`Capa do livro ${book.title}`}
                className="w-full h-full object-cover"
              />
            </div>
          </div>

          {/* Informações editoriais */}
          <div className="md:col-span-7 lg:col-span-8 space-y-5">
            <div className="space-y-2.5">
              <div className="flex flex-wrap items-center gap-2">
                <span className="px-3 py-1 rounded-full bg-zinc-900 text-amber-300 text-xs font-semibold">
                  {book.category}
                </span>
                {book.isFeatured && (
                  <span className="px-3 py-1 rounded-full bg-amber-100 text-amber-900 text-xs font-semibold">
                    Destaque Editorial
                  </span>
                )}
                {stockBadge}
              </div>

              <h1 className="font-display text-2xl sm:text-4xl font-bold text-zinc-900 leading-tight">
                {book.title}
              </h1>
              <p className="text-base text-zinc-600 font-medium">
                por <span className="text-zinc-900 font-semibold">{book.author}</span>
              </p>
            </div>

            <div className="flex flex-wrap items-baseline gap-3 py-4 border-y border-stone-100">
              <span className="text-3xl font-bold text-zinc-900">
                {formatCurrencyBRL(book.price)}
              </span>
              <span className="text-xs text-zinc-500">
                ou em até 3x sem juros no cartão • Pix imediato
              </span>
            </div>

            {/* Sinopse */}
            <div className="space-y-2">
              <h2 className="text-xs font-bold uppercase tracking-wider text-zinc-500 flex items-center gap-1.5">
                <BookOpenCheck className="w-4 h-4 text-amber-700" />
                <span>Sinopse Completa</span>
              </h2>
              <p className="text-sm sm:text-base text-zinc-700 leading-relaxed">
                {book.description}
              </p>
            </div>

            {/* Seletor de quantidade & CTA desktop */}
            <div className="pt-2 space-y-4">
              {existingInCart > 0 && (
                <p className="text-xs font-medium text-amber-800 bg-amber-50 border border-amber-200/80 rounded-xl px-3.5 py-2 inline-block">
                  Você já tem {existingInCart}{' '}
                  {existingInCart === 1 ? 'unidade' : 'unidades'} deste livro no carrinho.
                </p>
              )}

              {error && (
                <div
                  role="alert"
                  className="rounded-2xl bg-rose-50 border border-rose-200 px-4 py-3 text-sm text-rose-800"
                >
                  {error}
                </div>
              )}

              {addedFeedback && (
                <div className="rounded-2xl bg-emerald-50 border border-emerald-200 p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3 animate-fade-up">
                  <div className="flex items-center gap-2.5 text-emerald-900 text-sm font-medium">
                    <CheckCircle2 className="w-5 h-5 text-emerald-600 shrink-0" />
                    <span>Livro adicionado ao seu carrinho com sucesso!</span>
                  </div>
                  <button
                    type="button"
                    onClick={() => onNavigate('cart')}
                    className="inline-flex items-center justify-center gap-1.5 px-4 py-2 rounded-xl bg-emerald-700 hover:bg-emerald-800 text-white text-xs font-semibold transition-colors"
                  >
                    <span>Ir para o Carrinho</span>
                    <ArrowRight className="w-3.5 h-3.5" />
                  </button>
                </div>
              )}

              <div className="hidden md:flex items-center gap-4 pt-1">
                <div className="inline-flex items-center rounded-2xl border border-stone-200 bg-stone-50 p-1">
                  <button
                    type="button"
                    onClick={handleDecrement}
                    disabled={remainingAvailable <= 0 || quantity <= 1}
                    aria-label="Diminuir quantidade"
                    className="w-10 h-10 rounded-xl flex items-center justify-center text-zinc-700 hover:bg-white disabled:opacity-40 transition-colors"
                  >
                    <Minus className="w-4 h-4" />
                  </button>
                  <span className="w-12 text-center font-bold text-sm text-zinc-900">
                    {quantity}
                  </span>
                  <button
                    type="button"
                    onClick={handleIncrement}
                    disabled={remainingAvailable <= 0 || quantity >= remainingAvailable}
                    aria-label="Aumentar quantidade"
                    className="w-10 h-10 rounded-xl flex items-center justify-center text-zinc-700 hover:bg-white disabled:opacity-40 transition-colors"
                  >
                    <Plus className="w-4 h-4" />
                  </button>
                </div>

                <button
                  type="button"
                  disabled={remainingAvailable <= 0 || submitting}
                  onClick={handleAdd}
                  className="flex-1 h-12 px-6 rounded-2xl bg-zinc-900 hover:bg-zinc-800 disabled:bg-stone-200 disabled:text-zinc-500 text-white font-semibold text-sm flex items-center justify-center gap-2 shadow-sm transition-all"
                >
                  {submitting ? (
                    <>
                      <Loader2 className="w-4 h-4 animate-spin" />
                      <span>Adicionando...</span>
                    </>
                  ) : remainingAvailable <= 0 ? (
                    <span>{book.stock <= 0 ? 'Livro Esgotado' : 'Limite do estoque no carrinho'}</span>
                  ) : (
                    <>
                      <ShoppingBag className="w-4 h-4 text-amber-300" />
                      <span>
                        Adicionar ao Carrinho • {formatCurrencyBRL(book.price * quantity)}
                      </span>
                    </>
                  )}
                </button>
              </div>
            </div>
          </div>
        </div>
      </article>

      {/* Barra na zona do polegar (Mobile) - sticky sem truncamento de texto */}
      <div className="md:hidden sticky bottom-0 z-30 -mx-4 bg-white/95 backdrop-blur-md border-t border-stone-200 px-4 py-3 pb-[max(0.75rem,env(safe-area-inset-bottom))]">
        <div className="max-w-md mx-auto space-y-2.5">
          <div className="flex items-center justify-between gap-3">
            <div className="inline-flex items-center rounded-xl border border-stone-200 bg-stone-50 p-0.5 shrink-0">
              <button
                type="button"
                onClick={handleDecrement}
                disabled={remainingAvailable <= 0 || quantity <= 1}
                aria-label="Diminuir quantidade"
                className="w-9 h-9 rounded-lg flex items-center justify-center text-zinc-700 disabled:opacity-40"
              >
                <Minus className="w-4 h-4" />
              </button>
              <span className="w-8 text-center font-bold text-sm text-zinc-900">
                {quantity}
              </span>
              <button
                type="button"
                onClick={handleIncrement}
                disabled={remainingAvailable <= 0 || quantity >= remainingAvailable}
                aria-label="Aumentar quantidade"
                className="w-9 h-9 rounded-lg flex items-center justify-center text-zinc-700 disabled:opacity-40"
              >
                <Plus className="w-4 h-4" />
              </button>
            </div>

            <div className="text-right">
              <span className="text-[11px] text-zinc-500 block leading-none">
                Subtotal selecionado
              </span>
              <span className="text-lg font-bold text-zinc-900">
                {formatCurrencyBRL(book.price * Math.max(1, quantity))}
              </span>
            </div>
          </div>

          <button
            type="button"
            disabled={remainingAvailable <= 0 || submitting}
            onClick={handleAdd}
            className="w-full h-12 px-4 rounded-2xl bg-zinc-900 active:scale-[0.98] disabled:bg-stone-200 disabled:text-zinc-500 text-white font-semibold text-sm flex items-center justify-center gap-2 shadow-sm transition-all"
          >
            {submitting ? (
              <>
                <Loader2 className="w-4 h-4 animate-spin shrink-0" />
                <span>Adicionando...</span>
              </>
            ) : (
              <>
                <ShoppingBag className="w-4 h-4 text-amber-300 shrink-0" />
                <span>
                  {remainingAvailable <= 0
                    ? book.stock <= 0
                      ? 'Livro Esgotado'
                      : 'Máximo no carrinho'
                    : 'Adicionar ao Carrinho'}
                </span>
              </>
            )}
          </button>
        </div>
      </div>
    </div>
  );
}
