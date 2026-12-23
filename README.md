# Portal Warga Cluster (E-Voting RT/RW Live + Keluhan Warga)

Aplikasi web gratis (Next.js + Tailwind CSS + Supabase + Vercel) yang bisa diakses dari mana saja lewat jaringan **GSM (4G/5G)** maupun Wi-Fi tanpa VPN.

## Fitur Utama
1. **Pemilihan RT/RW Transparan & Live**
   - **1 Rumah = 1 Suara** (login simpel pakai Kode Blok/Rumah + PIN).
   - **Live Count Real-Time** + meteran partisipasi rumah yang sudah memilih (pilihan tetap rahasia).
   - **Kode Resi Digital (`#V-XXXXXX`)** untuk audit transparansi suara.
   - **Upload Foto Kandidat Manual** + Profil & Visi Misi di bawah profil.
2. **Keluhan Warga Cluster**
   - Pilihan laporan **Publik** (fasum/kebersihan/keamanan) atau **Privat** (hanya pengurus).
   - Upload hingga 3 foto bukti (auto-kompres di browser agar hemat kuota).
   - Tindak lanjut pengurus lengkap dengan **foto hasil perbaikan (Before-After)**.
3. **Notifikasi Dalam Web**
   - Ikon lonceng real-time di dalam website untuk update status keluhan, keluhan baru masuk, dan pengumuman RT/RW.

---

## Cara Menjalankan di Komputer Lokal
```bash
npm run dev
```
Lalu buka `http://localhost:3000`.
* Secara default (tanpa `.env.local`), aplikasi berjalan dalam **Mode Demo Lokal** menggunakan `localStorage` sehingga semua fitur bisa langsung dicoba.
* Akun contoh: `ADMIN` (PIN `123456`) atau warga `A1-02` (PIN `123456`).

---

## Cara Online Gratis (Bisa Diakses dari GSM Tanpa VPN)

### 1. Setup Database & Storage Gratis (Supabase)
1. Daftar gratis di [supabase.com](https://supabase.com) dan buat **New Project**.
2. Buka menu **SQL Editor** -> **New Query**, lalu copy-paste seluruh isi file `supabase/schema.sql` dan klik **Run**.
3. Buka **Project Settings** -> **API**, salin **Project URL** dan **anon public key**.
4. Salin `.env.example` menjadi `.env.local` dan isi kedua key tersebut:
   ```env
   NEXT_PUBLIC_SUPABASE_URL=https://xxxx.supabase.co
   NEXT_PUBLIC_SUPABASE_ANON_KEY=eyJhbGciOi...
   ```

### 2. Deploy Gratis ke Internet (Vercel)
1. Push folder proyek ini ke **GitHub** (gratis).
2. Daftar/login di [vercel.com](https://vercel.com) pakai akun GitHub.
3. Klik **Add New Project** -> pilih repository `portal-cluster`.
4. Di bagian **Environment Variables**, masukkan `NEXT_PUBLIC_SUPABASE_URL` dan `NEXT_PUBLIC_SUPABASE_ANON_KEY`.
5. Klik **Deploy** -> kamu langsung dapat link publik `https://nama-project.vercel.app` yang bisa dibuka warga dari HP/GSM mana saja tanpa VPN.
