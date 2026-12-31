"use client";

import { Check, Calendar, Info, Search, ShieldCheck, Clock, Handshake } from "lucide-react";
import { useRef, useState, useEffect } from "react";
import { cn } from "@/lib/utils";

const BANNED_WORDS = ["anjing", "bangsat", "kontol", "memek", "ngentot", "tai", "bajingan", "goblok"];

const FACILITY_OPTIONS = [
  { value: "Kamar Mandi Dalam", label: "KM Dalam" },
  { value: "Kamar Mandi Luar", label: "KM Luar" },
  { value: "Fully Furnished", label: "Furnished" },
  { value: "Water Heater", label: "Water Heater" },
  { value: "AC", label: "AC" },
  { value: "Listrik Token", label: "Token Listrik" },
  { value: "Dapur Bersama", label: "Dapur Bersama" },
  { value: "Parkir", label: "Parkir" },
  { value: "Akses 24 Jam", label: "Akses 24 Jam" },
];

// Dicocokkan per kata utuh, supaya "lantai", "santai", "pantai" tidak ikut terblokir
const containsBadWord = (text: string) => {
  const words = text.toLowerCase().split(/[^a-z]+/);
  return words.some((word) => BANNED_WORDS.includes(word));
};

// Tanggal hari ini menurut zona waktu perangkat user (bukan UTC)
const getLocalToday = () => {
  const now = new Date();
  const year = now.getFullYear();
  const month = String(now.getMonth() + 1).padStart(2, "0");
  const day = String(now.getDate()).padStart(2, "0");
  return `${year}-${month}-${day}`;
};

