"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import { BookOpen, Search, ArrowRight, BookmarkCheck } from "lucide-react";

interface Surah {
  number: number;
  name: string;
  englishName: string;
  numberOfAyahs: number;
  revelationType: string;
}

interface Ayah {
  numberInSurah: number;
  text: string;
}

export default function QuranPage() {
  const [surahs, setSurahs] = useState<Surah[]>([]);
  const [selectedSurah, setSelectedSurah] = useState<number>(1);
  const [ayahs, setAyahs] = useState<Ayah[]>([]);
  const [search, setSearch] = useState("");
  const [loadingSurahs, setLoadingSurahs] = useState(true);
  const [loadingAyahs, setLoadingAyahs] = useState(false);
  const [savedSurah, setSavedSurah] = useState<number | null>(null);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    const last = localStorage.getItem("last_quran_surah");
    if (last) {
      const parsed = Number(last);
      if (!Number.isNaN(parsed) && parsed >= 1 && parsed <= 114) {
        setSavedSurah(parsed);
        setSelectedSurah(parsed);
      }
    }

    fetch("https://api.alquran.cloud/v1/surah")
      .then((res) => res.json())
      .then((data) => {
        if (data?.data) {
          setSurahs(data.data);
        } else {
          setError("تعذر تحميل قائمة السور.");
        }
      })
      .catch(() => setError("حدث خطأ في الاتصال بمصدر القرآن."))
      .finally(() => setLoadingSurahs(false));
  }, []);

  useEffect(() => {
    setLoadingAyahs(true);
    setError(null);
    localStorage.setItem("last_quran_surah", String(selectedSurah));
    setSavedSurah(selectedSurah);

    fetch(`https://api.alquran.cloud/v1/surah/${selectedSurah}/quran-uthmani`)
      .then((res) => res.json())
      .then((data) => {
        if (data?.data?.ayahs) {
          setAyahs(data.data.ayahs);
        } else {
          setError("تعذر تحميل آيات السورة.");
        }
      })
      .catch(() => setError("تعذر جلب الآيات حالياً."))
      .finally(() => setLoadingAyahs(false));
  }, [selectedSurah]);

  const filteredSurahs = surahs.filter(
    (s) =>
      s.name.includes(search.trim()) ||
      s.englishName.toLowerCase().includes(search.trim().toLowerCase()) ||
      String(s.number) === search.trim()
  );

  const currentSurahObj = surahs.find((s) => s.number === selectedSurah);

  return (
    <div dir="rtl" className="min-h-screen bg-[#07111a] text-white px-4 md:px-8 py-8">
      <div className="max-w-6xl mx-auto space-y-6">
        <header className="flex flex-wrap items-center justify-between gap-4 backdrop-blur-md bg-white/5 border border-white/10 rounded-2xl px-6 py-4">
          <div className="flex items-center gap-3">
            <BookOpen className="w-7 h-7 text-amber-400" />
            <div>
              <h1 className="text-xl md:text-2xl font-bold text-amber-400">القرآن الكريم</h1>
              {savedSurah && (
                <p className="text-xs text-emerald-300 flex items-center gap-1 mt-0.5">
                  <BookmarkCheck className="w-3.5 h-3.5" />
                  آخر قراءة محفوظة: سورة رقم {savedSurah}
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

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
          {/* قائمة السور */}
          <aside className="lg:col-span-4 backdrop-blur-md bg-white/5 border border-white/10 rounded-2xl p-4 space-y-3 max-h-[75vh] flex flex-col">
            <div className="relative">
              <Search className="w-4 h-4 text-gray-400 absolute right-3 top-3" />
              <input
                type="text"
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder="ابحث باسم أو رقم السورة..."
                className="w-full pr-9 pl-3 py-2 rounded-xl bg-black/30 border border-white/10 text-sm focus:outline-none focus:border-amber-400"
              />
            </div>

            <div className="overflow-y-auto space-y-1.5 pr-1">
              {loadingSurahs ? (
                <p className="text-sm text-gray-400 py-4 text-center">جاري تحميل السور...</p>
              ) : (
                filteredSurahs.map((surah) => (
                  <button
                    key={surah.number}
                    onClick={() => setSelectedSurah(surah.number)}
                    className={`w-full flex items-center justify-between px-3.5 py-2.5 rounded-xl text-sm transition text-right ${
                      selectedSurah === surah.number
                        ? "bg-amber-400 text-black font-bold"
                        : "bg-white/5 hover:bg-white/10 text-gray-200"
                    }`}
                  >
                    <span>
                      {surah.number}. {surah.name}
                    </span>
                    <span className="text-xs opacity-80">{surah.numberOfAyahs} آية</span>
                  </button>
                ))
              )}
            </div>
          </aside>

          {/* عرض الآيات */}
          <section className="lg:col-span-8 backdrop-blur-md bg-white/5 border border-white/10 rounded-2xl p-6 min-h-[60vh]">
            {currentSurahObj && (
              <div className="border-b border-white/10 pb-4 mb-6 flex items-center justify-between">
                <div>
                  <h2 className="text-2xl font-bold text-amber-400">{currentSurahObj.name}</h2>
                  <p className="text-xs text-gray-400 mt-1">
                    {currentSurahObj.revelationType === "Meccan" ? "مكية" : "مدنية"} •{" "}
                    {currentSurahObj.numberOfAyahs} آية
                  </p>
                </div>
              </div>
            )}

            {error && (
              <div className="p-4 rounded-xl bg-red-500/20 border border-red-500/40 text-red-200 text-sm mb-4">
                {error}
              </div>
            )}

            {loadingAyahs ? (
              <p className="text-gray-300 text-center py-16">جاري تحميل الآيات...</p>
            ) : (
              <div className="leading-[2.6] text-2xl md:text-3xl text-amber-50/95 font-serif">
                {ayahs.map((ayah) => (
                  <span key={ayah.numberInSurah} className="ml-2">
                    {ayah.text}{" "}
                    <span className="inline-flex items-center justify-center w-8 h-8 rounded-full border border-amber-400/60 text-amber-300 text-xs font-sans mx-1">
                      {ayah.numberInSurah}
                    </span>
                  </span>
                ))}
              </div>
            )}
          </section>
        </div>
      </div>
    </div>
  );
}