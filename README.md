# Aplikasi Kasir Toko Professional (Warung Qurma)

Aplikasi Point of Sale (POS) & Manajemen Toko Professional berbasis Web yang modern, responsif, dan kaya fitur. Dirancang untuk pengelolaan toko ritel, minimarket, grosir, maupun UMKM dengan alur kerja yang intuitif dan komprehensif.

## 🚀 Tech Stack

- **Frontend Framework:** [React 18](https://react.dev/) + [Vite](https://vitejs.dev/) + [TypeScript](https://www.typescriptlang.org/)
- **Styling & UI:** [Tailwind CSS](https://tailwindcss.com/) + [shadcn/ui](https://ui.shadcn.com/)
- **Icons:** [Lucide React](https://lucide.dev/)
- **State Management:** [Zustand](https://zustand-demo.pmnd.rs/)
- **Data Fetching:** [TanStack React Query v5](https://tanstack.com/query/latest)
- **Form & Validation:** [React Hook Form](https://react-hook-form.com/) + [Zod](https://zod.dev/)
- **Charts:** [Recharts](https://recharts.org/)
- **Database & ORM:** [Supabase PostgreSQL](https://supabase.com/) + [Prisma ORM](https://www.prisma.io/)
- **Authentication:** Supabase Auth / Local Demo Fallback
- **Notifications:** [Sonner](https://sonner.emilkowal.ski/)

---

## ✨ Fitur Utama

### 📊 1. Dashboard Analytics
- Summary Cards (Penjualan Hari Ini, Total Pembelian, Pendapatan Bulanan, Stok Menipis)
- Grafik Penjualan & Pembelian interaktif (Recharts)
- Produk Terlaris & Peringatan Stok Menipis
- Transaksi Terbaru & Quick Navigation Shortcut Menu

### 🛒 2. POS / Kasir
- Scan Barcode & Pencarian Produk Cepat
- Kelola Keranjang: Edit Qty, Edit Harga (akses khusus), Diskon Item, Diskon Transaksi, Pajak
- Multi Metode Pembayaran: Cash, Transfer Bank, QRIS, E-Wallet, & Split Payment
- Hold & Recall Transaksi (Tunda & Lanjutkan Transaksi)
- Void Transaksi & Cetak Struk (Receipt Modal & Printer Friendly)
- Riwayat Transaksi Kasir Real-time

### 📦 3. Master Data
- **Data Barang:** Barcode, SKU, Kategori, Satuan, Supplier, Harga Modal, Harga Jual, Stok Minimal, Foto, Status
- **Kategori Barang & Satuan Barang**
- **Supplier & Pelanggan**

### 🔄 4. Manajemen Stok & Gudang
- Multi Gudang
- Stok Masuk & Stok Keluar
- Mutasi Stok (Transfer Antar Gudang)
- Pergerakan Stok (Audit Trail FIFO / Stock Movements)
- Stock Opname (Penyesuaian Fisik vs Sistem)

### 🛍️ 5. Transaksi & Retur
- Pembelian ke Supplier
- Penjualan & Riwayat Penjualan
- Retur Pembelian & Retur Penjualan
- Pengeluaran / Biaya Operasional Toko

### 📈 6. Laporan Lengkap
- Laporan Penjualan (Filter Tanggal, Kasir, Kategori)
- Laporan Pembelian (Filter Supplier & Periode)
- Laporan Laba Rugi (Omset, HPP, Laba Kotor, Pengeluaran, Laba Bersih)
- Laporan Stok & Nilai Aset
- Export Laporan: PDF, Excel, & Print

### 🔐 7. Pengguna & Akses
- Manajemen User & Profil User
- Role & Hak Akses Granular (Super Admin, Admin, Kasir, Owner)
- Pengaturan Toko (Informasi Toko, Persentase Pajak, Header/Footer Struk)

---

## 🛠️ Cara Menginstall & Jalankan Lintas Lokal

### 1. Clone Repository
```bash
git clone https://github.com/bejirtomi-pixel/warung-qurma.git
cd warung-qurma
```

### 2. Install Dependensi
```bash
npm install
```

### 3. Konfigurasi Environment Variable
Salin `.env.example` ke `.env`:
```bash
cp .env.example .env
```
Isi variabel database & Supabase jika sudah memiliki instance Supabase, atau biarkan `VITE_DEMO_MODE=true` untuk pengujian lokal berbasis localStorage.

### 4. Setup Database (Jika Menggunakan PostgreSQL / Supabase)
```bash
npm run prisma:generate
npm run prisma:migrate
```

### 5. Jalankan Development Server
```bash
npm run dev
```
Aplikasi akan berjalan di `http://localhost:5173`.

---

## 🏗️ Build & Deploy

Untuk membuat build produksi:
```bash
npm run build
```

Project siap di-deploy ke **Vercel** atau platform hosting statistik/SSR pilihan Anda.

---

## 📄 Lisensi

[MIT License](LICENSE)
