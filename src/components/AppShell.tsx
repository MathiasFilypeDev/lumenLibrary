import React from 'react';
import {
  BookOpen,
  ShoppingBag,
  MessageCircleHeart,
  Star,
  LogOut,
  Cloud,
  HardDrive,
} from 'lucide-react';
import { AppScreen, UserProfile } from '../types/models';

interface AppShellProps {
  user: UserProfile;
  currentScreen: AppScreen;
  cartCount: number;
  isCloudMode: boolean;
  onNavigate: (screen: AppScreen) => void;
  onLogout: () => void;
  children: React.ReactNode;
}

export function AppShell({
  user,
  currentScreen,
  cartCount,
  isCloudMode,
  onNavigate,
  onLogout,
  children,
}: AppShellProps) {
  const showBottomNav =
    currentScreen === 'catalog' ||
    currentScreen === 'cart' ||
    currentScreen === 'chat' ||
    currentScreen === 'feedback';

  const navItems: Array<{
    screen: AppScreen;
    label: string;
    mobileLabel?: string;
    icon: React.ComponentType<{ className?: string }>;
    badge?: number;
  }> = [
    { screen: 'catalog', label: 'Catálogo', icon: BookOpen },
    { screen: 'cart', label: 'Carrinho', icon: ShoppingBag, badge: cartCount },
    { screen: 'chat', label: 'Atendimento IA', mobileLabel: 'Chat IA', icon: MessageCircleHeart },
    { screen: 'feedback', label: 'Avaliar App', mobileLabel: 'Avaliar', icon: Star },
  ];

  return (
    <div className="min-h-screen flex flex-col bg-[#FAF8F5] text-zinc-900">
      {/* Cabeçalho fixo superior */}
      <header className="sticky top-0 z-30 bg-[#FAF8F5]/90 backdrop-blur-md border-b border-stone-200/80">
        <div className="max-w-5xl mx-auto px-4 h-16 flex items-center justify-between gap-3">
          <button
            type="button"
            onClick={() => onNavigate('catalog')}
            className="flex items-center gap-2.5 text-left group focus:outline-none"
          >
            <div className="w-9 h-9 rounded-xl bg-zinc-900 text-amber-300 flex items-center justify-center shadow-sm group-hover:bg-zinc-800 transition-colors">
              <BookOpen className="w-5 h-5" />
            </div>
            <div>
              <span className="font-display font-bold text-lg tracking-tight text-zinc-900 block leading-none">
                Lumen Livros
              </span>
              <span className="text-[11px] text-zinc-500 flex items-center gap-1 mt-0.5">
                {isCloudMode ? (
                  <>
                    <Cloud className="w-3 h-3 text-emerald-600" />
                    <span>Firebase Cloud</span>
                  </>
                ) : (
                  <>
                    <HardDrive className="w-3 h-3 text-amber-600" />
                    <span>Demo Local Firestore</span>
                  </>
                )}
              </span>
            </div>
          </button>

          {/* Navegação desktop */}
          <nav className="hidden md:flex items-center gap-1.5" aria-label="Navegação principal">
            {navItems.map((item) => {
              const Icon = item.icon;
              const active = currentScreen === item.screen;
              return (
                <button
                  key={item.screen}
                  type="button"
                  onClick={() => onNavigate(item.screen)}
                  className={`relative flex items-center gap-2 px-3.5 py-2 rounded-xl text-sm font-medium transition-all ${
                    active
                      ? 'bg-zinc-900 text-white shadow-sm'
                      : 'text-zinc-600 hover:text-zinc-900 hover:bg-stone-200/60'
                  }`}
                >
                  <Icon className="w-4 h-4" />
                  <span>{item.label}</span>
                  {typeof item.badge === 'number' && item.badge > 0 && (
                    <span
                      className={`px-1.5 py-0.5 text-[11px] font-bold rounded-full leading-none ${
                        active ? 'bg-amber-400 text-zinc-950' : 'bg-amber-600 text-white'
                      }`}
                    >
                      {item.badge}
                    </span>
                  )}
                </button>
              );
            })}
          </nav>

          {/* Ações rápidas mobile + Sair */}
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => onNavigate('cart')}
              aria-label={`Abrir carrinho com ${cartCount} itens`}
              className="md:hidden relative w-10 h-10 rounded-xl bg-white border border-stone-200 flex items-center justify-center text-zinc-800 hover:bg-stone-100 active:scale-95 transition-all"
            >
              <ShoppingBag className="w-5 h-5" />
              {cartCount > 0 && (
                <span className="absolute -top-1.5 -right-1.5 min-w-5 h-5 px-1 rounded-full bg-amber-600 text-white text-[11px] font-bold flex items-center justify-center shadow-sm">
                  {cartCount}
                </span>
              )}
            </button>

            <div className="hidden sm:flex items-center gap-2 pl-2 border-l border-stone-200">
              <div className="text-right leading-tight">
                <p className="text-xs font-semibold text-zinc-800 max-w-[130px] truncate">
                  {user.name}
                </p>
                <p className="text-[11px] text-zinc-500 max-w-[130px] truncate">
                  {user.email}
                </p>
              </div>
            </div>

            <button
              type="button"
              onClick={onLogout}
              title="Sair da conta"
              aria-label="Sair da conta"
              className="h-10 px-3 rounded-xl border border-stone-200 bg-white text-zinc-600 hover:text-rose-700 hover:border-rose-200 hover:bg-rose-50 flex items-center gap-1.5 text-xs font-medium transition-colors"
            >
              <LogOut className="w-4 h-4" />
              <span className="hidden sm:inline">Sair</span>
            </button>
          </div>
        </div>
      </header>

      {/* Área principal */}
      <main
        className={`flex-1 w-full max-w-5xl mx-auto px-4 pt-5 ${
          showBottomNav ? 'pb-28 md:pb-10' : 'pb-10'
        }`}
      >
        {children}
      </main>

      {/* Barra inferior mobile na zona do polegar */}
      {showBottomNav && (
        <nav
          aria-label="Menu inferior"
          className="md:hidden fixed bottom-0 inset-x-0 z-30 bg-white/95 backdrop-blur-md border-t border-stone-200 px-2 pb-[max(0.5rem,env(safe-area-inset-bottom))] pt-1.5"
        >
          <div className="grid grid-cols-4 gap-1 max-w-md mx-auto">
            {navItems.map((item) => {
              const Icon = item.icon;
              const active = currentScreen === item.screen;
              return (
                <button
                  key={item.screen}
                  type="button"
                  onClick={() => onNavigate(item.screen)}
                  className={`relative flex flex-col items-center justify-center py-2 rounded-xl text-[11px] font-medium transition-colors ${
                    active
                      ? 'text-amber-700 bg-amber-50'
                      : 'text-zinc-500 hover:text-zinc-900'
                  }`}
                >
                  <div className="relative">
                    <Icon className="w-5 h-5" />
                    {typeof item.badge === 'number' && item.badge > 0 && (
                      <span className="absolute -top-1.5 -right-2 min-w-4 h-4 px-1 rounded-full bg-amber-600 text-white text-[10px] font-bold flex items-center justify-center">
                        {item.badge}
                      </span>
                    )}
                  </div>
                  <span className="mt-1 truncate max-w-full">
                    {item.mobileLabel || item.label}
                  </span>
                </button>
              );
            })}
          </div>
        </nav>
      )}
    </div>
  );
}
