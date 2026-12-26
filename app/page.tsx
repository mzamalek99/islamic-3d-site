"use client";

import React, { useState, useRef, useEffect } from "react";
import Link from "next/link";
import { Canvas, useFrame } from "@react-three/fiber";
import { OrbitControls, Stars, Float, MeshDistortMaterial } from "@react-three/drei";
import { BookOpen, Clock, Moon, Sparkles, RotateCcw } from "lucide-react";

// مجسم الهلال / النجم الـ 3D في الخلفية
function IslamicOrb() {
  const meshRef = useRef<any>(null);
  useFrame((state) => {
    if (meshRef.current) {
      meshRef.current.rotation.y += 0.005;
      meshRef.current.rotation.x = Math.sin(state.clock.elapsedTime * 0.5) * 0.1;
    }
  });

  return (
    <Float speed={2} rotationIntensity={0.5} floatIntensity={1}>
      <mesh ref={meshRef} position={[0, 0.5, 0]}>
        <torusKnotGeometry args={[1.2, 0.35, 128, 32]} />
        <MeshDistortMaterial
          color="#d4af37"
          roughness={0.2}
          metalness={0.85}
          distort={0.2}
          speed={1.5}
        />
      </mesh>
    </Float>
  );
}

export default function Home() {
  const [count, setCount] = useState(0);
  const [dhikr, setDhikr] = useState("سبحان الله");
  const [year, setYear] = useState<number>(2026);

  useEffect(() => {
    setYear(new Date().getFullYear());
  }, []);

  const adhkarList = ["سبحان الله", "الحمد لله", "لا إله إلا الله", "الله أكبر"];

  const handleTasbeeh = () => {
    setCount((prev) => prev + 1);
  };

  return (
    <div dir="rtl" className="relative min-h-screen bg-[#07111a] text-white overflow-hidden font-sans">
      {/* خلفية الـ 3D التفاعلية */}
      <div className="fixed inset-0 z-0 opacity-75">
        <Canvas camera={{ position: [0, 0, 5], fov: 50 }}>
          <ambientLight intensity={0.6} />
          <directionalLight position={[5, 5, 5]} intensity={1.5} color="#fff4d2" />
          <pointLight position={[-5, -5, -5]} intensity={0.8} color="#10b981" />
          <Stars radius={100} depth={50} count={3000} factor={4} saturation={0} fade speed={1} />
          <IslamicOrb />
          <OrbitControls enableZoom={false} enablePan={false} autoRotate autoRotateSpeed={0.5} />
        </Canvas>
      </div>

      {/* المحتوى الأمامي */}
      <main className="relative z-10 flex flex-col items-center justify-between min-h-screen px-6 py-10 max-w-6xl mx-auto">
        {/* الهيدر */}
        <header className="w-full flex justify-between items-center backdrop-blur-md bg-white/5 border border-white/10 rounded-2xl px-6 py-4">
          <div className="flex items-center gap-3">
            <Moon className="text-amber-400 w-7 h-7" />
            <h1 className="text-2xl font-bold tracking-wide text-amber-400">نور الهداية</h1>
          </div>
          <nav className="hidden md:flex gap-6 text-sm text-gray-200">
            <Link href="/quran" className="hover:text-amber-400 transition">
              القرآن الكريم
            </Link>
            <a href="#adhkar" className="hover:text-amber-400 transition">
              الأذكار
            </a>
            <a href="#prayer" className="hover:text-amber-400 transition">
              مواقيت الصلاة
            </a>
          </nav>
        </header>

        {/* الجزء الرئيسي والسبحة التفاعلية */}
        <section className="flex flex-col items-center text-center my-12">
          <span className="px-4 py-1.5 rounded-full bg-emerald-500/20 text-emerald-300 border border-emerald-500/30 text-xs mb-4">
            منصة إسلامية ثلاثية الأبعاد
          </span>
          <h2 className="text-4xl md:text-6xl font-extrabold mb-4 leading-tight">
            أَلَا بِذِكْرِ اللَّهِ <span className="text-amber-400">تَطْمَئِنُّ الْقُلُوبُ</span>
          </h2>
          <p className="text-gray-300 max-w-xl mb-8 text-base md:text-lg">
            تصفح القرآن الكريم، حافظ على أذكارك اليومية، وتابع مواقيت الصلاة في تجربة روحانية هادئة وحديثة.
          </p>

          {/* السبحة التفاعلية */}
          <div className="backdrop-blur-xl bg-white/10 border border-white/20 rounded-3xl p-6 w-full max-w-sm shadow-2xl">
            <div className="flex justify-center gap-2 mb-4 flex-wrap">
              {adhkarList.map((item) => (
                <button
                  key={item}
                  onClick={() => {
                    setDhikr(item);
                    setCount(0);
                  }}
                  className={`px-3 py-1 rounded-full text-xs transition ${
                    dhikr === item
                      ? "bg-amber-400 text-black font-bold"
                      : "bg-white/10 text-gray-200 hover:bg-white/20"
                  }`}
                >
                  {item}
                </button>
              ))}
            </div>

            <button
              onClick={handleTasbeeh}
              className="w-36 h-36 mx-auto rounded-full bg-gradient-to-br from-emerald-500 to-teal-700 border-4 border-amber-400/70 shadow-lg hover:scale-105 active:scale-95 transition flex flex-col items-center justify-center cursor-pointer"
            >
              <span className="text-4xl font-bold text-white">{count}</span>
              <span className="text-xs text-emerald-100 mt-1">{dhikr}</span>
            </button>

            <button
              onClick={() => setCount(0)}
              className="mt-4 inline-flex items-center gap-1.5 text-xs text-gray-300 hover:text-amber-400 transition"
            >
              <RotateCcw className="w-3.5 h-3.5" /> تصفير العداد
            </button>
          </div>
        </section>

        {/* الأقسام الرئيسية (قابلة للتوسع مستقبلاً) */}
        <section className="grid grid-cols-1 md:grid-cols-3 gap-6 w-full">
          <Link
            href="/quran"
            id="quran"
            className="block backdrop-blur-md bg-white/5 border border-white/10 rounded-2xl p-6 hover:border-amber-400/50 transition"
          >
            <BookOpen className="w-8 h-8 text-amber-400 mb-3" />
            <h3 className="text-xl font-bold mb-2">القرآن الكريم</h3>
            <p className="text-sm text-gray-300">
              قراءة مريحة، بحث فوري في الآيات، وحفظ آخر موضع قراءة.
            </p>
          </Link>

          <div
            id="adhkar"
            className="backdrop-blur-md bg-white/5 border border-white/10 rounded-2xl p-6 hover:border-amber-400/50 transition"
          >
            <Sparkles className="w-8 h-8 text-emerald-400 mb-3" />
            <h3 className="text-xl font-bold mb-2">حصن المسلم</h3>
            <p className="text-sm text-gray-300">
              أذكار الصباح والمساء، النوم، وبعد الصلاة بعداد تلقائي ذكي.
            </p>
          </div>

          <div
            id="prayer"
            className="backdrop-blur-md bg-white/5 border border-white/10 rounded-2xl p-6 hover:border-amber-400/50 transition"
          >
            <Clock className="w-8 h-8 text-sky-400 mb-3" />
            <h3 className="text-xl font-bold mb-2">مواقيت الصلاة</h3>
            <p className="text-sm text-gray-300">
              مواقيت دقيقة حسب موقعك الجغرافي مع اتجاه القبلة والتنبيهات.
            </p>
          </div>
        </section>

        <footer className="mt-12 text-xs text-gray-400">
          © {year} نور الهداية - جميع الحقوق محفوظة
        </footer>
      </main>
    </div>
  );
}
