import { useState } from 'react';
import {
  ShoppingBag,
  Minus,
  Plus,
  Trash2,
  ArrowRight,
  BookOpen,
  AlertCircle,
} from 'lucide-react';
import { AppScreen, Book, CartItem } from '../types/models';
import { formatCurrencyBRL } from '../utils/formatters';

interface CartScreenProps {
  items: CartItem[];
  books: Book[];
  onUpdateQuantity: (itemId: string, nextQty: number, maxStock?: number) => Promise<void>;
  onRemoveItem: (itemId: string) => Promise<void>;
  onOpenBookById: (bookId: string) => void;
  onNavigate: (screen: AppScreen) => void;
}

export function CartScreen({
  items,
  books,
  onUpdateQuantity,
  onRemoveItem,
  onOpenBookById,
  onNavigate,
}: CartScreenProps) {
  const [busyId, setBusyId] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);

  const totalBooks = items.reduce((sum, item) => sum + item.quantity, 0);
  const totalAmount = items.reduce(
    (sum, item) => sum + item.price * item.quantity,
    0
  );

  const handleQtyChange = async (item: CartItem, delta: number) => {
    setError(null);
    const book = books.find((b) => b.id === item.bookId);
    const nextQty = item.quantity + delta;
    setBusyId(item.id);
    try {
      await onUpdateQuantity(item.id, nextQty, book?.stock);
    } catch (err) {
      setError((err as Error).message || 'Erro ao atualizar quantidade.');
    } finally {
      setBusyId(null);
    }
  };

  const handleRemove = async (itemId: string) => {
    setError(null);
    setBusyId(itemId);
    try {
      await onRemoveItem(itemId);
    } catch (err) {
      setError((err as Error).message || 'Erro ao remover item.');
    } finally {
      setBusyId(null);
    }
  };

  return (
    <div className="space-y-6 animate-fade-up">
      {/* Cabeçalho */}
      <div className="flex items-center justify-between">
        <div>
          <p className="text-xs font-semibold uppercase tracking-wider text-amber-700">
            Seu Pedido
          </p>
          <h1 className="font-display text-2xl sm:text-3xl font-bold text-zinc-900">
            Carrinho de Compras
          </h1>
        </div>
        {items.length > 0 && (
          <span className="px-3 py-1.5 rounded-full bg-white border border-stone-200 text-xs font-semibold text-zinc-700">
            {totalBooks} {totalBooks === 1 ? 'livro' : 'livros'}
          </span>
        )}
      </div>

      {error && (
        <div
          role="alert"
          className="rounded-2xl bg-rose-50 border border-rose-200 p-4 flex items-center gap-2.5 text-sm text-rose-800"
        >
          <AlertCircle className="w-4 h-4 text-rose-600 shrink-0" />
          <span>{error}</span>
        </div>
      )}

      {items.length === 0 ? (
        <div className="bg-white rounded-3xl border border-stone-200/80 p-10 text-center shadow-xs">
          <div className="w-16 h-16 rounded-3xl bg-amber-50 text-amber-700 flex items-center justify-center mx-auto mb-4">
            <ShoppingBag className="w-8 h-8" />
          </div>
          <h2 className="font-display text-xl font-bold text-zinc-900">
            Seu carrinho está vazio
          </h2>
          <p className="text-sm text-zinc-500 mt-1.5 max-w-sm mx-auto leading-relaxed">
            Explore nosso catálogo de literatura, tecnologia e obras acadêmicas para adicionar livros ao seu pedido.
          </p>
          <div className="mt-6 flex flex-col sm:flex-row items-center justify-center gap-3">
            <button
              type="button"
              onClick={() => onNavigate('catalog')}
              className="w-full sm:w-auto px-6 py-3 rounded-2xl bg-zinc-900 text-white text-sm font-semibold hover:bg-zinc-800 inline-flex items-center justify-center gap-2 transition-colors"
            >
              <BookOpen className="w-4 h-4 text-amber-300" />
              <span>Explorar Catálogo</span>
            </button>
            <button
              type="button"
              disabled
              className="w-full sm:w-auto px-6 py-3 rounded-2xl bg-stone-100 text-zinc-400 text-sm font-semibold cursor-not-allowed"
            >
              Finalizar Compra
            </button>
          </div>
        </div>
      ) : (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
          {/* Atalho rápido mobile no topo quando há itens */}
          <div className="lg:hidden bg-zinc-900 text-white rounded-3xl p-4 flex items-center justify-between gap-3 shadow-sm">
            <div className="min-w-0">
              <span className="text-[11px] text-zinc-400 block">
                Total ({totalBooks} {totalBooks === 1 ? 'livro' : 'livros'})
              </span>
              <span className="text-lg font-bold text-amber-300">
                {formatCurrencyBRL(totalAmount)}
              </span>
            </div>
            <button
              type="button"
              onClick={() => onNavigate('checkout')}
              className="shrink-0 h-11 px-4 rounded-2xl bg-amber-400 hover:bg-amber-300 text-zinc-950 font-bold text-xs inline-flex items-center gap-1.5 active:scale-95 transition-all"
            >
              <span>Finalizar Compra</span>
              <ArrowRight className="w-4 h-4" />
            </button>
          </div>

          {/* Lista de itens */}
          <div className="lg:col-span-8 space-y-3">
            {items.map((item) => {
              const book = books.find((b) => b.id === item.bookId);
              const maxStock = book?.stock ?? 99;
              const subtotal = item.price * item.quantity;
              const isBusy = busyId === item.id;

              return (
                <article
                  key={item.id}
                  className="bg-white rounded-3xl border border-stone-200/80 p-4 shadow-xs flex gap-4 items-center"
                >
                  <button
                    type="button"
                    onClick={() => onOpenBookById(item.bookId)}
                    className="w-16 sm:w-20 aspect-[24/34] rounded-xl overflow-hidden bg-stone-100 shrink-0 shadow-xs"
                  >
                    <img
                      src={item.coverUrl}
                      alt={`Capa de ${item.title}`}
                      className="w-full h-full object-cover"
                    />
                  </button>

                  <div className="flex-1 min-w-0">
                    <div className="flex items-start justify-between gap-2">
                      <div>
                        <button
                          type="button"
                          onClick={() => onOpenBookById(item.bookId)}
                          className="text-left group"
                        >
                          <h2 className="font-display font-bold text-base text-zinc-900 leading-snug line-clamp-2 group-hover:text-amber-700 transition-colors">
                            {item.title}
                          </h2>
                        </button>
                        <p className="text-xs text-zinc-500 mt-0.5">
                          Unitário: {formatCurrencyBRL(item.price)}
                        </p>
                      </div>

                      <button
                        type="button"
                        disabled={isBusy}
                        onClick={() => handleRemove(item.id)}
                        aria-label={`Remover ${item.title} do carrinho`}
                        className="p-2 rounded-xl text-zinc-400 hover:text-rose-600 hover:bg-rose-50 transition-colors shrink-0"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </div>

                    <div className="mt-3.5 flex flex-wrap items-center justify-between gap-3">
                      <div className="inline-flex items-center rounded-xl border border-stone-200 bg-stone-50 p-0.5">
                        <button
                          type="button"
                          disabled={isBusy}
                          onClick={() => handleQtyChange(item, -1)}
                          aria-label={`Diminuir quantidade de ${item.title}`}
                          className="w-8 h-8 rounded-lg flex items-center justify-center text-zinc-700 hover:bg-white disabled:opacity-40 transition-colors"
                        >
                          <Minus className="w-3.5 h-3.5" />
                        </button>
                        <span className="w-9 text-center text-sm font-bold text-zinc-900">
                          {item.quantity}
                        </span>
                        <button
                          type="button"
                          disabled={isBusy || item.quantity >= maxStock}
                          onClick={() => handleQtyChange(item, 1)}
                          aria-label={`Aumentar quantidade de ${item.title}`}
                          className="w-8 h-8 rounded-lg flex items-center justify-center text-zinc-700 hover:bg-white disabled:opacity-40 transition-colors"
                        >
                          <Plus className="w-3.5 h-3.5" />
                        </button>
                      </div>

                      <div className="text-right">
                        <span className="text-[11px] text-zinc-500 block">Subtotal</span>
                        <span className="text-base font-bold text-zinc-900">
                          {formatCurrencyBRL(subtotal)}
                        </span>
                      </div>
                    </div>
                  </div>
                </article>
              );
            })}
          </div>

          {/* Resumo financeiro */}
          <aside className="lg:col-span-4 bg-white rounded-3xl border border-stone-200/80 p-5 sm:p-6 shadow-xs space-y-5 lg:sticky lg:top-24">
            <h2 className="font-display text-lg font-bold text-zinc-900">
              Resumo Financeiro
            </h2>

            <div className="space-y-3 text-sm">
              <div className="flex justify-between text-zinc-600">
                <span>Quantidade total de livros</span>
                <span className="font-semibold text-zinc-900">{totalBooks}</span>
              </div>
              <div className="flex justify-between text-zinc-600">
                <span>Subtotal dos itens</span>
                <span className="font-semibold text-zinc-900">
                  {formatCurrencyBRL(totalAmount)}
                </span>
              </div>
              <div className="flex justify-between text-zinc-600">
                <span>Frete / Entrega digital</span>
                <span className="font-semibold text-emerald-700">Grátis</span>
              </div>
              <div className="pt-3 border-t border-stone-100 flex items-baseline justify-between">
                <span className="font-semibold text-zinc-900">Valor total</span>
                <span className="text-2xl font-bold text-zinc-900">
                  {formatCurrencyBRL(totalAmount)}
                </span>
              </div>
            </div>

            <button
              type="button"
              disabled={items.length === 0}
              onClick={() => onNavigate('checkout')}
              className="w-full h-12 rounded-2xl bg-zinc-900 hover:bg-zinc-800 active:scale-[0.99] disabled:bg-stone-200 disabled:text-zinc-400 text-white font-semibold text-sm flex items-center justify-center gap-2 shadow-sm transition-all"
            >
              <span>Finalizar Compra</span>
              <ArrowRight className="w-4 h-4" />
            </button>

            <button
              type="button"
              onClick={() => onNavigate('catalog')}
              className="w-full py-2.5 rounded-xl text-xs font-semibold text-zinc-600 hover:text-zinc-900 hover:bg-stone-100 transition-colors"
            >
              Continuar escolhendo livros
            </button>
          </aside>
        </div>
      )}
    </div>
  );
}
