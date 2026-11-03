export const hitungWaktuUTC = (tanggal: string, tipeKelas: string, namaSesi: string, zonaWaktu: string) => {
    const dateObj = new Date(tanggal);
    const isSabtu = dateObj.getDay() === 6; // 0 = Minggu, 6 = Sabtu

    let jamMulai = "00:00";

    // LOGIKA JADWAL KODEKIDDO
    if (tipeKelas === "Regular") {
        if (!isSabtu) {
        if (namaSesi === "Sesi 1") jamMulai = "15:00";
        else if (namaSesi === "Sesi 2") jamMulai = "16:45";
        } else {
        if (namaSesi === "Sesi 1") jamMulai = "08:30";
        else if (namaSesi === "Sesi 2") jamMulai = "10:15"; // Istirahat 15m setelah 10:00
        else if (namaSesi === "Sesi 3") jamMulai = "13:00";
        else if (namaSesi === "Sesi 4") jamMulai = "14:45";
        else if (namaSesi === "Sesi 5") jamMulai = "16:30";
        }
    } else { // Remote
        if (!isSabtu) {
        if (namaSesi === "Sesi 1") jamMulai = "14:00";
        else if (namaSesi === "Sesi 2") jamMulai = "15:30";
        else if (namaSesi === "Sesi 3") jamMulai = "17:00";
        } else {
        if (namaSesi === "Sesi 1") jamMulai = "08:30";
        else if (namaSesi === "Sesi 2") jamMulai = "10:00";
        else if (namaSesi === "Sesi 3") jamMulai = "11:30";
        else if (namaSesi === "Sesi 4") jamMulai = "13:45"; // Setelah Istirahat Siang 1 jam
        else if (namaSesi === "Sesi 5") jamMulai = "15:15";
        else if (namaSesi === "Sesi 6") jamMulai = "16:45";
        }
    }

    // KONVERSI KE UTC
    const [year, month, day] = tanggal.split('-');
    const [hours, minutes] = jamMulai.split(':');
    
    // Offset: WIB (UTC+7) = 7, WITA (UTC+8) = 8
    const offset = zonaWaktu === "WIB" ? 7 : 8;
    
    // Membangun Objek Waktu UTC (Bulan di JavaScript dimulai dari 0)
    const utcStart = new Date(Date.UTC(Number(year), Number(month) - 1, Number(day), Number(hours) - offset, Number(minutes)));
    
    // Tambahkan durasi berdasarkan tipe kelas
    const durasiMenit = tipeKelas === "Regular" ? 90 : 75;
    const utcEnd = new Date(utcStart.getTime() + durasiMenit * 60000);

    return {
        start: utcStart.toISOString(),
        end: utcEnd.toISOString()
    };
};