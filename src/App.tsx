import { useEffect, useMemo, useState } from 'react';
import {
  Beaker,
  BookOpen,
  ClipboardCheck,
  Droplets,
  Flame,
  Moon,
  Search,
  Star,
  Sun,
  X,
  Zap,
} from 'lucide-react';
import { CHAPTERS, CHEMISTRY_LAWS } from './data/laws';
import { LawCard } from './components/LawCard';
import { QuizMode } from './components/QuizMode';
import type { ChapterId, FontScale } from './types/chemistry';

const STORAGE_KEYS = {
  favorites: 'chem3_favorites_v1',
  darkMode: 'chem3_dark_mode_v1',
  fontScale: 'chem3_font_scale_v1',
};

const CHAPTER_ICONS: Record<ChapterId, typeof Droplets> = {
  solutions: Droplets,
  'acids-bases': Beaker,
  redox: Flame,
  electrochemistry: Zap,
};

const FONT_SCALE_LABELS: Record<FontScale, string> = {
  normal: 'عادي',
  large: 'كبير',
  xlarge: 'أكبر',
};

function readInitialFavorites(): string[] {
  try {
    const raw = localStorage.getItem(STORAGE_KEYS.favorites);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed.filter((id) => typeof id === 'string') : [];
  } catch {
    return [];
  }
}

function readInitialDarkMode(): boolean {
  try {
    const raw = localStorage.getItem(STORAGE_KEYS.darkMode);
    if (raw === 'true') return true;
    if (raw === 'false') return false;
    return false;
  } catch {
    return false;
  }
}

function readInitialFontScale(): FontScale {
  try {
    const raw = localStorage.getItem(STORAGE_KEYS.fontScale);
    if (raw === 'normal' || raw === 'large' || raw === 'xlarge') return raw;
    return 'normal';
  } catch {
    return 'normal';
  }
}

