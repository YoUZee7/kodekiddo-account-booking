"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";

export default function DashboardPage() {
    const router = useRouter();
    const [isLoading, setIsLoading] = useState(true);
    const [selectedDate, setSelectedDate] = useState(new Date().toISOString().split('T')[0]);
    
    // State untuk Pop-up Modal Detail
    const [selectedBooking, setSelectedBooking] = useState<any>(null);

    // Struktur Data Baru: Lebih flat, berpusat pada 'Peminjaman' bukan pada 'Akun'
    const [bookings, setBookings] = useState([
        {
        id: 1,
        sesi: "Sesi 1",
        akun: "Zoom Premium 1",
        platform: "Zoom",
        instruktur: "Yosua Zeser",
        tipe: "Regular",
        warna_tag: "#2563EB",
        password_akun: "KodeKiddoZoom1@!"
        },
        {
        id: 2,
        sesi: "Sesi 2",
        akun: "Zoom Premium 1",
        platform: "Zoom",
        instruktur: "Budi Santoso",
        tipe: "Remote",
        warna_tag: "#2563EB",
        password_akun: "KodeKiddoZoom1@!"
        },
        {
        id: 3,
        sesi: "Sesi 3",
        akun: "Roblox Studio Pro",
        platform: "Roblox",
        instruktur: "Siti Aminah",
        tipe: "Regular",
        warna_tag: "#DC2626",
        password_akun: "RobloxEdu2026!!"
        }
    ]);

    const sesiList = ['Sesi 1', 'Sesi 2', 'Sesi 3', 'Sesi 4', 'Sesi 5', 'Sesi 6'];

    useEffect(() => {
        const isAuth = localStorage.getItem("kodekiddo_auth");
        if (isAuth !== "granted") {
        router.push("/");
        } else {
        setIsLoading(false);
        }
    }, [router]);

    const handleLogout = () => {
        localStorage.removeItem("kodekiddo_auth");
        router.push("/");
    };

    if (isLoading) return null;

    return (
        <div className="min-h-screen bg-[#0B1120] text-gray-200 font-sans p-4 md:p-8 relative">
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

            {/* Toolbar (Date & Action) */}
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

            {/* Keterangan Label */}
            <div className="mb-4 flex gap-4 text-xs text-gray-500 justify-end">
            <div className="flex items-center gap-1.5">
                <span className="w-3 h-3 rounded-sm bg-blue-500/20 border border-blue-500/50"></span>
                Kelas Regular
            </div>
            <div className="flex items-center gap-1.5">
                <span className="w-3 h-3 rounded-sm bg-purple-500/20 border border-purple-500/50"></span>
                Kelas Remote
            </div>
            </div>

            {/* Board Layout (Kanban Style) */}
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-6 gap-4">
            {sesiList.map((sesi) => {
                const sesiBookings = bookings.filter(b => b.sesi === sesi);
                
                return (
                <div key={sesi} className="bg-[#1F2937]/30 rounded-2xl border border-gray-800 flex flex-col overflow-hidden h-full min-h-62.5">
                    
                    {/* Header Kolom Sesi */}
                    <div className="bg-[#111827] p-3 border-b border-gray-800 text-center shadow-sm">
                    <h3 className="font-bold text-gray-300 text-sm uppercase tracking-wider">{sesi}</h3>
                    </div>
                    
                    {/* Area Kartu Peminjaman */}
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
            <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-sm animate-[fadeIn_0.2s_ease-out]">
            <div className="bg-[#1F2937] border border-gray-700 rounded-3xl shadow-2xl w-full max-w-md overflow-hidden relative">
                
                {/* Modal Header */}
                <div className={`p-6 border-b ${selectedBooking.tipe === 'Regular' ? 'border-blue-500/30 bg-blue-900/10' : 'border-purple-500/30 bg-purple-900/10'}`}>
                <div className="flex justify-between items-start mb-2">
                    <span className={`text-[10px] font-bold px-2 py-1 rounded-md uppercase tracking-wider ${
                    selectedBooking.tipe === 'Regular' ? 'bg-blue-500/20 text-blue-400' : 'bg-purple-500/20 text-purple-400'
                    }`}>
                    Kelas {selectedBooking.tipe}
                    </span>
                    <button onClick={() => setSelectedBooking(null)} className="text-gray-400 hover:text-white bg-gray-800 rounded-full w-8 h-8 flex items-center justify-center transition-colors">
                    <i className="fa-solid fa-xmark"></i>✕
                    </button>
                </div>
                <h2 className="text-2xl font-bold text-white mb-1">{selectedBooking.akun}</h2>
                <p className="text-gray-400 text-sm flex items-center gap-2">
                    <span className="w-2 h-2 rounded-full" style={{ backgroundColor: selectedBooking.warna_tag }}></span>
                    {selectedBooking.platform} • {selectedBooking.sesi}
                </p>
                </div>

                {/* Modal Body */}
                <div className="p-6">
                <div className="mb-5">
                    <p className="text-xs font-bold text-gray-500 uppercase tracking-wider mb-1">Dipinjam Oleh</p>
                    <div className="flex items-center gap-3 bg-[#0B1120] p-3 rounded-xl border border-gray-800">
                    <div className="w-10 h-10 rounded-full bg-gray-700 flex items-center justify-center text-gray-300 font-bold">
                        {selectedBooking.instruktur.charAt(0)}
                    </div>
                    <div>
                        <p className="font-semibold text-gray-200">{selectedBooking.instruktur}</p>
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
                        alert("Password berhasil disalin!");
                        }}
                        className="text-gray-400 hover:text-indigo-400 p-2 transition-colors"
                        title="Salin Password"
                    >
                        📋 Salin
                    </button>
                    </div>
                </div>
                </div>

            </div>
            </div>
        )}
        
        {/* Animasi Modal */}
        <style dangerouslySetInnerHTML={{__html: `
            @keyframes fadeIn {
            from { opacity: 0; transform: scale(0.95); }
            to { opacity: 1; transform: scale(1); }
            }
        `}} />
        </div>
    );
}