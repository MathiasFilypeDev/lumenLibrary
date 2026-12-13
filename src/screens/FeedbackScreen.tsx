import React, { useMemo, useState } from 'react';
import {
  Star,
  Send,
  CheckCircle2,
  AlertCircle,
  Loader2,
  MessageSquareHeart,
  BookOpen,
} from 'lucide-react';
import { AppFeedback, AppScreen, UserProfile } from '../types/models';
import { formatDateTimeBR } from '../utils/formatters';

interface FeedbackScreenProps {
  user: UserProfile;
  feedbacks: AppFeedback[];
  onSubmitFeedback: (rating: number, comment: string) => Promise<void>;
  onNavigate: (screen: AppScreen) => void;
}

const RATING_LABELS: Record<number, string> = {
  1: 'Precisa melhorar muito',
  2: 'Experiência regular',
  3: 'Boa experiência',
  4: 'Muito bom!',
  5: 'Excelente aplicativo!',
};

export function FeedbackScreen({
  user,
  feedbacks,
  onSubmitFeedback,
  onNavigate,
}: FeedbackScreenProps) {
  const [rating, setRating] = useState<number>(5);
  const [hoveredRating, setHoveredRating] = useState<number>(0);
  const [comment, setComment] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [submitted, setSubmitted] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const activeRating = hoveredRating || rating;

  const averageRating = useMemo(() => {
    if (feedbacks.length === 0) return '5.0';
    const sum = feedbacks.reduce((acc, f) => acc + f.rating, 0);
    return (sum / feedbacks.length).toFixed(1);
  }, [feedbacks]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);

    if (rating < 1 || rating > 5) {
      setError('Selecione uma nota entre 1 e 5 estrelas.');
      return;
    }
    if (comment.trim().length < 5) {
      setError('Conte um pouco sobre sua experiência (mínimo 5 caracteres).');
      return;
    }

    setSubmitting(true);
    try {
      await onSubmitFeedback(rating, comment.trim());
      setSubmitted(true);
      setComment('');
    } catch (err) {
      setError((err as Error).message || 'Não foi possível enviar a avaliação.');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="max-w-3xl mx-auto space-y-6 animate-fade-up">
      {/* Cabeçalho */}
      <div>
        <p className="text-xs font-semibold uppercase tracking-wider text-amber-700">
          Qualidade & Usabilidade
        </p>
        <h1 className="font-display text-2xl sm:text-3xl font-bold text-zinc-900">
          Avaliação do Aplicativo
        </h1>
        <p className="text-sm text-zinc-600 mt-1">
          Sua opinião ajuda a evoluir a experiência da Lumen Livros no Projeto Interdisciplinar III.
        </p>
      </div>

      {/* Cartão de envio de avaliação */}
      <section className="bg-white rounded-3xl border border-stone-200/80 p-5 sm:p-7 shadow-xs space-y-5">
        {submitted && (
          <div className="rounded-2xl bg-emerald-50 border border-emerald-200 p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3 animate-fade-up">
            <div className="flex items-start gap-3">
              <CheckCircle2 className="w-5 h-5 text-emerald-600 shrink-0 mt-0.5" />
              <div>
                <p className="text-sm font-bold text-emerald-950">
                  Obrigado pela sua avaliação, {user.name.split(' ')[0]}!
                </p>
                <p className="text-xs text-emerald-800 mt-0.5">
                  Seu feedback foi registrado na coleção <code className="font-mono">appFeedback</code> e já aparece listado abaixo.
                </p>
              </div>
            </div>
            <button
              type="button"
              onClick={() => onNavigate('catalog')}
              className="shrink-0 inline-flex items-center justify-center gap-1.5 px-4 py-2 rounded-xl bg-emerald-700 hover:bg-emerald-800 text-white text-xs font-semibold transition-colors"
            >
              <BookOpen className="w-3.5 h-3.5" />
              <span>Voltar ao Catálogo</span>
            </button>
          </div>
        )}

        {error && (
          <div
            role="alert"
            className="rounded-2xl bg-rose-50 border border-rose-200 p-3.5 flex items-center gap-2.5 text-sm text-rose-800"
          >
            <AlertCircle className="w-4 h-4 text-rose-600 shrink-0" />
            <span>{error}</span>
          </div>
        )}

        <form onSubmit={handleSubmit} className="space-y-5">
          {/* Seletor interativo de estrelas */}
          <div className="space-y-2">
            <label className="block text-xs font-bold uppercase tracking-wider text-zinc-600">
              Nota Geral (1 a 5 estrelas)
            </label>

            <div className="flex flex-wrap items-center gap-3">
              <div
                className="inline-flex items-center gap-1.5 bg-stone-50 border border-stone-200/80 rounded-2xl px-3 py-2"
                onMouseLeave={() => setHoveredRating(0)}
              >
                {[1, 2, 3, 4, 5].map((starValue) => {
                  const filled = starValue <= activeRating;
                  return (
                    <button
                      key={starValue}
                      type="button"
                      onMouseEnter={() => setHoveredRating(starValue)}
                      onClick={() => {
                        setRating(starValue);
                        setSubmitted(false);
                      }}
                      aria-label={`Avaliar com ${starValue} ${
                        starValue === 1 ? 'estrela' : 'estrelas'
                      }`}
                      className="p-1.5 rounded-xl hover:scale-110 active:scale-95 transition-transform focus:outline-none"
                    >
                      <Star
                        className={`w-7 h-7 transition-colors ${
                          filled
                            ? 'fill-amber-400 text-amber-500'
                            : 'text-stone-300'
                        }`}
                      />
                    </button>
                  );
                })}
              </div>

              <span className="text-sm font-semibold text-amber-800 bg-amber-50 px-3 py-1.5 rounded-full border border-amber-200/70">
                {activeRating}/5 • {RATING_LABELS[activeRating]}
              </span>
            </div>
          </div>

          {/* Campo de comentário */}
          <div className="space-y-1.5">
            <label
              htmlFor="feedback-comment"
              className="block text-xs font-bold uppercase tracking-wider text-zinc-600"
            >
              Comentário sobre a experiência
            </label>
            <textarea
              id="feedback-comment"
              rows={4}
              value={comment}
              onChange={(e) => {
                setComment(e.target.value);
                setError(null);
              }}
              placeholder="Conte o que achou da navegação, busca, carrinho, checkout ou atendimento por IA..."
              className="w-full p-4 rounded-2xl border border-stone-200 bg-stone-50/70 text-base md:text-sm text-zinc-900 placeholder:text-zinc-400 focus:bg-white focus:outline-none focus:ring-2 focus:ring-amber-500/40 focus:border-amber-600 transition-all resize-none"
            />
          </div>

          <button
            type="submit"
            disabled={submitting}
            className="w-full sm:w-auto px-7 h-12 rounded-2xl bg-zinc-900 hover:bg-zinc-800 active:scale-[0.99] disabled:opacity-60 text-white font-semibold text-sm inline-flex items-center justify-center gap-2 shadow-sm transition-all"
          >
            {submitting ? (
              <>
                <Loader2 className="w-4 h-4 animate-spin" />
                <span>Enviando avaliação...</span>
              </>
            ) : (
              <>
                <Send className="w-4 h-4 text-amber-300" />
                <span>Enviar Avaliação</span>
              </>
            )}
          </button>
        </form>
      </section>

      {/* Lista de avaliações registradas */}
      <section className="space-y-3">
        <div className="flex items-center justify-between">
          <h2 className="font-display text-xl font-bold text-zinc-900 flex items-center gap-2">
            <MessageSquareHeart className="w-5 h-5 text-amber-600" />
            <span>Avaliações Recentes</span>
          </h2>
          <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-white border border-stone-200 text-xs font-bold text-zinc-800">
            <Star className="w-3.5 h-3.5 fill-amber-400 text-amber-500" />
            <span>{averageRating}</span>
            <span className="text-zinc-400 font-normal">
              ({feedbacks.length})
            </span>
          </div>
        </div>

        {feedbacks.length === 0 ? (
          <div className="bg-white rounded-3xl border border-stone-200/80 p-8 text-center text-sm text-zinc-500">
            Nenhuma avaliação enviada ainda. Seja o primeiro a avaliar!
          </div>
        ) : (
          <div className="space-y-3">
            {feedbacks.map((fb) => (
              <article
                key={fb.id}
                className="bg-white rounded-3xl border border-stone-200/80 p-4 sm:p-5 shadow-2xs space-y-2"
              >
                <div className="flex items-center justify-between gap-2">
                  <div>
                    <p className="text-sm font-bold text-zinc-900">
                      {fb.userName}
                    </p>
                    <p className="text-[11px] text-zinc-400">
                      {formatDateTimeBR(fb.createdAt)}
                    </p>
                  </div>
                  <div className="flex items-center gap-0.5" aria-label={`Nota ${fb.rating} de 5`}>
                    {[1, 2, 3, 4, 5].map((s) => (
                      <Star
                        key={s}
                        className={`w-4 h-4 ${
                          s <= fb.rating
                            ? 'fill-amber-400 text-amber-500'
                            : 'text-stone-200'
                        }`}
                      />
                    ))}
                  </div>
                </div>
                <p className="text-sm text-zinc-700 leading-relaxed">
                  {fb.comment}
                </p>
              </article>
            ))}
          </div>
        )}
      </section>
    </div>
  );
}
