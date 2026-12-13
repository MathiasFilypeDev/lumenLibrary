import React, { useEffect, useRef, useState } from 'react';
import {
  Send,
  Bot,
  User as UserIcon,
  Sparkles,
  Trash2,
  BookOpen,
  ArrowUpRight,
} from 'lucide-react';
import { Book, ChatMessage, UserProfile } from '../types/models';
import { formatCurrencyBRL, formatTimeBR } from '../utils/formatters';

interface SupportChatScreenProps {
  user: UserProfile;
  books: Book[];
  messages: ChatMessage[];
  isTyping: boolean;
  onSendMessage: (text: string) => Promise<void>;
  onClearChat: () => Promise<void>;
  onOpenBookById: (bookId: string) => void;
}

const QUICK_SUGGESTIONS = [
  'Recomende um livro de programação',
  'Sugira ficção curta',
  'Dúvida sobre meu pedido',
  'Quais livros estão em destaque?',
];

export function SupportChatScreen({
  user,
  books,
  messages,
  isTyping,
  onSendMessage,
  onClearChat,
  onOpenBookById,
}: SupportChatScreenProps) {
  const [input, setInput] = useState('');
  const [sending, setSending] = useState(false);
  const messagesContainerRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    const el = messagesContainerRef.current;
    if (el) {
      el.scrollTo({ top: el.scrollHeight, behavior: 'smooth' });
    }
  }, [messages.length, isTyping]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    const clean = input.trim();
    if (!clean || sending || isTyping) return;
    setInput('');
    setSending(true);
    try {
      await onSendMessage(clean);
    } finally {
      setSending(false);
    }
  };

  const handleSuggestion = async (suggestion: string) => {
    if (sending || isTyping) return;
    setSending(true);
    try {
      await onSendMessage(suggestion);
    } finally {
      setSending(false);
    }
  };

  const firstName = user.name.split(' ')[0] || 'Leitor';

  return (
    <div className="max-w-3xl mx-auto flex flex-col h-[calc(100dvh-11.5rem)] md:h-[calc(100vh-8.5rem)] min-h-[420px] animate-fade-up">
      {/* Cabeçalho do Chat */}
      <div className="bg-white rounded-t-3xl border border-stone-200/80 px-5 py-4 flex items-center justify-between gap-3">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-2xl bg-zinc-900 text-amber-300 flex items-center justify-center shrink-0 shadow-xs">
            <Bot className="w-5 h-5" />
          </div>
          <div>
            <h1 className="font-display text-lg font-bold text-zinc-900 leading-tight">
              Atendimento & Curadoria IA
            </h1>
            <p className="text-xs text-emerald-700 font-medium flex items-center gap-1.5">
              <span className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse shrink-0" />
              <span>Online • Conectado ao catálogo e pedidos</span>
            </p>
          </div>
        </div>

        {messages.length > 0 && (
          <button
            type="button"
            onClick={onClearChat}
            title="Limpar conversa"
            className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-medium text-zinc-500 hover:text-rose-700 hover:bg-rose-50 transition-colors"
          >
            <Trash2 className="w-3.5 h-3.5" />
            <span className="hidden sm:inline">Limpar</span>
          </button>
        )}
      </div>

      {/* Área de mensagens */}
      <div
        ref={messagesContainerRef}
        className="flex-1 overflow-y-auto bg-white/70 border-x border-stone-200/80 px-4 sm:px-5 py-5 space-y-4"
      >
        {messages.length === 0 ? (
          <div className="py-8 text-center max-w-md mx-auto space-y-4">
            <div className="w-14 h-14 rounded-3xl bg-amber-50 border border-amber-200/70 text-amber-700 flex items-center justify-center mx-auto">
              <Sparkles className="w-7 h-7" />
            </div>
            <div>
              <h2 className="font-display text-xl font-bold text-zinc-900">
                Olá, {firstName}! Como posso ajudar?
              </h2>
              <p className="text-sm text-zinc-600 mt-1.5 leading-relaxed">
                Pergunte sobre recomendações literárias, títulos técnicos, prazos de entrega ou status do seu pedido.
              </p>
            </div>
          </div>
        ) : (
          messages.map((msg) => {
            const isUser = msg.sender === 'user';
            const recommendedBooks = (msg.recommendedBookIds || [])
              .map((id) => books.find((b) => b.id === id))
              .filter((b): b is Book => Boolean(b));

            return (
              <div
                key={msg.id}
                className={`flex items-end gap-2.5 ${
                  isUser ? 'justify-end' : 'justify-start'
                }`}
              >
                {!isUser && (
                  <div className="w-7 h-7 rounded-xl bg-zinc-900 text-amber-300 flex items-center justify-center shrink-0 mb-1">
                    <Bot className="w-4 h-4" />
                  </div>
                )}

                <div
                  className={`max-w-[85%] sm:max-w-[75%] space-y-2 ${
                    isUser ? 'items-end' : 'items-start'
                  }`}
                >
                  <div
                    className={`rounded-2xl px-4 py-3 text-sm leading-relaxed whitespace-pre-line shadow-2xs ${
                      isUser
                        ? 'bg-zinc-900 text-white rounded-br-sm'
                        : 'bg-white border border-stone-200/90 text-zinc-800 rounded-bl-sm'
                    }`}
                  >
                    {msg.text}
                  </div>

                  {/* Cards clicáveis de livros recomendados pela IA */}
                  {recommendedBooks.length > 0 && (
                    <div className="grid grid-cols-1 gap-2 pt-1">
                      {recommendedBooks.map((book) => (
                        <button
                          key={book.id}
                          type="button"
                          onClick={() => onOpenBookById(book.id)}
                          className="w-full text-left bg-white hover:bg-amber-50/50 border border-stone-200 hover:border-amber-300 rounded-2xl p-2.5 flex items-center gap-3 transition-all shadow-2xs group"
                        >
                          <img
                            src={book.coverUrl}
                            alt={book.title}
                            className="w-10 aspect-[24/34] rounded-lg object-cover shrink-0"
                          />
                          <div className="flex-1 min-w-0">
                            <p className="text-xs font-bold text-zinc-900 truncate group-hover:text-amber-800">
                              {book.title}
                            </p>
                            <p className="text-[11px] text-zinc-500 truncate">
                              {book.author} • {formatCurrencyBRL(book.price)}
                            </p>
                          </div>
                          <span className="inline-flex items-center gap-0.5 text-[11px] font-semibold text-amber-700 shrink-0 pr-1">
                            <BookOpen className="w-3.5 h-3.5" />
                            <ArrowUpRight className="w-3.5 h-3.5" />
                          </span>
                        </button>
                      ))}
                    </div>
                  )}

                  <span
                    className={`block text-[10px] text-zinc-400 px-1 ${
                      isUser ? 'text-right' : 'text-left'
                    }`}
                  >
                    {formatTimeBR(msg.createdAt)}
                  </span>
                </div>

                {isUser && (
                  <div className="w-7 h-7 rounded-xl bg-amber-100 text-amber-900 flex items-center justify-center shrink-0 mb-1">
                    <UserIcon className="w-4 h-4" />
                  </div>
                )}
              </div>
            );
          })
        )}

        {/* Indicador de digitando */}
        {isTyping && (
          <div className="flex items-end gap-2.5 justify-start animate-fade-up">
            <div className="w-7 h-7 rounded-xl bg-zinc-900 text-amber-300 flex items-center justify-center shrink-0">
              <Bot className="w-4 h-4" />
            </div>
            <div className="bg-white border border-stone-200 rounded-2xl rounded-bl-sm px-4 py-3 text-xs text-zinc-500 flex items-center gap-2">
              <span className="flex gap-1">
                <span className="w-1.5 h-1.5 rounded-full bg-zinc-400 animate-bounce [animation-delay:-0.2s]" />
                <span className="w-1.5 h-1.5 rounded-full bg-zinc-400 animate-bounce [animation-delay:-0.1s]" />
                <span className="w-1.5 h-1.5 rounded-full bg-zinc-400 animate-bounce" />
              </span>
              <span>Assistente digitando...</span>
            </div>
          </div>
        )}
      </div>

      {/* Chips de sugestão + Input */}
      <div className="bg-white rounded-b-3xl border border-stone-200/80 p-3.5 sm:p-4 space-y-3">
        <div className="flex flex-wrap items-center gap-2">
          {QUICK_SUGGESTIONS.map((chip) => (
            <button
              key={chip}
              type="button"
              disabled={isTyping || sending}
              onClick={() => handleSuggestion(chip)}
              className="shrink-0 px-3 py-1.5 rounded-full bg-stone-100 hover:bg-amber-50 hover:text-amber-900 border border-stone-200/80 hover:border-amber-200 text-xs font-medium text-zinc-700 transition-colors disabled:opacity-50"
            >
              {chip}
            </button>
          ))}
        </div>

        <form onSubmit={handleSubmit} className="flex items-center gap-2">
          <input
            type="text"
            value={input}
            onChange={(e) => setInput(e.target.value)}
            placeholder="Digite sua dúvida ou peça uma recomendação..."
            aria-label="Mensagem para o assistente de atendimento"
            className="flex-1 min-w-0 h-12 px-4 rounded-2xl border border-stone-200 bg-stone-50/70 text-base md:text-sm text-zinc-900 placeholder:text-zinc-400 focus:bg-white focus:outline-none focus:ring-2 focus:ring-amber-500/40 focus:border-amber-600 transition-all"
          />
          <button
            type="submit"
            disabled={!input.trim() || sending || isTyping}
            aria-label="Enviar mensagem"
            className="w-12 h-12 rounded-2xl bg-zinc-900 hover:bg-zinc-800 disabled:bg-stone-200 disabled:text-zinc-400 text-white flex items-center justify-center shrink-0 transition-all active:scale-95"
          >
            <Send className="w-4 h-4" />
          </button>
        </form>
      </div>
    </div>
  );
}
