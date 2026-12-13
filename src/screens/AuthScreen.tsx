import React, { useState } from 'react';
import {
  BookOpen,
  Eye,
  EyeOff,
  Loader2,
  Mail,
  Lock,
  User,
  Sparkles,
  AlertCircle,
  ArrowRight,
} from 'lucide-react';
import { dataService } from '../services/dataService';

interface AuthScreenProps {
  isCloudMode: boolean;
  onSuccessToast: (message: string) => void;
}

export function AuthScreen({ isCloudMode, onSuccessToast }: AuthScreenProps) {
  const [mode, setMode] = useState<'login' | 'signup'>('login');
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const switchMode = (nextMode: 'login' | 'signup') => {
    setMode(nextMode);
    setError(null);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);

    const cleanEmail = email.trim();
    if (mode === 'signup' && name.trim().length < 2) {
      setError('Digite seu nome completo (mínimo 2 caracteres).');
      return;
    }
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(cleanEmail)) {
      setError('Digite um e-mail válido.');
      return;
    }
    if (password.length < 6) {
      setError('A senha deve conter no mínimo 6 caracteres.');
      return;
    }

    setLoading(true);
    try {
      if (mode === 'signup') {
        const user = await dataService.signUp(name, cleanEmail, password);
        onSuccessToast(`Conta criada com sucesso! Bem-vindo(a), ${user.name.split(' ')[0]}.`);
      } else {
        const user = await dataService.signIn(cleanEmail, password);
        onSuccessToast(`Bem-vindo(a) de volta, ${user.name.split(' ')[0]}!`);
      }
    } catch (err) {
      setError((err as Error).message || 'Não foi possível autenticar.');
    } finally {
      setLoading(false);
    }
  };

  const fillDemoCredentials = () => {
    setMode('login');
    setEmail('leitor@lumenlivros.com.br');
    setPassword('123456');
    setError(null);
  };

  return (
    <div className="min-h-screen bg-[#FAF8F5] flex flex-col justify-center px-4 py-8">
      <div className="w-full max-w-md mx-auto">
        {/* Identidade visual editorial */}
        <div className="text-center mb-7">
          <div className="inline-flex items-center justify-center w-14 h-14 rounded-2xl bg-zinc-900 text-amber-300 shadow-md mb-4">
            <BookOpen className="w-7 h-7" />
          </div>
          <h1 className="font-display text-3xl font-bold text-zinc-900 tracking-tight">
            Lumen Livros
          </h1>
          <p className="text-sm text-zinc-600 mt-1.5 max-w-xs mx-auto leading-relaxed">
            Sua livraria virtual de literatura, tecnologia, desenvolvimento pessoal e obras acadêmicas.
          </p>
        </div>

        {/* Cartão de Autenticação */}
        <div className="bg-white rounded-3xl shadow-sm border border-stone-200/90 p-6 sm:p-7">
          {/* Abas Entrar / Criar Conta */}
          <div
            role="tablist"
            aria-label="Modo de acesso"
            className="grid grid-cols-2 p-1 rounded-2xl bg-stone-100 mb-6"
          >
            <button
              type="button"
              role="tab"
              aria-selected={mode === 'login'}
              onClick={() => switchMode('login')}
              className={`py-2.5 rounded-xl text-sm font-semibold transition-all ${
                mode === 'login'
                  ? 'bg-white text-zinc-900 shadow-sm'
                  : 'text-zinc-500 hover:text-zinc-800'
              }`}
            >
              Entrar
            </button>
            <button
              type="button"
              role="tab"
              aria-selected={mode === 'signup'}
              onClick={() => switchMode('signup')}
              className={`py-2.5 rounded-xl text-sm font-semibold transition-all ${
                mode === 'signup'
                  ? 'bg-white text-zinc-900 shadow-sm'
                  : 'text-zinc-500 hover:text-zinc-800'
              }`}
            >
              Criar Conta
            </button>
          </div>

          {error && (
            <div
              role="alert"
              className="mb-5 flex items-start gap-2.5 rounded-2xl bg-rose-50 border border-rose-200 px-3.5 py-3 text-rose-800 text-sm animate-fade-up"
            >
              <AlertCircle className="w-4 h-4 shrink-0 mt-0.5 text-rose-600" />
              <span>{error}</span>
            </div>
          )}

          <form onSubmit={handleSubmit} noValidate className="space-y-4">
            {mode === 'signup' && (
              <div>
                <label
                  htmlFor="auth-name"
                  className="block text-xs font-semibold uppercase tracking-wider text-zinc-600 mb-1.5"
                >
                  Nome completo
                </label>
                <div className="relative">
                  <User className="w-4 h-4 text-zinc-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
                  <input
                    id="auth-name"
                    type="text"
                    autoComplete="name"
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    placeholder="Ex.: Ana Carolina Silva"
                    className="w-full h-12 pl-10 pr-4 rounded-2xl border border-stone-200 bg-stone-50/50 text-base md:text-sm text-zinc-900 placeholder:text-zinc-400 focus:bg-white focus:outline-none focus:ring-2 focus:ring-amber-500/40 focus:border-amber-600 transition-all"
                  />
                </div>
              </div>
            )}

            <div>
              <label
                htmlFor="auth-email"
                className="block text-xs font-semibold uppercase tracking-wider text-zinc-600 mb-1.5"
              >
                E-mail
              </label>
              <div className="relative">
                <Mail className="w-4 h-4 text-zinc-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
                <input
                  id="auth-email"
                  type="email"
                  autoComplete="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="voce@exemplo.com"
                  className="w-full h-12 pl-10 pr-4 rounded-2xl border border-stone-200 bg-stone-50/50 text-base md:text-sm text-zinc-900 placeholder:text-zinc-400 focus:bg-white focus:outline-none focus:ring-2 focus:ring-amber-500/40 focus:border-amber-600 transition-all"
                />
              </div>
            </div>

            <div>
              <label
                htmlFor="auth-password"
                className="block text-xs font-semibold uppercase tracking-wider text-zinc-600 mb-1.5"
              >
                Senha
              </label>
              <div className="relative">
                <Lock className="w-4 h-4 text-zinc-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
                <input
                  id="auth-password"
                  type={showPassword ? 'text' : 'password'}
                  autoComplete={mode === 'signup' ? 'new-password' : 'current-password'}
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="Mínimo 6 caracteres"
                  className="w-full h-12 pl-10 pr-12 rounded-2xl border border-stone-200 bg-stone-50/50 text-base md:text-sm text-zinc-900 placeholder:text-zinc-400 focus:bg-white focus:outline-none focus:ring-2 focus:ring-amber-500/40 focus:border-amber-600 transition-all"
                />
                <button
                  type="button"
                  onClick={() => setShowPassword((prev) => !prev)}
                  aria-label={showPassword ? 'Ocultar senha' : 'Mostrar senha'}
                  className="absolute right-3 top-1/2 -translate-y-1/2 p-1.5 text-zinc-400 hover:text-zinc-700"
                >
                  {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                </button>
              </div>
            </div>

            <button
              type="submit"
              disabled={loading}
              className="w-full h-12 mt-2 rounded-2xl bg-zinc-900 hover:bg-zinc-800 active:scale-[0.99] disabled:opacity-60 text-white font-semibold text-sm flex items-center justify-center gap-2 shadow-sm transition-all"
            >
              {loading ? (
                <>
                  <Loader2 className="w-4 h-4 animate-spin" />
                  <span>{mode === 'signup' ? 'Criando conta...' : 'Entrando...'}</span>
                </>
              ) : (
                <>
                  <span>{mode === 'signup' ? 'Criar Conta e Entrar' : 'Entrar na Livraria'}</span>
                  <ArrowRight className="w-4 h-4" />
                </>
              )}
            </button>
          </form>

          {!isCloudMode && mode === 'login' && (
            <div className="mt-5 pt-5 border-t border-stone-100">
              <button
                type="button"
                onClick={fillDemoCredentials}
                className="w-full py-2.5 px-3 rounded-2xl bg-amber-50 hover:bg-amber-100/80 border border-amber-200/80 text-amber-900 text-xs font-semibold flex items-center justify-center gap-2 transition-colors"
              >
                <Sparkles className="w-3.5 h-3.5 text-amber-600" />
                <span>Preencher conta demo (leitor@lumenlivros.com.br)</span>
              </button>
            </div>
          )}
        </div>

        <p className="text-center text-xs text-zinc-500 mt-5">
          Projeto Interdisciplinar III • Faculdade Focus •{' '}
          {isCloudMode ? 'Conectado ao Firebase' : 'Modo Demonstração Firestore Local'}
        </p>
      </div>
    </div>
  );
}
