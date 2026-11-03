import { NextResponse } from 'next/server';
import { supabase } from '@/app/lib/supabase';

export async function POST(request: Request) {
    try {
        const body = await request.json();
        const { 
        instruktur_id, aset_akun_id, tipe_kelas, zona_waktu_pengguna, 
        tanggal, nama_sesi, waktu_mulai_utc, waktu_selesai_utc 
        } = body;

        // 1. Validasi Data Kosong
        if (!instruktur_id || !aset_akun_id || !waktu_mulai_utc || !waktu_selesai_utc) {
        return NextResponse.json({ error: 'Formulir tidak lengkap!' }, { status: 400 });
        }

        // 2. LOGIKA KRITIKAL: Cek Bentrok (Overlapping) Waktu Fisik
        // Rumus: (Mulai_Baru < Selesai_Lama) DAN (Selesai_Baru > Mulai_Lama)
        const { data: bentrok, error: errBentrok } = await supabase
        .from('peminjaman')
        .select('id, nama_sesi, instruktur:instruktur_id(nama_lengkap)')
        .eq('aset_akun_id', aset_akun_id)
        .lt('waktu_mulai_utc', waktu_selesai_utc) // lt = less than
        .gt('waktu_selesai_utc', waktu_mulai_utc); // gt = greater than

        if (errBentrok) throw errBentrok;

        // Jika ada data yang terdeteksi, berarti jadwal tabrakan!
        if (bentrok && bentrok.length > 0) {
        return NextResponse.json({ 
            error: `Gagal! Akun ini sudah dipakai pada rentang waktu tersebut.` 
        }, { status: 409 });
        }

        // 3. Jika aman, Simpan ke Database
        const { data, error } = await supabase
        .from('peminjaman')
        .insert([{ 
            instruktur_id, aset_akun_id, tipe_kelas, zona_waktu_pengguna, 
            tanggal, nama_sesi, waktu_mulai_utc, waktu_selesai_utc 
        }])
        .select();

        if (error) throw error;

        return NextResponse.json({ message: 'Booking berhasil disimpan!', data }, { status: 200 });

    } catch (error: any) {
        return NextResponse.json({ error: error.message }, { status: 500 });
    }
}