export default function KosCriteriaSection() {
  const [name, setName] = useState("");
  const [city, setCity] = useState("");
  const [location, setLocation] = useState("");
  const [gender, setGender] = useState<string>();
  const [budget, setBudget] = useState("");
  const sectionRef = useRef<HTMLElement>(null);
  const [isVisible, setIsVisible] = useState(false);
  const hasAnimated = useRef(false);
  const [recommendation, setRecommendation] = useState<string>();
  const [facilities, setFacilities] = useState<string[]>([]);
  const [date, setDate] = useState("");
  const formattedDate = date ? date.split("-").reverse().join("-") : "-";
  const [notes, setNotes] = useState("");
  const [today, setToday] = useState("");

  const isFormValid = Boolean(name.trim() && city.trim() && location.trim() && gender && recommendation && date);

  const handleSubmit = () => {
    if (!isFormValid) return;

    if (containsBadWord(notes)) {
      alert("Catatan tambahan mengandung kata yang tidak diperbolehkan.");
      return;
    }

    // Atribut min tidak mencegah tanggal lampau yang diketik manual
    if (date < getLocalToday()) {
      alert("Rencana tanggal huni tidak boleh sebelum hari ini.");
      return;
    }

    const message = [
      "Halo Baboo Kos",
      "",
      "Saya ingin mencari kos dengan kriteria berikut:",
      "",
      `*Nama:* ${name.trim()}`,
      `*Jenis Kos:* ${gender}`,
      `*Kabupaten/Kota:* ${city.trim()}`,
      `*Lokasi Spesifik:* ${location.trim()}`,
      `*Fasilitas:* ${facilities.length > 0 ? facilities.join(", ") : "Tidak ada preferensi khusus"}`,
      `*Budget per Bulan:* ${budget ? `Rp ${Number(budget).toLocaleString("id-ID")}` : "-"}`,
      `*Jumlah Rekomendasi:* ${recommendation} Kos`,
      `*Rencana Tanggal Huni:* ${formattedDate}`,
      `*Catatan Tambahan:* ${notes.trim() || "-"}`,
      "",
      "Terima kasih",
    ].join("\n");

    const encoded = encodeURIComponent(message);
    const phone = "6287785338441";
    const url = `https://wa.me/${phone}?text=${encoded}`;

    window.open(url, "_blank", "noopener,noreferrer");
  };

  const toggleFacility = (item: string) => {
    setFacilities((prev) => (prev.includes(item) ? prev.filter((f) => f !== item) : [...prev, item]));
  };

  // Diisi di browser agar tidak terjadi hydration mismatch
  useEffect(() => {
    setToday(getLocalToday());
  }, []);

  useEffect(() => {
    const observer = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting && !hasAnimated.current) {
          hasAnimated.current = true;
          setIsVisible(true);
        }
      },
      { threshold: 0.1 },
    );

    if (sectionRef.current) observer.observe(sectionRef.current);

    return () => observer.disconnect();
  }, []);

  return (
    <section ref={sectionRef} className={cn("flex", "flex-col", "items-center", "bg-[#FAFAFA]", "mx-auto", "px-4", "md:px-8", "py-16", "md:py-24", "w-full", "max-w-[1280px]", "overflow-hidden")}>
      {/* ================= HEADER ================= */}
      <div className={cn("flex", "flex-col", "items-center", "mb-10", "max-w-4xl", "text-center")}>
        <h3 className={cn("mb-2 font-bold text-[#495C29] text-sm md:text-base transition-all duration-700 ease-out", isVisible ? "translate-y-0 opacity-100" : "translate-y-6 opacity-0")}>Form Kriteria Kos</h3>

        <h2 className={cn("mb-4", "font-bold", "text-slate-900", "text-3xl", "md:text-5xl", "tracking-tight", "transition-all", "duration-700", "ease-out", "delay-150", isVisible ? "translate-y-0 opacity-100" : "translate-y-6 opacity-0")}>
          Temukan Kos Sesuai Kebutuhan Anda
        </h2>

        <p className={cn("mb-6", "font-medium", "text-zinc-500", "text-sm", "md:text-base", "leading-relaxed", "transition-all", "duration-700", "ease-out", "delay-300", isVisible ? "translate-y-0 opacity-100" : "translate-y-6 opacity-0")}>
          Isi kriteria kos yang anda inginkan. Tim Baboo Kos akan membantu mencarikan rekomendasi terbaik sesuai kebutuhan dan budget anda.
        </p>
      </div>

      <div className="max-w-7xl mx-auto grid lg:grid-cols-[1fr_420px] gap-10">
        {/* ================= LEFT FORM ================= */}
        <div className="bg-white rounded-[2rem] p-6 md:p-10 shadow-sm border border-zinc-100">
          <h3 className="font-bold text-[#495C29] text-lg mb-10 text-center">FORM KRITERIA KOS CUSTOMERS BABOO KOS</h3>

          <div className="grid md:grid-cols-2 gap-8">
            {/* Nama */}
            <Input label="Nama Lengkap" placeholder="Masukkan nama lengkap Anda" value={name} onChange={setName} />
            {/* Jenis Kos */}
            <div>
              <label className="block mb-3 text-sm font-bold text-zinc-800">Jenis Kos</label>
              <div className="flex flex-wrap gap-3 text-zinc-800">
                {["Putra", "Putri", "Pasutri", "Campur"].map((item) => (
                  <button type="button" key={item} aria-pressed={gender === item} onClick={() => setGender(item)} className={cn("flex-1 flex items-center gap-2 px-5 py-2.5 rounded-xl border text-sm", gender === item ? "border-[#495C29] bg-[#EEF3E8]" : "border-zinc-200")}>
                    <span className={cn("w-4 h-4 rounded-full border flex items-center justify-center", gender === item ? "border-[#495C29]" : "border-zinc-300")}>
                      {gender === item && <span className="w-2 h-2 bg-[#495C29] rounded-full" />}
                    </span>
                    {item}
                  </button>
                ))}
              </div>
            </div>

            <Input label="Kabupaten / Kota Kos" placeholder="Contoh: Sleman" value={city} onChange={setCity} />

            <Input label="Lokasi spesifik yang diharapkan" placeholder="Contoh: Dekat kampus UGM, Seturan" value={location} onChange={setLocation} />
          </div>

          {/* ================= FASILITAS ================= */}
          <div className="mt-12">
            <label className="block text-sm font-bold mb-4 text-zinc-800">Fasilitas yang diinginkan</label>

            <div className="grid grid-cols-2 md:grid-cols-3 gap-3 text-zinc-800">
              {FACILITY_OPTIONS.map(({ value, label }) => {
                const active = facilities.includes(value);
                return (
                  <button type="button" key={value} aria-pressed={active} onClick={() => toggleFacility(value)} className={cn("flex items-center gap-2 px-3 py-3 rounded-xl border text-xs lg:text-sm text-left w-full", active ? "border-[#495C29] bg-[#EEF3E8]" : "border-zinc-200")}>
                    <span className={cn("w-5 h-5 shrink-0 rounded-full border flex items-center justify-center", active ? "bg-[#495C29] border-[#495C29]" : "border-zinc-300")}>
                      {active && <Check size={14} className="text-white" />}
                    </span>
                    <span className="truncate">{label}</span>
                  </button>
                );
              })}
            </div>
          </div>

          {/* ================= BUDGET & REKOMENDASI ================= */}
          <div className="grid md:grid-cols-2 gap-8 mt-12">
            <div>
              <label className="block text-sm font-bold mb-3 text-zinc-800">Budget per Bulan</label>

              <div className="flex items-center border border-zinc-200 rounded-xl overflow-hidden text-zinc-400">
                <span className="px-4 text-zinc-500">Rp</span>

                <input
                  type="text"
                  inputMode="numeric"
                  value={budget ? Number(budget).toLocaleString("id-ID") : ""}
                  onChange={(e) => setBudget(e.target.value.replace(/\D/g, "").slice(0, 12))}
                  placeholder="Contoh: 1.500.000"
                  className="w-full px-4 py-3 outline-none text-zinc-800"
                />
              </div>
            </div>

            <div>
              <label className="block text-sm font-bold mb-3 text-zinc-800">Jumlah Rekomendasi yang diinginkan</label>
              <div className="flex gap-4">
                {["3", "4"].map((num) => (
                  <button
                    type="button"
                    key={num}
                    aria-pressed={recommendation === num}
                    onClick={() => setRecommendation(num)}
                    className={cn("flex-1 flex items-center gap-2 px-5 py-2.5 rounded-xl border text-sm text-zinc-800", recommendation === num ? "border-[#495C29] bg-[#EEF3E8]" : "border-zinc-200")}
                  >
                    <span className={cn("w-4 h-4 rounded-full border flex items-center justify-center", recommendation === num ? "border-[#495C29]" : "border-zinc-300")}>
                      {recommendation === num && <span className="w-2 h-2 bg-[#495C29] rounded-full" />}
                    </span>
                    {num} Kos
                  </button>
                ))}
              </div>
            </div>
          </div>

          {/* ================= TANGGAL & CATATAN ================= */}
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-8 mt-12">
            <div>
              <label className="block text-sm font-bold mb-3 text-zinc-800">Rencana tanggal dihuni</label>
              <div className="relative">
                <input
                  type="date"
                  value={date}
                  min={today}
                  onChange={(e) => setDate(e.target.value)}
                  className="w-full h-[52px] border border-zinc-200 rounded-xl px-4 pr-12 outline-none text-zinc-800 appearance-none [&::-webkit-calendar-picker-indicator]:opacity-0 [&::-webkit-calendar-picker-indicator]:absolute [&::-webkit-calendar-picker-indicator]:right-0 [&::-webkit-calendar-picker-indicator]:w-12 [&::-webkit-calendar-picker-indicator]:h-full [&::-webkit-calendar-picker-indicator]:cursor-pointer"
                />
                <Calendar size={18} className="absolute right-4 top-1/2 -translate-y-1/2 text-zinc-400 pointer-events-none" />
              </div>
            </div>

            <div>
              <label className="block text-sm font-bold mb-3 text-zinc-800">Catatan Tambahan (Opsional)</label>
              <textarea value={notes} onChange={(e) => setNotes(e.target.value)} placeholder="Catatan tambahan" className="w-full h-[52px] border border-zinc-200 rounded-xl px-4 py-3 outline-none resize-none text-zinc-800" />
            </div>
          </div>

          {/* ================= BUTTON ================= */}
          <button
            type="button"
            onClick={handleSubmit}
            disabled={!isFormValid}
            className={cn("mt-14 w-full py-4 rounded-2xl font-bold text-lg transition-all shadow-md", isFormValid ? "bg-[#495C29] hover:bg-[#3e4f23] text-white" : "bg-zinc-300 text-zinc-500 cursor-not-allowed")}
          >
            Kirim Kriteria Saya
          </button>
        </div>

        {/* ================= RIGHT PANEL ================= */}
        <div className="flex flex-col gap-6">
          <div className="relative overflow-hidden rounded-[2rem] p-6 lg:p-8 text-white shadow-xl bg-gradient-to-br from-[#4B5D2B] to-[#2F3A18]">
            {/* Background Pattern */}
            <div className="absolute inset-0 opacity-40 bg-center bg-cover pointer-events-none" style={{ backgroundImage: "url('/line2.svg')" }} />

            <div className="relative z-10">
              <h3 className="font-bold text-lg mb-4 lg:mb-6">Mengapa Memilih Baboo Kos?</h3>

              <div className="grid grid-cols-2 gap-x-4 gap-y-4 text-sm lg:grid-cols-1 lg:gap-y-6">
                <RightItem icon={<Search size={18} />} title="Pencarian Sesuai Kebutuhan" />
                <RightItem icon={<ShieldCheck size={18} />} title="Rekomendasi Terkurasi" />
                <RightItem icon={<Handshake size={18} />} title="Rekomendasi Variatif" />
                <RightItem icon={<Clock size={18} />} title="Hemat Waktu & Tenaga" />
              </div>

              <div className="mt-6 pt-4 lg:mt-10 lg:pt-6 border-t border-white/20">
                <div className="flex items-center justify-center gap-2 lg:justify-start lg:gap-3 text-center lg:text-left">
                  <div>
                    <p className="text-sm">Rata-rata rekomendasi</p>
                    <p className="font-bold text-lg">dikirim dalam 2-6 hari</p>
                  </div>
                </div>

                <p className="mt-2 lg:mt-4 text-sm text-white/80 text-center lg:text-left">33.000+ Customer Puas</p>
              </div>
            </div>
          </div>

          {/* Informasi Penting */}
          <div className="bg-white rounded-2xl p-6 border border-zinc-100 shadow-sm">
            <div className="flex items-center gap-3 mb-4">
              <Info size={18} className="text-[#495C29]" />
              <p className="font-bold text-[#495C29]">Informasi Penting</p>
            </div>

            <ul className="text-sm text-zinc-600 space-y-2 list-disc pl-5">
              <li>Kriteria dan budget harus realistis.</li>
              <li>Kami proses sesuai isi form.</li>
              <li>Form ini akan dikonsultasikan ulang oleh admin WhatsApp Baboo Kos.</li>
              <li>Customer Service Baboo Kos akan menghubungi Anda melalui WhatsApp dari nomor operasional tim kami.</li>
            </ul>
          </div>
        </div>
      </div>
    </section>
  );
}

function Input({ label, placeholder, value, onChange }: { label: string; placeholder: string; value: string; onChange: (val: string) => void }) {
  return (
    <div>
      <label className="block text-sm font-bold mb-3 text-zinc-800">{label}</label>
      <input type="text" value={value} onChange={(e) => onChange(e.target.value)} placeholder={placeholder} className="w-full border border-zinc-200 rounded-xl px-4 py-3 outline-none placeholder:text-zinc-400 text-zinc-900" />
    </div>
  );
}

function RightItem({ icon, title }: { icon: React.ReactNode; title: string }) {
  return (
    <div className="flex flex-col items-center gap-1.5 lg:flex-row lg:items-center lg:gap-4">
      <div className="bg-white/10 p-2.5 lg:p-3 rounded-lg shrink-0">{icon}</div>
      <p className="font-medium leading-snug text-center lg:text-left text-xs lg:text-sm">{title}</p>
    </div>
  );
}
