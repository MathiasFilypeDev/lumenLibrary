import { useMemo, useState } from 'react';
import {
  Search,
  X,
  ShoppingBag,
  MessageCircleHeart,
  Star,
  Plus,
  Check,
  Loader2,
  Sparkles,
  BookX,
  AlertCircle,
} from 'lucide-react';
import { AppScreen, Book, CategoryFilter, UserProfile } from '../types/models';
import { formatCurrencyBRL } from '../utils/formatters';

interface CatalogScreenProps {
  user: UserProfile;
  books: Book[];
  booksLoading: boolean;
  booksError: string | null;
  cartCount: number;
  onOpenBook: (book: Book) => void;
  onQuickAdd: (book: Book) => Promise<void>;
  onNavigate: (screen: AppScreen) => void;
}

const CATEGORIES: CategoryFilter[] = [
  'Todos',
  'Tecnologia',
  'Ficção',
  'Desenvolvimento Pessoal',
  'Acadêmico',
];

export function CatalogScreen({
  user,
  books,
  booksLoading,
  booksError,
  cartCount,
  onOpenBook,
  onQuickAdd,
  onNavigate,
}: CatalogScreenProps) {
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedCategory, setSelectedCategory] = useState<CategoryFilter>('Todos');
  const [addingBookId, setAddingBookId] = useState<string | null>(null);
  const [addedBookId, setAddedBookId] = useState<string | null>(null);

  const firstName = user.name.split(' ')[0] || 'Leitor';

  const featuredBooks = useMemo(
    () => books.filter((b) => b.isFeatured),
    [books]
  );

  const filteredBooks = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return books.filter((book) => {
      const matchesCategory =
        selectedCategory === 'Todos' || book.category === selectedCategory;
      const matchesQuery =
        q === '' ||
        book.title.toLowerCase().includes(q) ||
        book.author.toLowerCase().includes(q);
      return matchesCategory && matchesQuery;
    });
  }, [books, searchQuery, selectedCategory]);

  const handleQuickAdd = async (book: Book) => {
    if (addingBookId || book.stock <= 0) return;
    setAddingBookId(book.id);
    try {
      await onQuickAdd(book);
      setAddedBookId(book.id);
      setTimeout(() => {
        setAddedBookId((prev) => (prev === book.id ? null : prev));
      }, 1300);
    } finally {
      setAddingBookId(null);
    }
  };

  const showFeaturedSection =
    selectedCategory === 'Todos' && searchQuery.trim() === '' && featuredBooks.length > 0;

  return (
    <div className="space-y-6 animate-fade-up">
      {/* Saudação e atalhos rápidos */}
      <section className="bg-white rounded-3xl border border-stone-200/80 p-5 shadow-xs">
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
          <div>
            <p className="text-xs font-semibold uppercase tracking-wider text-amber-700">
              Catálogo Editorial
            </p>
            <h1 className="font-display text-2xl sm:text-3xl font-bold text-zinc-900 mt-0.5">
              Olá, {firstName}
            </h1>
            <p className="text-sm text-zinc-600 mt-1">
              Explore livros físicos e e-books selecionados para sua próxima leitura.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <button
              type="button"
              onClick={() => onNavigate('cart')}
              className="inline-flex items-center gap-2 px-3.5 py-2.5 rounded-2xl bg-zinc-900 text-white text-xs font-semibold hover:bg-zinc-800 active:scale-95 transition-all"
            >
              <ShoppingBag className="w-4 h-4 text-amber-300" />
              <span>Carrinho</span>
              <span className="px-1.5 py-0.5 rounded-full bg-amber-400 text-zinc-950 font-bold text-[11px] leading-none">
                {cartCount}
              </span>
            </button>

            <button
              type="button"
              onClick={() => onNavigate('chat')}
              className="inline-flex items-center gap-1.5 px-3.5 py-2.5 rounded-2xl bg-amber-50 border border-amber-200/80 text-amber-900 text-xs font-semibold hover:bg-amber-100/70 active:scale-95 transition-all"
            >
              <MessageCircleHeart className="w-4 h-4 text-amber-700" />
              <span>Atendimento IA</span>
            </button>

            <button
              type="button"
              onClick={() => onNavigate('feedback')}
              className="inline-flex items-center gap-1.5 px-3.5 py-2.5 rounded-2xl bg-stone-100 text-zinc-700 text-xs font-semibold hover:bg-stone-200/70 active:scale-95 transition-all"
            >
              <Star className="w-4 h-4 text-amber-500" />
              <span>Avaliar App</span>
            </button>
          </div>
        </div>

        {/* Barra de busca instantânea */}
        <div className="mt-5 relative">
          <Search className="w-4 h-4 text-zinc-400 absolute left-4 top-1/2 -translate-y-1/2 pointer-events-none" />
          <input
            type="search"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Buscar por título ou autor..."
            aria-label="Buscar livros por título ou autor"
            className="w-full h-12 pl-11 pr-11 rounded-2xl border border-stone-200 bg-stone-50/70 text-base md:text-sm text-zinc-900 placeholder:text-zinc-400 focus:bg-white focus:outline-none focus:ring-2 focus:ring-amber-500/40 focus:border-amber-600 transition-all"
          />
          {searchQuery && (
            <button
              type="button"
              onClick={() => setSearchQuery('')}
              aria-label="Limpar busca"
              className="absolute right-3 top-1/2 -translate-y-1/2 p-1.5 rounded-lg text-zinc-400 hover:text-zinc-700"
            >
              <X className="w-4 h-4" />
            </button>
          )}
        </div>

        {/* Filtros horizontais por categoria */}
        <div
          role="tablist"
          aria-label="Categorias de livros"
          className="mt-4 flex flex-wrap items-center gap-2"
        >
          {CATEGORIES.map((category) => {
            const active = selectedCategory === category;
            return (
              <button
                key={category}
                type="button"
                role="tab"
                aria-selected={active}
                onClick={() => setSelectedCategory(category)}
                className={`shrink-0 px-4 py-2 rounded-full text-xs font-semibold transition-all ${
                  active
                    ? 'bg-zinc-900 text-white shadow-xs'
                    : 'bg-stone-100 text-zinc-600 hover:bg-stone-200/80 hover:text-zinc-900'
                }`}
              >
                {category}
              </button>
            );
          })}
        </div>
      </section>

      {/* Estado de erro */}
      {booksError && (
        <div
          role="alert"
          className="rounded-2xl bg-rose-50 border border-rose-200 p-4 flex items-center gap-3 text-rose-800 text-sm"
        >
          <AlertCircle className="w-5 h-5 text-rose-600 shrink-0" />
          <span>{booksError}</span>
        </div>
      )}

      {/* Estado de carregamento */}
      {booksLoading ? (
        <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-4">
          {Array.from({ length: 8 }).map((_, idx) => (
            <div
              key={idx}
              className="bg-white rounded-3xl border border-stone-200/70 p-3.5 animate-pulse space-y-3"
            >
              <div className="aspect-[24/34] w-full rounded-2xl bg-stone-200" />
              <div className="h-4 bg-stone-200 rounded-md w-4/5" />
              <div className="h-3 bg-stone-100 rounded-md w-1/2" />
              <div className="h-9 bg-stone-200 rounded-xl w-full" />
            </div>
          ))}
        </div>
      ) : (
        <>
          {/* Seção Destaques (isFeatured == true) */}
          {showFeaturedSection && (
            <section aria-labelledby="featured-heading" className="space-y-3">
              <div className="flex items-center justify-between">
                <h2
                  id="featured-heading"
                  className="font-display text-xl font-bold text-zinc-900 flex items-center gap-2"
                >
                  <Sparkles className="w-5 h-5 text-amber-600" />
                  <span>Destaques da Curadoria</span>
                </h2>
                <span className="text-xs font-medium text-zinc-500">
                  {featuredBooks.length} selecionados
                </span>
              </div>

              <div className="flex gap-4 overflow-x-auto no-scrollbar pb-2 snap-x">
                {featuredBooks.map((book) => {
                  const isAdding = addingBookId === book.id;
                  const isAdded = addedBookId === book.id;
                  return (
                    <article
                      key={book.id}
                      className="snap-start shrink-0 w-[292px] sm:w-[310px] bg-white rounded-3xl border border-stone-200/80 p-3.5 shadow-xs hover:shadow-md transition-shadow flex gap-3 overflow-hidden"
                    >
                      <button
                        type="button"
                        onClick={() => onOpenBook(book)}
                        className="shrink-0 w-20 sm:w-24 aspect-[24/34] rounded-xl overflow-hidden shadow-sm focus:outline-none focus:ring-2 focus:ring-amber-500"
                      >
                        <img
                          src={book.coverUrl}
                          alt={`Capa do livro ${book.title}`}
                          className="w-full h-full object-cover"
                        />
                      </button>

                      <div className="flex-1 min-w-0 flex flex-col justify-between">
                        <div>
                          <span className="inline-block px-2 py-0.5 rounded-full bg-amber-50 text-amber-800 text-[10px] font-semibold">
                            {book.category}
                          </span>
                          <button
                            type="button"
                            onClick={() => onOpenBook(book)}
                            className="block text-left mt-1.5 group"
                          >
                            <h3 className="font-display font-bold text-sm text-zinc-900 leading-snug line-clamp-2 group-hover:text-amber-700 transition-colors">
                              {book.title}
                            </h3>
                          </button>
                          <p className="text-xs text-zinc-500 truncate mt-0.5">
                            {book.author}
                          </p>
                        </div>

                        <div className="mt-3 flex items-center justify-between gap-2">
                          <span className="font-bold text-sm text-zinc-900">
                            {formatCurrencyBRL(book.price)}
                          </span>
                          <button
                            type="button"
                            disabled={book.stock <= 0 || isAdding}
                            onClick={() => handleQuickAdd(book)}
                            aria-label={`Adicionar ${book.title} ao carrinho`}
                            className={`h-8 px-2.5 rounded-xl text-xs font-semibold inline-flex items-center gap-1 transition-all ${
                              book.stock <= 0
                                ? 'bg-stone-100 text-zinc-400 cursor-not-allowed'
                                : isAdded
                                  ? 'bg-emerald-600 text-white'
                                  : 'bg-zinc-900 text-white hover:bg-zinc-800 active:scale-95'
                            }`}
                          >
                            {isAdding ? (
                              <Loader2 className="w-3.5 h-3.5 animate-spin" />
                            ) : isAdded ? (
                              <Check className="w-3.5 h-3.5" />
                            ) : (
                              <Plus className="w-3.5 h-3.5" />
                            )}
                            <span>{book.stock <= 0 ? 'Esgotado' : isAdded ? 'Adicionado' : 'Adicionar'}</span>
                          </button>
                        </div>
                      </div>
                    </article>
                  );
                })}
              </div>
            </section>
          )}

          {/* Grade responsiva de todos os livros */}
          <section aria-labelledby="catalog-heading" className="space-y-3">
            <div className="flex items-center justify-between">
              <h2 id="catalog-heading" className="font-display text-xl font-bold text-zinc-900">
                {selectedCategory === 'Todos' ? 'Todos os Livros' : selectedCategory}
              </h2>
              <span className="text-xs font-medium text-zinc-500">
                {filteredBooks.length} {filteredBooks.length === 1 ? 'livro' : 'livros'}
              </span>
            </div>

            {filteredBooks.length === 0 ? (
              <div className="bg-white rounded-3xl border border-stone-200/80 p-10 text-center">
                <div className="w-12 h-12 rounded-2xl bg-stone-100 text-zinc-500 flex items-center justify-center mx-auto mb-3">
                  <BookX className="w-6 h-6" />
                </div>
                <h3 className="font-display text-lg font-bold text-zinc-900">
                  Nenhum livro encontrado
                </h3>
                <p className="text-sm text-zinc-500 mt-1 max-w-sm mx-auto">
                  Não encontramos resultados para os filtros atuais. Tente buscar outro título ou autor.
                </p>
                <button
                  type="button"
                  onClick={() => {
                    setSearchQuery('');
                    setSelectedCategory('Todos');
                  }}
                  className="mt-4 px-4 py-2.5 rounded-2xl bg-zinc-900 text-white text-xs font-semibold hover:bg-zinc-800 transition-colors"
                >
                  Limpar filtros
                </button>
              </div>
            ) : (
              <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-3 sm:gap-4">
                {filteredBooks.map((book) => {
                  const isAdding = addingBookId === book.id;
                  const isAdded = addedBookId === book.id;

                  return (
                    <article
                      key={book.id}
                      className="min-w-0 bg-white rounded-3xl border border-stone-200/80 p-2.5 sm:p-3.5 shadow-xs hover:shadow-md transition-all flex flex-col justify-between"
                    >
                      <div>
                        <button
                          type="button"
                          onClick={() => onOpenBook(book)}
                          className="w-full aspect-[24/34] rounded-2xl overflow-hidden bg-stone-100 shadow-xs block group focus:outline-none focus:ring-2 focus:ring-amber-500"
                        >
                          <img
                            src={book.coverUrl}
                            alt={`Capa do livro ${book.title}`}
                            className="w-full h-full object-cover group-hover:scale-[1.02] transition-transform duration-300"
                          />
                        </button>

                        <div className="mt-3 flex items-center justify-between gap-1.5">
                          <span className="inline-block px-2 py-0.5 rounded-full bg-stone-100 text-zinc-700 text-[10px] font-semibold truncate">
                            {book.category}
                          </span>
                          {book.stock <= 0 ? (
                            <span className="text-[10px] font-semibold text-rose-600">
                              Esgotado
                            </span>
                          ) : book.stock <= 5 ? (
                            <span className="text-[10px] font-semibold text-amber-700">
                              Restam {book.stock}
                            </span>
                          ) : null}
                        </div>

                        <button
                          type="button"
                          onClick={() => onOpenBook(book)}
                          className="block text-left mt-1.5 w-full group"
                        >
                          <h3 className="font-display font-bold text-sm sm:text-base text-zinc-900 leading-snug line-clamp-2 group-hover:text-amber-700 transition-colors">
                            {book.title}
                          </h3>
                        </button>

                        <p className="text-xs text-zinc-500 mt-0.5 truncate">{book.author}</p>
                      </div>

                      <div className="mt-3.5 pt-3 border-t border-stone-100 space-y-2">
                        <div className="flex items-baseline justify-between">
                          <span className="font-bold text-base text-zinc-900">
                            {formatCurrencyBRL(book.price)}
                          </span>
                          <button
                            type="button"
                            onClick={() => onOpenBook(book)}
                            className="text-xs font-semibold text-amber-700 hover:text-amber-800"
                          >
                            Detalhes
                          </button>
                        </div>

                        <button
                          type="button"
                          disabled={book.stock <= 0 || isAdding}
                          onClick={() => handleQuickAdd(book)}
                          className={`w-full h-10 rounded-xl text-xs font-semibold flex items-center justify-center gap-1.5 transition-all ${
                            book.stock <= 0
                              ? 'bg-stone-100 text-zinc-400 cursor-not-allowed'
                              : isAdded
                                ? 'bg-emerald-600 text-white'
                                : 'bg-zinc-900 text-white hover:bg-zinc-800 active:scale-[0.98]'
                          }`}
                        >
                          {isAdding ? (
                            <>
                              <Loader2 className="w-3.5 h-3.5 animate-spin" />
                              <span>Adicionando...</span>
                            </>
                          ) : isAdded ? (
                            <>
                              <Check className="w-3.5 h-3.5" />
                              <span>No Carrinho</span>
                            </>
                          ) : (
                            <>
                              <Plus className="w-3.5 h-3.5" />
                              <span>{book.stock <= 0 ? 'Indisponível' : 'Adicionar'}</span>
                            </>
                          )}
                        </button>
                      </div>
                    </article>
                  );
                })}
              </div>
            )}
          </section>
        </>
      )}
    </div>
  );
}
