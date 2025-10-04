# Sistem Manajemen Aset & Komplain Terpusat

## 🚀 Cara Menjalankan Aplikasi

1. Aplikasi sudah berjalan di `http://localhost:3000`
2. Buka browser dan akses `http://localhost:3000`

## 👤 Akun Demo

### Staff IT (Administrator)
- **Email:** `staff.it@perusahaan.com`
- **Password:** `password123`
- **Hak Akses:** 
  - Kelola aset (Tambah, Edit, Hapus)
  - Proses semua komplain
  - Kelola pengguna
  - Akses dashboard lengkap

### Principal (Manajemen)
- **Email:** `principal@perusahaan.com`
- **Password:** `password123`
- **Hak Akses:**
  - Monitoring aset dan komplain (read-only)
  - Generate laporan
  - Akses kalender aktivitas
  - Dashboard statistik

### User (Karyawan)
- **Email:** `user1@perusahaan.com`
- **Password:** `password123`
- **Hak Akses:**
  - Lihat aset yang ditugaskan
  - Ajukan komplain
  - Download laporan pribadi
  - Track status komplain

## 📋 Fitur yang Telah Diimplementasikan

### ✅ Selesai:
1. **Database Schema** - Model lengkap untuk aset, komplain, pengguna, dan aktivitas
2. **Sistem Autentikasi** - Login dengan role-based access control
3. **Dashboard Multi-Role** - Dashboard berbeda untuk setiap role
4. **API Endpoints** - RESTful API untuk semua operasi CRUD
5. **UI Responsive** - Design modern dengan shadcn/ui

### 🔄 Dalam Pengembangan:
1. **Manajemen Aset** - Halaman CRUD lengkap untuk Staff IT
2. **Sistem Komplain** - Form dan workflow komplain
3. **Manajemen Pengguna** - Admin panel untuk user management
4. **Kalender Aktivitas** - Timeline monitoring
5. **Sistem Laporan** - Export PDF/Excel
6. **QR Code Generation** - Tracking aset dengan QR code
7. **Notifikasi Email** - Alert system

## 🏗️ Struktur Proyek

```
src/
├── app/
│   ├── api/                 # API Routes
│   │   ├── auth/           # Authentication
│   │   ├── assets/         # Asset management
│   │   ├── complains/      # Complain system
│   │   └── dashboard/      # Dashboard stats
│   ├── dashboard/          # Dashboard pages
│   │   ├── staff-it/       # Staff IT Dashboard
│   │   ├── principal/      # Principal Dashboard
│   │   └── user/           # User Dashboard
│   └── login/              # Login page
├── components/ui/          # UI Components (shadcn/ui)
├── stores/                 # State Management (Zustand)
└── lib/                    # Utilities and helpers
```

## 🛠️ Teknologi yang Digunakan

- **Framework:** Next.js 15 dengan App Router
- **Language:** TypeScript 5
- **Styling:** Tailwind CSS 4 + shadcn/ui
- **Database:** Prisma ORM dengan SQLite
- **State Management:** Zustand
- **Authentication:** JWT + bcrypt
- **UI Components:** Radix UI + Lucide Icons

## 📝 Cara Penggunaan

1. **Login** menggunakan akun demo sesuai role
2. **Staff IT** dapat mengelola aset dan memproses komplain
3. **Principal** dapat memantau statistik dan generate laporan
4. **User** dapat melihat asetnya dan mengajukan komplain

## 🔄 Alur Kerja Komplain

1. User mengajukan komplain (via dashboard)
2. System generate ticket code otomatis
3. Staff IT menerima notifikasi komplain baru
4. Staff IT memproses dan update status
5. User dapat tracking status secara real-time
6. Principal dapat monitoring semua aktivitas

## 📊 Dashboard Features

### Staff IT Dashboard:
- Statistik lengkap aset dan komplain
- Quick actions untuk tambah aset/komplain
- Recent assets dan complains overview
- Akses ke semua fitur manajemen

### Principal Dashboard:
- Overview statistik dan tingkat penyelesaian
- Monitoring tanpa akses edit
- Export laporan dan kalender aktivitas
- View-only access ke semua data

### User Dashboard:
- Daftar aset yang ditugaskan
- Riwayat komplain pribadi
- Quick actions untuk ajukan komplain
- Download laporan aset pribadi