export default function App() {
  const [activeChapter, setActiveChapter] = useState<ChapterId>('solutions');
  const [mode, setMode] = useState<'laws' | 'quiz'>('laws');
  const [searchQuery, setSearchQuery] = useState('');
  const [favoritesOnly, setFavoritesOnly] = useState(false);
  const [favorites, setFavorites] = useState<string[]>(readInitialFavorites);
  const [darkMode, setDarkMode] = useState<boolean>(readInitialDarkMode);
  const [fontScale, setFontScale] = useState<FontScale>(readInitialFontScale);

  // Sync dark mode class on <html>
  useEffect(() => {
    const root = document.documentElement;
    if (darkMode) {
      root.classList.add('dark');
    } else {
      root.classList.remove('dark');
    }
    try {
      localStorage.setItem(STORAGE_KEYS.darkMode, String(darkMode));
    } catch {
      // Ignore storage errors
    }
  }, [darkMode]);

  // Sync font scale attribute on <html>
  useEffect(() => {
    document.documentElement.setAttribute('data-font-scale', fontScale);
    try {
      localStorage.setItem(STORAGE_KEYS.fontScale, fontScale);
    } catch {
      // Ignore storage errors
    }
  }, [fontScale]);

  // Persist favorites
  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEYS.favorites, JSON.stringify(favorites));
    } catch {
      // Ignore storage errors
    }
  }, [favorites]);

  const toggleFavorite = (id: string) => {
    setFavorites((prev) =>
      prev.includes(id) ? prev.filter((item) => item !== id) : [...prev, id]
    );
  };

  const cycleFontScale = () => {
    setFontScale((prev) => {
      if (prev === 'normal') return 'large';
      if (prev === 'large') return 'xlarge';
      return 'normal';
    });
  };

  const activeChapterMeta = useMemo(
    () => CHAPTERS.find((c) => c.id === activeChapter) ?? CHAPTERS[0],
    [activeChapter]
  );

  const normalizedQuery = searchQuery.trim().toLowerCase();
  const isSearching = normalizedQuery.length > 0;

  const visibleLaws = useMemo(() => {
    return CHEMISTRY_LAWS.filter((law) => {
      if (favoritesOnly && !favorites.includes(law.id)) return false;

      if (isSearching) {
        const haystack = [
          law.name,
          law.rawFormula,
          law.whenToUse,
          law.example.question,
          law.keywords.join(' '),
          law.symbols.map((s) => `${s.symbol} ${s.meaning} ${s.unit ?? ''}`).join(' '),
        ]
          .join(' ')
          .toLowerCase();
        return haystack.includes(normalizedQuery);
      }

      if (favoritesOnly) return true;
      return law.chapterId === activeChapter;
    });
  }, [activeChapter, favorites, favoritesOnly, isSearching, normalizedQuery]);

  const getChapterTitle = (id: ChapterId) =>
    CHAPTERS.find((c) => c.id === id)?.title ?? '';

  const handleSelectChapter = (id: ChapterId) => {
    setActiveChapter(id);
    setMode('laws');
    setFavoritesOnly(false);
    setSearchQuery('');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  return (
    <div className="min-h-screen flex flex-col bg-[#f6f8fa] dark:bg-[#0d1218] text-[#141923] dark:text-[#edf1f5] transition-colors duration-200">
      {/* Top Bar — 3 clean zones on desktop, compact 56px bar on mobile */}
      <header className="sticky top-0 z-30 h-14 md:h-16 bg-white/95 dark:bg-[#11161f]/95 backdrop-blur-md border-b border-[#e3e7ee] dark:border-[#222c3b]">
        <div className="max-w-7xl mx-auto h-full px-4 sm:px-6 lg:px-8 flex items-center justify-between gap-8">
          {/* Zone 1: Single-line Brand Wordmark */}
          <button
            type="button"
            onClick={() => handleSelectChapter('solutions')}
            className="font-display font-bold text-[1.06rem] md:text-[1.16rem] text-[#141923] dark:text-[#f8fafc] whitespace-nowrap shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#0d6e6e] rounded-md"
          >
            قوانين الكيمياء
          </button>

          {/* Zone 2: 4 Chapter Navigation Links (desktop) */}
          <nav
            aria-label="فصول الكيمياء"
            className="hidden md:flex items-center gap-6 lg:gap-7 text-[0.9rem] font-medium"
          >
            {CHAPTERS.map((chapter) => {
              const isActive = mode === 'laws' && !favoritesOnly && !isSearching && activeChapter === chapter.id;
              return (
                <button
                  key={chapter.id}
                  type="button"
                  onClick={() => handleSelectChapter(chapter.id)}
                  className={`relative py-2 whitespace-nowrap shrink-0 transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#0d6e6e] rounded-sm ${
                    isActive
                      ? 'text-[#0d6e6e] dark:text-[#4fd1cc] font-semibold'
                      : 'text-[#525c6c] dark:text-[#9fb0c4] hover:text-[#141923] dark:hover:text-[#f1f5f9]'
                  }`}
                >
                  {chapter.title}
                  {isActive && (
                    <span
                      aria-hidden="true"
                      className="absolute bottom-0 right-0 left-0 h-[2px] rounded-full bg-[#0d6e6e] dark:bg-[#2cb5b0]"
                    />
                  )}
                </button>
              );
            })}
          </nav>

          {/* Zone 3: Primary Mode Action */}
          <button
            type="button"
            onClick={() => {
              setMode((prev) => (prev === 'quiz' ? 'laws' : 'quiz'));
              window.scrollTo({ top: 0, behavior: 'smooth' });
            }}
            className={`inline-flex items-center justify-center gap-2 min-h-[40px] px-4 rounded-xl text-[0.86rem] font-semibold whitespace-nowrap shrink-0 transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#0d6e6e] ${
              mode === 'quiz'
                ? 'bg-[#e8f4f4] dark:bg-[#173333] text-[#0d6e6e] dark:text-[#5ce0db]'
                : 'bg-[#0d6e6e] dark:bg-[#2cb5b0] text-white dark:text-[#0b1218] hover:bg-[#095757] dark:hover:bg-[#24a19c]'
            }`}
          >
            {mode === 'quiz' ? (
              <>
                <BookOpen className="w-4 h-4" />
                <span>القوانين</span>
              </>
            ) : (
              <>
                <ClipboardCheck className="w-4 h-4" />
                <span>اختبر نفسك</span>
              </>
            )}
          </button>
        </div>
      </header>

      {/* Main Content */}
      <main className="flex-1 w-full max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-6 sm:pt-8 pb-24 md:pb-12">
        {/* Compact Workspace Utility Toolbar (Search, Favorites, Font Scale, Dark Mode) */}
        <section
          aria-label="أدوات المراجعة"
          className="flex flex-col sm:flex-row sm:items-center gap-3 mb-7"
        >
          {/* Quick Search */}
          {mode === 'laws' ? (
            <div className="relative flex-1">
              <Search
                className="w-4 h-4 text-[#7c8798] dark:text-[#6f7e94] absolute right-3.5 top-1/2 -translate-y-1/2 pointer-events-none"
                aria-hidden="true"
              />
              <input
                type="search"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="ابحث عن أي قانون أو رمز (مثل: المولارية، pH، فاراداي)..."
                aria-label="البحث عن قانون"
                className="w-full min-h-[44px] pr-10 pl-10 rounded-xl bg-white dark:bg-[#151b24] border border-[#dce1e8] dark:border-[#263143] text-[0.92rem] text-[#141923] dark:text-[#f1f5f9] placeholder:text-[#8892a2] dark:placeholder:text-[#6b7a90] focus:outline-none focus:border-[#0d6e6e] dark:focus:border-[#2cb5b0] transition-colors"
              />
              {searchQuery && (
                <button
                  type="button"
                  onClick={() => setSearchQuery('')}
                  aria-label="مسح البحث"
                  className="absolute left-1.5 top-1/2 -translate-y-1/2 min-h-[36px] min-w-[36px] flex items-center justify-center rounded-lg text-[#7c8798] hover:text-[#141923] dark:hover:text-[#edf1f5]"
                >
                  <X className="w-4 h-4" />
                </button>
              )}
            </div>
          ) : (
            <div className="flex-1 text-[0.88rem] text-[#647082] dark:text-[#94a3b8]">
              الصف الثالث الثانوي · المنهج السعودي
            </div>
          )}

          {/* Control Group: Favorites, Font Size, Dark Mode */}
          <div className="flex items-center gap-2 shrink-0 flex-wrap sm:flex-nowrap">
            {mode === 'laws' && (
              <button
                type="button"
                onClick={() => setFavoritesOnly((prev) => !prev)}
                aria-pressed={favoritesOnly}
                className={`inline-flex items-center justify-center gap-1.5 min-h-[44px] px-3.5 rounded-xl border text-[0.86rem] font-medium whitespace-nowrap shrink-0 transition-colors ${
                  favoritesOnly
                    ? 'bg-[#fef3c7] dark:bg-[#78350f]/35 border-[#f59e0b]/60 dark:border-[#d97706]/60 text-[#92400e] dark:text-[#fcd34d]'
                    : 'bg-white dark:bg-[#151b24] border-[#dce1e8] dark:border-[#263143] text-[#374151] dark:text-[#d5dce6] hover:border-[#cbd3df] dark:hover:border-[#344156]'
                }`}
              >
                <Star
                  className="w-4 h-4"
                  fill={favoritesOnly ? 'currentColor' : 'none'}
                />
                <span>المفضلة</span>
                <span className="tabular-nums opacity-75">({favorites.length})</span>
              </button>
            )}

            <button
              type="button"
              onClick={cycleFontScale}
              aria-label={`تغيير حجم الخط (الحالي: ${FONT_SCALE_LABELS[fontScale]})`}
              className="inline-flex items-center justify-center gap-1.5 min-h-[44px] px-3.5 rounded-xl bg-white dark:bg-[#151b24] border border-[#dce1e8] dark:border-[#263143] text-[#374151] dark:text-[#d5dce6] hover:border-[#cbd3df] dark:hover:border-[#344156] text-[0.86rem] font-medium whitespace-nowrap shrink-0 transition-colors"
            >
              <span className="font-display font-bold text-[0.95rem]">ع+</span>
              <span className="text-[0.82rem] text-[#647082] dark:text-[#94a3b8]">
                {FONT_SCALE_LABELS[fontScale]}
              </span>
            </button>

            <button
              type="button"
              onClick={() => setDarkMode((prev) => !prev)}
              aria-label={darkMode ? 'التبديل إلى الوضع النهاري' : 'التبديل إلى الوضع الليلي'}
              aria-pressed={darkMode}
              className="inline-flex items-center justify-center gap-1.5 min-h-[44px] min-w-[44px] px-3 rounded-xl bg-white dark:bg-[#151b24] border border-[#dce1e8] dark:border-[#263143] text-[#374151] dark:text-[#d5dce6] hover:border-[#cbd3df] dark:hover:border-[#344156] transition-colors shrink-0"
            >
              {darkMode ? <Sun className="w-4 h-4" /> : <Moon className="w-4 h-4" />}
              <span className="text-[0.82rem] font-medium hidden lg:inline">
                {darkMode ? 'نهاري' : 'ليلي'}
              </span>
            </button>
          </div>
        </section>

        {/* View Switch: Laws vs Quiz */}
        {mode === 'quiz' ? (
          <QuizMode
            initialChapter={favoritesOnly ? 'all' : activeChapter}
            favorites={favorites}
            onToggleFavorite={toggleFavorite}
            onExit={() => setMode('laws')}
          />
        ) : (
          <>
            {/* Editorial Chapter / Search Header */}
            <section className="mb-6 sm:mb-8">
              <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-2 pb-4 border-b border-[#e3e7ee] dark:border-[#222c3b]">
                <div>
                  <div className="text-[0.8rem] text-[#647082] dark:text-[#8f9cae] mb-1">
                    {isSearching
                      ? 'بحث شامل في جميع الفصول'
                      : favoritesOnly
                      ? 'القوانين المحفوظة في متصفحك'
                      : `كيمياء الصف الثالث الثانوي · ${activeChapterMeta.orderLabel}`}
                  </div>
                  <h1 className="font-display font-bold text-[1.6rem] sm:text-[2rem] leading-tight text-[#141923] dark:text-[#f8fafc]">
                    {isSearching
                      ? `نتائج البحث عن «${searchQuery.trim()}»`
                      : favoritesOnly
                      ? 'المفضلة'
                      : activeChapterMeta.title}
                  </h1>
                  {!isSearching && !favoritesOnly && (
                    <p className="text-[0.94rem] text-[#525c6c] dark:text-[#9fb0c4] mt-1 max-w-2xl">
                      {activeChapterMeta.description}
                    </p>
                  )}
                </div>

                <div className="text-[0.84rem] text-[#647082] dark:text-[#8f9cae] tabular-nums shrink-0">
                  {visibleLaws.length} {visibleLaws.length === 1 ? 'قانون' : visibleLaws.length === 2 ? 'قانونان' : visibleLaws.length <= 10 ? 'قوانين' : 'قانوناً'}
                </div>
              </div>
            </section>

            {/* Formula Cards Grid */}
            {visibleLaws.length === 0 ? (
              <div className="bg-white dark:bg-[#151b24] border border-[#e3e7ee] dark:border-[#252f3f] rounded-2xl p-8 sm:p-12 text-center">
                <p className="font-display font-semibold text-[1.08rem] text-[#141923] dark:text-[#f1f5f9] mb-2">
                  {favoritesOnly && !isSearching
                    ? 'لم تحفظ أي قانون في المفضلة بعد'
                    : 'لا توجد نتائج مطابقة لبحثك'}
                </p>
                <p className="text-[0.92rem] text-[#647082] dark:text-[#94a3b8] mb-5 max-w-md mx-auto">
                  {favoritesOnly && !isSearching
                    ? 'اضغط على أيقونة النجمة بجانب أي قانون لحفظه هنا للرجوع إليه بسرعة.'
                    : 'جرّب البحث باسم القانون أو أحد رموزه مثل: M، pH، Ka، Ksp، فاراداي، أو نيرنست.'}
                </p>
                <button
                  type="button"
                  onClick={() => {
                    setSearchQuery('');
                    setFavoritesOnly(false);
                  }}
                  className="min-h-[44px] px-5 rounded-xl bg-[#0d6e6e] dark:bg-[#2cb5b0] text-white dark:text-[#0b1218] text-[0.9rem] font-medium hover:bg-[#095757] dark:hover:bg-[#24a19c] transition-colors"
                >
                  عرض قوانين الفصل
                </button>
              </div>
            ) : (
              <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-2 gap-4 sm:gap-5">
                {visibleLaws.map((law) => (
                  <LawCard
                    key={law.id}
                    law={law}
                    chapterTitle={getChapterTitle(law.chapterId)}
                    isFavorite={favorites.includes(law.id)}
                    onToggleFavorite={toggleFavorite}
                    showChapterLabel={isSearching || favoritesOnly}
                  />
                ))}
              </div>
            )}
          </>
        )}
      </main>

      {/* Quiet Footer with exact required disclaimer */}
      <footer className="border-t border-[#e3e7ee] dark:border-[#222c3b] bg-white/60 dark:bg-[#11161f]/60 mb-[60px] md:mb-0">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-5 flex flex-col sm:flex-row items-center justify-between gap-2 text-[0.82rem] text-[#647082] dark:text-[#8f9cae]">
          <p className="font-medium text-[#475569] dark:text-[#a8b3c2]">
            تأكد من القوانين مع كتاب الوزارة
          </p>
          <p>مراجعة قوانين كيمياء الصف الثالث الثانوي · المنهج السعودي</p>
        </div>
      </footer>

      {/* Mobile Bottom 4-Tab Bar (60px height; combined with 56px header = 116px < 15% cap) */}
      <nav
        aria-label="التنقل بين الفصول"
        className="md:hidden fixed bottom-0 right-0 left-0 z-40 bg-white/95 dark:bg-[#11161f]/95 backdrop-blur-md border-t border-[#e3e7ee] dark:border-[#222c3b] pb-safe"
      >
        <div className="grid grid-cols-4 h-[60px]">
          {CHAPTERS.map((chapter) => {
            const Icon = CHAPTER_ICONS[chapter.id];
            const isActive = mode === 'laws' && !favoritesOnly && !isSearching && activeChapter === chapter.id;
            return (
              <button
                key={chapter.id}
                type="button"
                onClick={() => handleSelectChapter(chapter.id)}
                className={`flex flex-col items-center justify-center gap-0.5 min-h-[44px] transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-[#0d6e6e] ${
                  isActive
                    ? 'text-[#0d6e6e] dark:text-[#4fd1cc]'
                    : 'text-[#647082] dark:text-[#8f9cae]'
                }`}
              >
                <Icon
                  className="w-5 h-5"
                  strokeWidth={isActive ? 2.2 : 1.7}
                />
                <span className={`text-[0.68rem] leading-tight whitespace-nowrap ${isActive ? 'font-semibold' : 'font-medium'}`}>
                  {chapter.shortTitle}
                </span>
              </button>
            );
          })}
        </div>
      </nav>
    </div>
  );
}
