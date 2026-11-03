"use client";

import { useState, useEffect } from "react";
import { useRouter } from "next/navigation";

export default function LoginPage() {
  const router = useRouter();
  const [password, setPassword] = useState("");
  const [errorMsg, setErrorMsg] = useState("");
  const [isLoading, setIsLoading] = useState(false);

  // Cek jika user sudah pernah login (punya tiket akses)
  useEffect(() => {
    const isAuth = localStorage.getItem("kodekiddo_auth");
    if (isAuth === "granted") {
      router.push("/dashboard");
    }
  }, [router]);

  const handleLogin = (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg("");
    setIsLoading(true);

    // Simulasi loading sebentar agar UI terasa halus
    setTimeout(() => {
      // UNIVERSAL PASSWORD: "kodekiddo2026"
      if (password === "kodekiddo2026") {
        localStorage.setItem("kodekiddo_auth", "granted");
        router.push("/dashboard");
      } else {
        setErrorMsg("Kata sandi tidak valid. Silakan coba lagi.");
        setIsLoading(false);
      }
    }, 800);
  };

  return (
    <div className="min-h-screen bg-[#111827] flex items-center justify-center p-4 font-sans text-gray-200 relative overflow-hidden">
      
      {/* Ornamen Latar Belakang */}
      <div className="absolute top-[-10%] left-[-10%] w-96 h-96 bg-indigo-600/20 blur-[100px] rounded-full"></div>
      <div className="absolute bottom-[-10%] right-[-10%] w-96 h-96 bg-blue-600/20 blur-[100px] rounded-full"></div>

      <div className="w-full max-w-sm bg-[#1F2937]/80 backdrop-blur-xl rounded-2xl shadow-2xl p-8 flex flex-col border border-gray-700 relative z-10">
        
        <div className="flex justify-center mb-6">
          <div className="w-16 h-16 bg-linear-to-br from-indigo-500 to-blue-600 rounded-2xl flex items-center justify-center shadow-lg shadow-indigo-500/30">
            {/* Menggunakan inisial K untuk KodeKiddo sebagai logo sederhana */}
            <span className="text-3xl font-black text-white tracking-tighter">K.</span>
          </div>
        </div>
        
        <div className="text-center mb-8">
          <h1 className="text-2xl font-bold text-white mb-1">Account Booking</h1>
          <p className="text-gray-400 text-sm">Portal Peminjaman Aset KodeKiddo</p>
        </div>

        {errorMsg && (
          <div className="w-full bg-red-500/10 text-red-400 text-xs font-medium p-3 rounded-lg mb-5 text-center border border-red-500/20">
            {errorMsg}
          </div>
        )}

        <form onSubmit={handleLogin} className="w-full">
          <div className="mb-6">
            <label className="block text-gray-400 text-xs font-semibold mb-2 uppercase tracking-wider">
              Universal Password
            </label>
            <input 
              type="password" 
              placeholder="Masukkan kata sandi..." 
              className="w-full px-4 py-3.5 rounded-xl border border-gray-600 focus:border-indigo-500 focus:ring-1 focus:ring-indigo-500 outline-none text-gray-100 text-sm bg-[#111827] placeholder-gray-600 transition-all shadow-inner"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              required
              disabled={isLoading}
            />
          </div>

          <button 
            type="submit" 
            disabled={isLoading || !password}
            className="w-full bg-indigo-600 hover:bg-indigo-500 text-white font-semibold py-3.5 rounded-xl transition-all shadow-lg shadow-indigo-600/30 active:scale-[0.98] text-sm disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center gap-2"
          >
            {isLoading ? (
                <svg className="animate-spin h-5 w-5 text-white" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
                <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
                <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
              </svg>
            ) : "Masuk ke Dashboard"}
          </button>
        </form>
      </div>
    </div>
  );
}