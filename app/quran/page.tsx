"use client";

import React, { useEffect, useState, useCallback } from "react";
import Link from "next/link";
import {
  BookOpen,
  Search,
  ArrowRight,
  ChevronRight,
  ChevronLeft,
  BookmarkCheck,
} from "lucide-react";

interface Surah {
  number: number;
  name: string;
  englishName: string;
  numberOfAyahs: number;
  revelationType: string;
}

interface Ayah {
  number: number;
  numberInSurah: number;
  text: string;
  page: number;
  surah?: {
    number: number;
    name: string;
    revelationType: string;
  };
}

const TOTAL_PAGES = 604;

export default function QuranPage() {
  const [page, setPage] = useState<number>(1);
  const [ayahs, setAyahs] = useState<Ayah[]>([]);
  const [surahs, setSurahs] = useState<Surah[]>([]);
  const [search, setSearch] = useState("");
  const [loadingPage, setLoadingPage] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [flipDir, setFlipDir] = useState<"next" | "prev">("next");
  const [flipKey, setFlipKey] = useState(0);
  const [savedPage, setSavedPage] = useState<number | null>(null);

  // تحميل قائمة السور مرة واحدة للبحث والانتقال السريع
  useEffect(() => {
    fetch("https://api.alquran.cloud/v1/surah")
      .then((res) => res.json())
      .then((data) => {
        if (data?.data) setSurahs(data.data);
      })
      .catch(() => {});

    const lastPage = localStorage.getItem("last_quran_page");
    if (lastPage) {
      const parsed = Number(lastPage);
      if (!Number.isNaN(parsed) && parsed >= 1 && parsed <= TOTAL_PAGES) {
        setPage(parsed);
        setSavedPage(parsed);
      }
    }
  }, []);

  // جلب آيات الصفحة الحالية
  useEffect(() => {
    setLoadingPage(true);
    setError(null);
    localStorage.setItem("last_quran_page", String(page));
    setSavedPage(page);

    fetch(`https://api.alquran.cloud/v1/page/${page}/quran-uthmani`)
      .then((res) => res.json())
      .then((data) => {
        if (data?.data?.ayahs) {
          setAyahs(data.data.ayahs);
        } else {
          setError("تعذر تحميل صفحة المصحف.");
        }
      })
      .catch(() => setError("حدث خطأ في الاتصال بمصدر القرآن."))
      .finally(() => setLoadingPage(false));
  }, [page]);

  const goToPage = useCallback((target: number, dir?: "next" | "prev") => {
    const clamped = Math.max(1, Math.min(TOTAL_PAGES, target));
    setFlipDir(dir ?? (clamped >= page ? "next" : "prev"));
    setFlipKey((k) => k + 1);
    setPage(clamped);
  }, [page]);

  // دعم تقليب الصفحات بأسهم الكيبورد
  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (document.activeElement?.tagName === "INPUT") return;
      if (e.key === "ArrowLeft") goToPage(page + 1, "next");
      if (e.key === "ArrowRight") goToPage(page - 1, "prev");
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [page, goToPage]);

  const jumpToSurah = async (surahNumber: number) => {
    setLoadingPage(true);
    try {
      const res = await fetch(`https://api.alquran.cloud/v1/surah/${surahNumber}`);
      const data = await res.json();
      const firstAyahPage = data?.data?.ayahs?.[0]?.page;
      if (firstAyahPage) {
        goToPage(firstAyahPage);
      }
    } catch {
      setError("تعذر الانتقال إلى السورة.");
      setLoadingPage(false);
    }
  };

  const filteredSurahs = surahs.filter(
    (s) =>
      s.name.includes(search.trim()) ||
      s.englishName.toLowerCase().includes(search.trim().toLowerCase()) ||
      String(s.number) === search.trim()
  );

  // تجميع الآيات حسب السورة داخل نفس الصفحة
  const groupedBySurah = ayahs.reduce<
    { surahNumber: number; surahName: string; ayahs: Ayah[] }[]
  >((acc, ayah) => {
    const num = ayah.surah?.number ?? 0;
    const name = ayah.surah?.name ?? "";
    const last = acc[acc.length - 1];
    if (last && last.surahNumber === num) {
      last.ayahs.push(ayah);
    } else {
      acc.push({ surahNumber: num, surahName: name, ayahs: [ayah] });
    }
    return acc;
  }, []);

  const currentSurahTitle = groupedBySurah[0]?.surahName || "المصحف الشريف";
  const juzNumber = ayahs[0] ? Math.min(30, Math.ceil((ayahs[0].number / 6236) * 30) || 1) : 1;

  return (
    <div dir="rtl" className="min-h-screen bg-[#07111a] text-white px-3 md:px-8 py-6">
      <style>{`
        .book-perspective {
          perspective: 2200px;
        }
        @keyframes flipNext {
          0% {
            transform: rotateY(-28deg) scale(0.98);
            opacity: 0.45;
          }
          100% {
            transform: rotateY(0deg) scale(1);
            opacity: 1;
          }
        }
        @keyframes flipPrev {
          0% {
            transform: rotateY(28deg) scale(0.98);
            opacity: 0.45;
          }
          100% {
            transform: rotateY(0deg) scale(1);
            opacity: 1;
          }
        }
        .page-flip-next {
          transform-origin: right center;
          animation: flipNext 0.42s cubic-bezier(0.22, 1, 0.36, 1);
        }
        .page-flip-prev {
          transform-origin: left center;
          animation: flipPrev 0.42s cubic-bezier(0.22, 1, 0.36, 1);
        }
      `}</style>

      <div className="max-w-6xl mx-auto space-y-5">
        {/* الهيدر */}
        <header className="flex flex-wrap items-center justify-between gap-4 backdrop-blur-md bg-white/5 border border-white/10 rounded-2xl px-5 py-4">
          <div className="flex items-center gap-3">
            <BookOpen className="w-7 h-7 text-amber-400" />
            <div>
              <h1 className="text-xl md:text-2xl font-bold text-amber-400">
                المصحف الشريف — تقليب الصفحات
              </h1>
              {savedPage && (
                <p className="text-xs text-emerald-300 flex items-center gap-1 mt-0.5">
                  <BookmarkCheck className="w-3.5 h-3.5" />
                  آخر صفحة محفوظة: {savedPage} من {TOTAL_PAGES}
                </p>
              )}
            </div>
          </div>

          <Link
            href="/"
            className="inline-flex items-center gap-2 px-4 py-2 rounded-xl bg-white/10 hover:bg-white/20 text-sm transition"
          >
            <ArrowRight className="w-4 h-4" /> العودة للرئيسية
          </Link>
        </header>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
          {/* فهرس سريع للانتقال لأي سورة */}
          <aside className="lg:col-span-4 backdrop-blur-md bg-white/5 border border-white/10 rounded-2xl p-4 space-y-3 max-h-[76vh] flex flex-col">
            <div className="relative">
              <Search className="w-4 h-4 text-gray-400 absolute right-3 top-3" />
              <input
                type="text"
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder="انتقل إلى سورة بالاسم أو الرقم..."
                className="w-full pr-9 pl-3 py-2 rounded-xl bg-black/30 border border-white/10 text-sm focus:outline-none focus:border-amber-400"
              />
            </div>

            <div className="overflow-y-auto space-y-1.5 pr-1">
              {filteredSurahs.map((surah) => (
                <button
                  key={surah.number}
                  onClick={() => jumpToSurah(surah.number)}
                  className="w-full flex items-center justify-between px-3.5 py-2 rounded-xl text-sm bg-white/5 hover:bg-amber-400/20 hover:border-amber-400/40 border border-transparent text-gray-200 transition text-right"
                >
                  <span>
                    {surah.number}. {surah.name}
                  </span>
                  <span className="text-xs text-amber-300/80">{surah.numberOfAyahs} آية</span>
                </button>
              ))}
            </div>
          </aside>

          {/* صفحة المصحف القابلة للتقليب */}
          <section className="lg:col-span-8 space-y-4">
            <div className="book-perspective">
              <div
                key={flipKey}
                className={`${
                  flipDir === "next" ? "page-flip-next" : "page-flip-prev"
                } relative rounded-3xl bg-[#fbf6e9] text-[#1c1917] border-2 border-amber-500/50 shadow-[0_20px_60px_rgba(0,0,0,0.55)] p-6 md:p-10 min-h-[66vh] flex flex-col justify-between`}
              >
                {/* شريط معلومات الصفحة العلوي */}
                <div className="flex items-center justify-between text-xs md:text-sm text-amber-900/80 border-b border-amber-900/20 pb-3 mb-6 font-semibold">
                  <span>{currentSurahTitle}</span>
                  <span>الجزء {juzNumber}</span>
                  <span>صفحة {page}</span>
                </div>

                {error && (
                  <div className="p-4 rounded-xl bg-red-100 border border-red-300 text-red-800 text-sm my-auto text-center">
                    {error}
                  </div>
                )}

                {loadingPage ? (
                  <div className="my-auto text-center text-amber-900/70 text-lg py-16">
                    جاري تقليب الصفحة...
                  </div>
                ) : (
                  <div className="space-y-6 my-auto">
                    {groupedBySurah.map((group) => (
                      <div key={`${page}-${group.surahNumber}`} className="space-y-4">
                        {group.ayahs[0]?.numberInSurah === 1 && (
                          <div className="text-center py-2.5 px-4 rounded-xl bg-amber-900/10 border border-amber-900/20 font-bold text-amber-950 text-xl">
                            {group.surahName}
                          </div>
                        )}
                        <p className="leading-[2.65] text-2xl md:text-[30px] text-justify font-serif text-[#1c1917]">
                          {group.ayahs.map((ayah) => (
                            <span key={ayah.number} className="ml-1.5">
                              {ayah.text}{" "}
                              <span className="inline-flex items-center justify-center min-w-7 h-7 px-1.5 rounded-full border border-amber-700/60 text-amber-900 text-xs font-sans align-middle mx-0.5">
                                {ayah.numberInSurah}
                              </span>
                            </span>
                          ))}
                        </p>
                      </div>
                    ))}
                  </div>
                )}

                {/* رقم الصفحة السفلي */}
                <div className="mt-8 pt-3 border-t border-amber-900/20 flex items-center justify-between text-xs text-amber-900/70">
                  <span>استخدم الأسهم أو الأزرار للتقليب</span>
                  <span className="font-bold text-sm">{page} / {TOTAL_PAGES}</span>
                </div>
              </div>
            </div>

            {/* أزرار التحكم في التقليب والانتقال المباشر */}
            <div className="flex flex-wrap items-center justify-between gap-3 backdrop-blur-md bg-white/5 border border-white/10 rounded-2xl px-4 py-3">
              <button
                onClick={() => goToPage(page - 1, "prev")}
                disabled={page <= 1 || loadingPage}
                className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-white/10 hover:bg-amber-400 hover:text-black disabled:opacity-40 transition text-sm font-semibold cursor-pointer"
              >
                <ChevronRight className="w-4 h-4" /> الصفحة السابقة
              </button>

              <div className="flex items-center gap-2 text-sm">
                <span className="text-gray-300">رقم الصفحة:</span>
                <input
                  type="number"
                  min={1}
                  max={TOTAL_PAGES}
                  value={page}
                  onChange={(e) => {
                    const val = Number(e.target.value);
                    if (!Number.isNaN(val)) goToPage(val);
                  }}
                  className="w-20 px-2.5 py-1.5 rounded-xl bg-black/40 border border-white/15 text-center text-amber-300 font-bold focus:outline-none focus:border-amber-400"
                />
              </div>

              <button
                onClick={() => goToPage(page + 1, "next")}
                disabled={page >= TOTAL_PAGES || loadingPage}
                className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-amber-400 text-black hover:bg-amber-300 disabled:opacity-40 transition text-sm font-bold cursor-pointer"
              >
                الصفحة التالية <ChevronLeft className="w-4 h-4" />
              </button>
            </div>
          </section>
        </div>
      </div>
    </div>
  );
}
