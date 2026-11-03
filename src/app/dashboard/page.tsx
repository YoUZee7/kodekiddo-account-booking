"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { supabase } from "@/app/lib/supabase";

export default function DashboardPage() {
    const router = useRouter();
    const [isLoading, setIsLoading] = useState(true);
    const [selectedDate, setSelectedDate] = useState(new Date().toISOString().split('T')[0]);
    const [selectedBooking, setSelectedBooking] = useState<any>(null);
    
    const [bookings, setBookings] = useState<any[]>([]);

    // State untuk Custom Alerts & Modals
    const [toast, setToast] = useState<{ show: boolean; msg: string; type: "success" | "error" }>({ show: false, msg: "", type: "success" });
    const [confirmDeleteId, setConfirmDeleteId] = useState<string | null>(null);

    const sesiList = ['Sesi 1', 'Sesi 2', 'Sesi 3', 'Sesi 4', 'Sesi 5', 'Sesi 6'];

    useEffect(() => {
        const isAuth = localStorage.getItem("kodekiddo_auth");
        if (isAuth !== "granted") {
        router.push("/");
        } else {
        setIsLoading(false);
        fetchDashboardData(selectedDate);
        }
    }, [router, selectedDate]);

    const handleLogout = () => {
        localStorage.removeItem("kodekiddo_auth");
        router.push("/");
    };

    // Fungsi untuk menampilkan Custom Toast Alert
    const showToast = (msg: string, type: "success" | "error" = "success") => {
        setToast({ show: true, msg, type });
        setTimeout(() => setToast({ show: false, msg: "", type: "success" }), 3500);
    };

    const fetchDashboardData = async (tanggal: string) => {
        const { data, error } = await supabase
        .from('peminjaman')
        .select(`
            id,
            tipe_kelas,
            nama_sesi,
            waktu_mulai_utc,
            waktu_selesai_utc,
            zona_waktu_pengguna,
            instruktur:instruktur_id(nama_lengkap),
            aset_akun:aset_akun_id(nama_akun, platform, warna_tag, password_akun)
        `)
        .eq('tanggal', tanggal);

        if (error) {
        console.error("Gagal menarik data:", error);
        } else if (data) {
        const formattedData = data.map((item: any) => ({
            id: item.id,
            sesi: item.nama_sesi,
            akun: item.aset_akun.nama_akun,
            platform: item.aset_akun.platform,
            instruktur: item.instruktur.nama_lengkap,
            tipe: item.tipe_kelas,
            warna_tag: item.aset_akun.warna_tag,
            password_akun: item.aset_akun.password_akun,
            waktu_mulai: item.waktu_mulai_utc,
            waktu_selesai: item.waktu_selesai_utc,
            zona_waktu: item.zona_waktu_pengguna
        }));
        setBookings(formattedData);
        }
    };

    const formatJamFisik = (utcStart: string, utcEnd: string, zona: string) => {
        const start = new Date(utcStart).toLocaleTimeString('id-ID', { hour: '2-digit', minute: '2-digit', timeZone: zona === 'WIB' ? 'Asia/Jakarta' : 'Asia/Makassar' });
        const end = new Date(utcEnd).toLocaleTimeString('id-ID', { hour: '2-digit', minute: '2-digit', timeZone: zona === 'WIB' ? 'Asia/Jakarta' : 'Asia/Makassar' });
        return `${start} - ${end} ${zona}`;
    };

    // Fungsi mengeksekusi pembatalan booking secara nyata
    const executeCancelBooking = async (bookingId: string) => {
        try {
        const res = await fetch(`/api/bookings?id=${bookingId}`, {
            method: "DELETE",
        });

        if (!res.ok) {
            throw new Error("Gagal membatalkan peminjaman dari server.");
        }

        showToast("Peminjaman berhasil dibatalkan!", "success");
        setConfirmDeleteId(null);
        setSelectedBooking(null);
        fetchDashboardData(selectedDate);
        
        } catch (error: any) {
        showToast(error.message, "error");
        setConfirmDeleteId(null);
        }
    };

    if (isLoading) return null;

    return (
        <div className="min-h-screen bg-[#0B1120] text-gray-200 font-sans p-4 md:p-8 relative overflow-hidden">
        
        {/* CUSTOM TOAST ALERT */}
        {toast.show && (
            <div className={`fixed top-6 right-6 z-100 px-5 py-3 rounded-2xl border shadow-2xl flex items-center gap-3 animate-[slideInRight_0.3s_ease-out] backdrop-blur-md ${
            toast.type === "success" 
                ? "bg-emerald-900/30 border-emerald-500/50 text-emerald-400" 
                : "bg-red-900/30 border-red-500/50 text-red-400"
            }`}>
            <span className="text-xl">{toast.type === "success" ? "✨" : "⚠️"}</span>
            <span className="text-sm font-semibold tracking-wide">{toast.msg}</span>
            </div>
        )}

        <div className="max-w-7xl mx-auto">
            
            {/* Header Section */}
            <div className="flex flex-col md:flex-row justify-between items-start md:items-center mb-8 gap-4 border-b border-gray-800 pb-6">
            <div className="flex items-center gap-4">
                <div className="w-12 h-12 bg-linear-to-br from-indigo-500 to-blue-600 rounded-xl flex items-center justify-center shadow-lg shadow-indigo-500/20">
                <span className="text-2xl font-black text-white">K.</span>
                </div>
                <div>
                <h1 className="text-2xl font-bold text-white tracking-tight">Account Booking</h1>
                <p className="text-gray-400 text-sm">Unified Timeslot Board</p>
                </div>
            </div>
            <button 
                onClick={handleLogout}
                className="text-gray-400 hover:text-white bg-gray-800/50 hover:bg-gray-700 px-4 py-2 rounded-lg transition-all text-sm font-medium border border-gray-700"
            >
                Keluar
            </button>
            </div>

            {/* Toolbar */}
            <div className="flex flex-col sm:flex-row justify-between items-center bg-[#1F2937]/50 p-4 rounded-2xl border border-gray-800 mb-8 gap-4">
            <div className="flex items-center gap-3 w-full sm:w-auto">
                <label className="text-sm font-semibold text-gray-400 uppercase tracking-wider">Tanggal:</label>
                <input 
                type="date" 
                value={selectedDate}
                onChange={(e) => setSelectedDate(e.target.value)}
                className="bg-[#0B1120] border border-gray-700 text-gray-200 text-sm rounded-lg focus:ring-indigo-500 focus:border-indigo-500 block px-3 py-2 outline-none"
                />
            </div>
            <button 
                onClick={() => router.push("/dashboard/booking")}
                className="w-full sm:w-auto bg-indigo-600 hover:bg-indigo-500 text-white font-semibold py-2.5 px-6 rounded-xl transition-all shadow-lg shadow-indigo-600/30 text-sm"
            >
                + Book Account
            </button>
            </div>

            {/* Board Layout (Kanban Style) */}
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-6 gap-4">
            {sesiList.map((sesi) => {
                const sesiBookings = bookings.filter(b => b.sesi === sesi);
                
                return (
                <div key={sesi} className="bg-[#1F2937]/30 rounded-2xl border border-gray-800 flex flex-col overflow-hidden h-full min-h-62.5">
                    <div className="bg-[#111827] p-3 border-b border-gray-800 text-center shadow-sm">
                    <h3 className="font-bold text-gray-300 text-sm uppercase tracking-wider">{sesi}</h3>
                    </div>
                    <div className="p-3 flex flex-col gap-3 flex-1 bg-linear-to-b from-[#1F2937]/10 to-transparent">
                    {sesiBookings.length === 0 ? (
                        <div className="flex-1 flex items-center justify-center">
                        <span className="text-gray-600 text-xs font-medium border border-dashed border-gray-700/50 rounded-lg px-4 py-2">
                            Kosong
                        </span>
                        </div>
                    ) : (
                        sesiBookings.map((booking) => (
                        <button
                            key={booking.id}
                            onClick={() => setSelectedBooking(booking)}
                            className={`text-left p-3 rounded-xl border transition-all hover:scale-[1.02] hover:shadow-md active:scale-95 group ${
                            booking.tipe === 'Regular' 
                                ? 'bg-blue-900/10 border-blue-500/30 hover:bg-blue-900/30' 
                                : 'bg-purple-900/10 border-purple-500/30 hover:bg-purple-900/30'
                            }`}
                        >
                            <div className="flex justify-between items-start mb-2">
                            <span className={`text-[9px] font-bold px-1.5 py-0.5 rounded ${
                                booking.tipe === 'Regular' ? 'bg-blue-500/20 text-blue-400' : 'bg-purple-500/20 text-purple-400'
                            }`}>
                                {booking.tipe === 'Regular' ? 'REGULAR' : 'REMOTE'}
                            </span>
                            </div>
                            <h4 className="font-bold text-gray-200 text-sm leading-tight mb-1 group-hover:text-white transition-colors">
                            {booking.akun}
                            </h4>
                            
                            <div className="bg-[#0B1120]/50 px-2 py-1 rounded mt-2 mb-2 border border-gray-700/50">
                            <p className="text-[10px] text-gray-400 font-mono text-center">
                                {formatJamFisik(booking.waktu_mulai, booking.waktu_selesai, booking.zona_waktu)}
                            </p>
                            </div>

                            <div className="flex items-center gap-2 mt-2">
                            <div className="w-2 h-2 rounded-full" style={{ backgroundColor: booking.warna_tag }}></div>
                            <p className="text-xs text-gray-400 truncate">{booking.platform}</p>
                            </div>
                        </button>
                        ))
                    )}
                    </div>
                </div>
                );
            })}
            </div>
        </div>

        {/* --- MODAL DETAIL POP-UP --- */}
        {selectedBooking && (
            <div className="fixed inset-0 z-40 flex items-center justify-center p-4 bg-black/60 backdrop-blur-sm animate-[fadeIn_0.2s_ease-out]">
            <div className="bg-[#1F2937] border border-gray-700 rounded-3xl shadow-2xl w-full max-w-md overflow-hidden relative">
                
                <div className={`p-6 border-b ${selectedBooking.tipe === 'Regular' ? 'border-blue-500/30 bg-blue-900/10' : 'border-purple-500/30 bg-purple-900/10'}`}>
                <div className="flex justify-between items-start mb-2">
                    <span className={`text-[10px] font-bold px-2 py-1 rounded-md uppercase tracking-wider ${
                    selectedBooking.tipe === 'Regular' ? 'bg-blue-500/20 text-blue-400' : 'bg-purple-500/20 text-purple-400'
                    }`}>
                    Kelas {selectedBooking.tipe}
                    </span>
                    <button onClick={() => setSelectedBooking(null)} className="text-gray-400 hover:text-white bg-gray-800 rounded-full w-8 h-8 flex items-center justify-center transition-colors font-bold">
                    ✕
                    </button>
                </div>
                <h2 className="text-2xl font-bold text-white mb-1">{selectedBooking.akun}</h2>
                <p className="text-gray-400 text-sm flex items-center gap-2">
                    <span className="w-2 h-2 rounded-full" style={{ backgroundColor: selectedBooking.warna_tag }}></span>
                    {selectedBooking.platform} • {selectedBooking.sesi}
                </p>
                </div>

                <div className="p-6">
                <div className="mb-5">
                    <p className="text-xs font-bold text-gray-500 uppercase tracking-wider mb-1">Dipinjam Oleh</p>
                    <div className="flex items-center gap-3 bg-[#0B1120] p-3 rounded-xl border border-gray-800">
                    <div className="w-10 h-10 rounded-full bg-gray-700 flex items-center justify-center text-gray-300 font-bold">
                        {selectedBooking.instruktur.charAt(0)}
                    </div>
                    <div>
                        <p className="font-semibold text-gray-200">{selectedBooking.instruktur}</p>
                        <p className="text-xs text-indigo-400 mt-0.5">{formatJamFisik(selectedBooking.waktu_mulai, selectedBooking.waktu_selesai, selectedBooking.zona_waktu)}</p>
                    </div>
                    </div>
                </div>

                <div className="mb-2">
                    <p className="text-xs font-bold text-gray-500 uppercase tracking-wider mb-1">Kredensial Akun (Password)</p>
                    <div className="flex items-center justify-between bg-[#0B1120] p-4 rounded-xl border border-gray-800">
                    <code className="text-sm font-mono text-indigo-400">{selectedBooking.password_akun}</code>
                    <button 
                        onClick={() => {
                        navigator.clipboard.writeText(selectedBooking.password_akun);
                        showToast("Password berhasil disalin!", "success");
                        }}
                        className="text-gray-400 hover:text-indigo-400 p-2 transition-colors text-sm font-medium"
                        title="Salin Password"
                    >
                        📋 Salin
                    </button>
                    </div>
                </div>

                {/* Tombol Batal Booking (Memicu Custom Confirm Modal) */}
                <div className="mt-6 pt-4 border-t border-gray-800">
                    <button 
                    onClick={() => setConfirmDeleteId(selectedBooking.id)}
                    className="w-full bg-red-900/20 hover:bg-red-600 text-red-500 hover:text-white border border-red-900/30 hover:border-red-500 font-semibold py-3 rounded-xl transition-all text-sm flex items-center justify-center gap-2"
                    >
                    Batalkan Peminjaman
                    </button>
                </div>
                </div>

            </div>
            </div>
        )}

        {/* --- CUSTOM CONFIRM DELETE MODAL --- */}
        {confirmDeleteId && (
            <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/70 backdrop-blur-sm animate-[fadeIn_0.2s_ease-out]">
            <div className="bg-[#1F2937] border border-gray-700 rounded-3xl shadow-2xl w-full max-w-sm p-6 text-center relative overflow-hidden">
                <div className="w-16 h-16 bg-red-900/30 text-red-500 rounded-full flex items-center justify-center mx-auto mb-5 border border-red-500/30 text-3xl">
                ⚠️
                </div>
                <h3 className="text-xl font-bold text-white mb-2">Batalkan Peminjaman?</h3>
                <p className="text-gray-400 text-sm mb-8 leading-relaxed">
                Tindakan ini tidak dapat dibatalkan. Jadwal untuk akun ini akan kembali kosong dan dapat dipesan oleh instruktur lain.
                </p>
                <div className="flex gap-3">
                <button 
                    onClick={() => setConfirmDeleteId(null)} 
                    className="flex-1 bg-[#0B1120] hover:bg-gray-800 text-gray-300 font-semibold py-3 rounded-xl border border-gray-700 transition-all text-sm"
                >
                    Kembali
                </button>
                <button 
                    onClick={() => executeCancelBooking(confirmDeleteId)} 
                    className="flex-1 bg-red-600 hover:bg-red-500 text-white font-bold py-3 rounded-xl transition-all shadow-lg shadow-red-600/30 text-sm"
                >
                    Ya, Hapus
                </button>
                </div>
            </div>
            </div>
        )}

        {/* Animasi Keyframes untuk Toast dan Modal */}
        <style dangerouslySetInnerHTML={{__html: `
            @keyframes fadeIn {
            from { opacity: 0; transform: scale(0.95); }
            to { opacity: 1; transform: scale(1); }
            }
            @keyframes slideInRight {
            from { opacity: 0; transform: translateX(50px); }
            to { opacity: 1; transform: translateX(0); }
            }
        `}} />
        </div>
    );
}