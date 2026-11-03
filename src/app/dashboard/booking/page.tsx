"use client";

import { useState, useEffect } from "react";
import { useRouter } from "next/navigation";
import { supabase } from "@/app/lib/supabase";
import { hitungWaktuUTC } from "@/app/lib/waktu";

export default function BookingPage() {
    const router = useRouter();
    
    // Master Data
    const [instrukturList, setInstrukturList] = useState<any[]>([]);
    const [akunList, setAkunList] = useState<any[]>([]);
    
    // State Form
    const [instrukturId, setInstrukturId] = useState("");
    const [tipeKelas, setTipeKelas] = useState("Regular");
    const [tanggal, setTanggal] = useState("");
    const [zonaWaktu, setZonaWaktu] = useState("WIB");
    const [sesi, setSesi] = useState("");
    const [akunId, setAkunId] = useState("");
    
    // State untuk Smart Filter
    const [akunTersedia, setAkunTersedia] = useState<any[]>([]);
    const [peminjamanHariIni, setPeminjamanHariIni] = useState<any[]>([]);
    
    const [isLoading, setIsLoading] = useState(false);
    const [errorMsg, setErrorMsg] = useState("");

    // Menyesuaikan daftar opsi sesi berdasarkan hari (Sabtu vs Hari Biasa)
    const isSabtu = tanggal ? new Date(tanggal).getDay() === 6 : false;
    const pilihanSesi = tipeKelas === "Regular" 
        ? (isSabtu ? ["Sesi 1", "Sesi 2", "Sesi 3", "Sesi 4", "Sesi 5"] : ["Sesi 1", "Sesi 2"])
        : (isSabtu ? ["Sesi 1", "Sesi 2", "Sesi 3", "Sesi 4", "Sesi 5", "Sesi 6"] : ["Sesi 1", "Sesi 2", "Sesi 3"]);

    useEffect(() => {
        fetchMasterData();
    }, []);

    const fetchMasterData = async () => {
        const { data: instruktur } = await supabase.from("instruktur").select("*").order("nama_lengkap");
        const { data: akun } = await supabase.from("aset_akun").select("*").eq("status", "Aktif");
        if (instruktur) setInstrukturList(instruktur);
        if (akun) {
        setAkunList(akun);
        setAkunTersedia(akun); // Default awal tampilkan semua
        }
    };

    // Memicu fetch jadwal hari ini jika tanggal diubah (untuk Smart Filter)
    useEffect(() => {
        if (tanggal) {
        setSesi(""); // Reset sesi jika ganti hari
        const fetchJadwal = async () => {
            const { data } = await supabase
            .from("peminjaman")
            .select("aset_akun_id, waktu_mulai_utc, waktu_selesai_utc")
            .eq("tanggal", tanggal);
            if (data) setPeminjamanHariIni(data);
        };
        fetchJadwal();
        }
    }, [tanggal]);

    // SMART FILTER: Menyembunyikan akun yang bentrok secara Real-Time
    useEffect(() => {
        if (!tanggal || !sesi) {
        setAkunTersedia(akunList);
        return;
        }

        const { start, end } = hitungWaktuUTC(tanggal, tipeKelas, sesi, zonaWaktu);
        
        // Mencari ID Akun yang sedang terpakai di rentang irisan waktu tersebut
        const akunTerpakaiIds = peminjamanHariIni.filter(booking => {
        return (start < booking.waktu_selesai_utc) && (end > booking.waktu_mulai_utc);
        }).map(b => b.aset_akun_id);

        // Filter daftar akun
        const akunBebas = akunList.filter(akun => !akunTerpakaiIds.includes(akun.id));
        setAkunTersedia(akunBebas);
        
        // Reset pilihan akun jika akun yang sedang dipilih user ternyata hilang (bentrok)
        if (akunTerpakaiIds.includes(akunId)) setAkunId("");

    }, [tanggal, sesi, tipeKelas, zonaWaktu, akunList, peminjamanHariIni]);

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        setIsLoading(true);
        setErrorMsg("");

        const { start, end } = hitungWaktuUTC(tanggal, tipeKelas, sesi, zonaWaktu);

        try {
        const res = await fetch("/api/bookings", {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({
            instruktur_id: instrukturId,
            aset_akun_id: akunId,
            tipe_kelas: tipeKelas,
            zona_waktu_pengguna: zonaWaktu,
            tanggal,
            nama_sesi: sesi,
            waktu_mulai_utc: start,
            waktu_selesai_utc: end
            }),
        });

        const data = await res.json();
        
        if (!res.ok) throw new Error(data.error);

        alert("Booking Sukses!");
        router.push("/dashboard");

        } catch (error: any) {
        setErrorMsg(error.message);
        } finally {
        setIsLoading(false);
        }
    };

    return (
        <div className="min-h-screen bg-[#0B1120] p-4 flex justify-center items-center font-sans">
        <div className="w-full max-w-md bg-[#1F2937] rounded-3xl shadow-xl border border-gray-700 p-6 md:p-8">
            
            <div className="flex justify-between items-center mb-6">
            <h1 className="text-2xl font-bold text-white tracking-tight">Account Booking</h1>
            <button onClick={() => router.push("/dashboard")} className="text-gray-400 hover:text-white bg-gray-800 px-3 py-1.5 rounded-lg text-sm border border-gray-700">
                Kembali
            </button>
            </div>

            {errorMsg && (
            <div className="mb-4 p-3 bg-red-500/10 border border-red-500/20 rounded-lg text-red-400 text-sm font-medium">
                {errorMsg}
            </div>
            )}

            <form onSubmit={handleSubmit} className="flex flex-col gap-5 text-gray-200">
            
            <div>
                <label className="block text-sm text-gray-400 mb-2">Tipe Kelas</label>
                <div className="grid grid-cols-2 gap-2">
                <button 
                    type="button" 
                    onClick={() => setTipeKelas("Regular")}
                    className={`py-2.5 rounded-xl text-sm font-semibold border transition-all ${tipeKelas === "Regular" ? "bg-blue-600 border-blue-500 text-white" : "bg-gray-800 border-gray-700 text-gray-400 hover:bg-gray-700"}`}
                >
                    Regular
                </button>
                <button 
                    type="button" 
                    onClick={() => setTipeKelas("Remote")}
                    className={`py-2.5 rounded-xl text-sm font-semibold border transition-all ${tipeKelas === "Remote" ? "bg-purple-600 border-purple-500 text-white" : "bg-gray-800 border-gray-700 text-gray-400 hover:bg-gray-700"}`}
                >
                    Remote
                </button>
                </div>
            </div>

            <div>
                <label className="block text-sm text-gray-400 mb-2">Nama Instruktur</label>
                <select 
                required value={instrukturId} onChange={(e) => setInstrukturId(e.target.value)}
                className="w-full bg-[#111827] border border-gray-700 rounded-xl px-4 py-3 text-sm focus:border-indigo-500 outline-none appearance-none"
                >
                <option value="" disabled>Pilih nama Anda...</option>
                {instrukturList.map(ins => (
                    <option key={ins.id} value={ins.id}>{ins.nama_lengkap} - {ins.cabang}</option>
                ))}
                </select>
            </div>

            <div className="grid grid-cols-2 gap-4">
                <div>
                <label className="block text-sm text-gray-400 mb-2">Tanggal</label>
                <input 
                    type="date" required value={tanggal} onChange={(e) => setTanggal(e.target.value)}
                    className="w-full bg-[#111827] border border-gray-700 rounded-xl px-4 py-3 text-sm focus:border-indigo-500 outline-none"
                />
                </div>
                <div>
                <label className="block text-sm text-gray-400 mb-2">Zona Waktu</label>
                <select 
                    value={zonaWaktu} onChange={(e) => setZonaWaktu(e.target.value)}
                    className="w-full bg-[#111827] border border-gray-700 rounded-xl px-4 py-3 text-sm focus:border-indigo-500 outline-none appearance-none"
                >
                    <option value="WIB">GMT+7 (WIB)</option>
                    <option value="WITA">GMT+8 (WITA)</option>
                </select>
                </div>
            </div>

            <div>
                <label className="block text-sm text-gray-400 mb-2">Sesi ({tipeKelas})</label>
                <select 
                required disabled={!tanggal} value={sesi} onChange={(e) => setSesi(e.target.value)}
                className="w-full bg-[#111827] border border-gray-700 rounded-xl px-4 py-3 text-sm focus:border-indigo-500 outline-none appearance-none disabled:opacity-50"
                >
                <option value="" disabled>{tanggal ? "Pilih Sesi..." : "Pilih tanggal dulu"}</option>
                {pilihanSesi.map(s => <option key={s} value={s}>{s}</option>)}
                </select>
            </div>

            <div>
                <label className="block text-sm text-gray-400 mb-2">Aset Akun Ketersediaan</label>
                <select 
                required disabled={!sesi || akunTersedia.length === 0} value={akunId} onChange={(e) => setAkunId(e.target.value)}
                className="w-full bg-[#111827] border border-gray-700 rounded-xl px-4 py-3 text-sm focus:border-indigo-500 outline-none appearance-none disabled:opacity-50"
                >
                <option value="" disabled>
                    {!sesi ? "Pilih sesi dulu..." : akunTersedia.length === 0 ? "Tidak ada akun tersisa!" : "Pilih akun yang kosong..."}
                </option>
                {akunTersedia.map(akun => (
                    <option key={akun.id} value={akun.id}>{akun.nama_akun} ({akun.platform})</option>
                ))}
                </select>
            </div>

            <button 
                type="submit" disabled={isLoading}
                className="w-full mt-4 bg-indigo-600 hover:bg-indigo-500 text-white font-bold py-3.5 rounded-xl transition-all shadow-lg shadow-indigo-500/30 text-sm disabled:opacity-50"
            >
                {isLoading ? "Menyimpan ke Database..." : "Book Now"}
            </button>
            </form>

        </div>
        </div>
    );
}