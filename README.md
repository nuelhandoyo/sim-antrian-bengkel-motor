# 🏍️ Sistem Manajemen Antrian Bengkel Motor

Aplikasi manajemen antrian bengkel motor berbasis JavaScript dengan interface admin dan guest yang menyediakan pemantauan real-time, validasi nomor polisi Indonesia, dan desain bertema workshop yang profesional.

## 🌐 Live Demo

**[🚀 Coba Demo Online](https://sim-antrian-bengkel-motor.vercel.app/)**

## ✨ Fitur yang Telah Diimplementasikan

### 🔧 Panel Admin
- **Manajemen Antrian Lengkap**: Pendaftaran, perpindahan tahap, penyelesaian, dan statistik dashboard
- **Dashboard Statistik**: Overview real-time jumlah antrian di setiap tahap
- **Kontrol Navigasi**: Tombol intuitif untuk memindahkan antrian antar tahap
- **Validasi Input**: Validasi format nomor polisi Indonesia yang akurat

### 👥 Panel Tamu
- **Monitoring Real-time**: Pemantauan di semua 4 tahap dengan update otomatis
- **Indikator Visual**: Stage-specific colors dan transisi yang smooth
- **4 Tahapan Antrian**:
  - 📝 **Penerimaan**: Registrasi kendaraan masuk
  - 🔍 **Pemeriksaan**: Diagnosis dan analisis kerusakan
  - 🔧 **Pengerjaan**: Proses perbaikan berlangsung
  - ✅ **Penyelesaian & Pembayaran**: Finalisasi dan checkout
- **Sinkronisasi Otomatis**: Update tanpa refresh manual

### 🎨 Design & UX
- **Professional UI**: Interface modern dan bersih dengan tema workshop
- **Responsive Design**: Layout optimal untuk desktop, tablet, dan mobile
- **Touch-Friendly Controls**: Kontrol yang mudah digunakan pada perangkat sentuh
- **Stage-Specific Colors**: Warna berbeda untuk setiap tahap antrian
- **Smooth Transitions**: Animasi halus untuk perpindahan elemen

## 🛠️ Spesifikasi Teknis

- **Frontend**: Vanilla JavaScript (Pure JS)
- **Real-time Updates**: Polling mechanism untuk sinkronisasi panel
- **Data Persistence**: localStorage untuk menjaga data sepanjang sesi browser
- **Offline Capability**: Berjalan sepenuhnya offline tanpa koneksi internet
- **Data Integrity**: Mempertahankan integritas data selama sesi aktif
- **Validasi**: Format nomor polisi Indonesia dengan kode wilayah, nomor, dan huruf akhir

### Format Nomor Polisi Indonesia
- **Pattern**: `[Kode Wilayah] [Nomor Registrasi] [Huruf Akhir]`
- **Kode Wilayah**: A-Z (1-2 huruf) - B, D, L, AA, AB, etc.
- **Nomor Registrasi**: 1-4 digit angka
- **Huruf Akhir**: 1-3 huruf kapital
- **Contoh Valid**: `B 1234 ABC`, `D 567 XY`, `AA 89 Z`

## 🚀 Instalasi & Penggunaan

### Prerequisites
- Web browser modern (Chrome 60+, Firefox 55+, Safari 12+, Edge 79+)
- Tidak memerlukan server atau koneksi internet

### Quick Start
1. **Clone Repository**:
   ```bash
   git clone https://github.com/nuelhandoyo/sim-antrian-bengkel-motor.git
   cd sim-antrian-bengkel-motor
   ```

2. **Jalankan Aplikasi**:
   ```bash
   # Opsi 1: Buka langsung di browser
   open index.html
   
   # Opsi 2: Gunakan live server (opsional)
   npx live-server
   ```

3. **Atau Coba Demo Online**:
   Kunjungi [https://sim-antrian-bengkel-motor.vercel.app/](https://sim-antrian-bengkel-motor.vercel.app/) untuk mencoba aplikasi tanpa instalasi.

## 🎯 Fitur Testing & Demo

### Lifecycle Management Lengkap
- ✅ **Pendaftaran**: Input nomor polisi dengan validasi real-time
- ✅ **Perpindahan Tahap**: Track timestamp setiap pergerakan
- ✅ **Monitoring**: Update simultan di kedua panel
- ✅ **Penyelesaian**: Removal dari sistem dengan konfirmasi

### Testing Scenarios
- Input nomor polisi valid/invalid
- Perpindahan antrian maju/mundur antar tahap
- Sinkronisasi data antara admin dan guest panel
- Responsive behavior di berbagai ukuran layar
- Data persistence setelah reload browser

## 📱 Responsive Breakpoints

```css
/* Mobile First Approach */
- Mobile: 320px - 767px
- Tablet: 768px - 1023px  
- Desktop: 1024px+

/* Touch-friendly minimum sizes */
- Button height: 44px minimum
- Touch target: 48px minimum
- Swipe gestures: Enabled pada mobile
```

## 🔧 Troubleshooting

### Common Issues
1. **Data tidak tersimpan**: Pastikan localStorage browser diaktifkan
2. **Panel tidak sinkron**: Refresh kedua panel atau cek console errors
3. **Validasi gagal**: Periksa format nomor polisi sesuai standard Indonesia
4. **Layout rusak**: Clear browser cache dan reload

### Browser Compatibility
- ✅ Chrome 60+ (Recommended)
- ✅ Firefox 55+
- ✅ Safari 12+
- ✅ Edge 79+
- ❌ Internet Explorer (Not supported)

## 🤝 Contributing

### Development Guidelines
1. Fork repository dan buat branch baru
2. Ikuti code style yang sudah ada
3. Test semua fitur sebelum submit PR
4. Update dokumentasi jika diperlukan

### Code Standards
- ES6+ syntax
- Modular JavaScript structure
- CSS BEM methodology
- Mobile-first responsive design
- Accessible HTML semantics

## 📊 Performance Metrics

- **Load Time**: < 2 detik (offline)
- **Memory Usage**: < 10MB RAM
- **Storage**: < 1MB localStorage
- **Update Latency**: 2 detik (polling interval)
- **Touch Response**: < 100ms

## 📝 Changelog

### v1.0.0 (Current Release)
- ✅ Admin panel dengan manajemen antrian lengkap
- ✅ Guest panel dengan monitoring real-time
- ✅ Validasi nomor polisi Indonesia yang akurat
- ✅ Professional workshop-themed design
- ✅ Responsive layout untuk semua perangkat
- ✅ Data persistence dengan localStorage
- ✅ Sample data initialization
- ✅ Stage-specific colors dan smooth transitions
- ✅ Touch-friendly controls untuk mobile

## 🛣️ Future Enhancements

- [ ] **WebSocket Integration**: Real-time updates tanpa polling
- [ ] **Sound Notifications**: Audio alerts untuk perpindahan tahap
- [ ] **Print Queue**: Cetak nomor antrian untuk pelanggan
- [ ] **Analytics Dashboard**: Statistik waktu tunggu dan throughput
- [ ] **Multi-language Support**: Bahasa Indonesia dan Inggris
- [ ] **Dark Mode**: Theme switching untuk kenyamanan mata

## 📄 License

This project is licensed under the GPL-3.0 License - see the [LICENSE](LICENSE) file for details.

## 👤 Author

**Nuel Handoyo**
- GitHub: [@nuelhandoyo](https://github.com/nuelhandoyo)
- Project Link: [https://github.com/nuelhandoyo/sim-antrian-bengkel-motor](https://github.com/nuelhandoyo/sim-antrian-bengkel-motor)

## 🙏 Acknowledgments

- Dibangun berdasarkan kebutuhan nyata bengkel motor Indonesia
- Menggunakan best practices modern JavaScript development
- Design mengikuti prinsip UX/UI untuk workflow management
- Terinspirasi dari sistem antrian digital modern

---

⭐ **Jika project ini bermanfaat, berikan star di repository!** ⭐

🌐 **[Coba Demo Online](https://sim-antrian-bengkel-motor.vercel.app/)** - Langsung bisa digunakan!

📋 **Ready to use out-of-the-box** - Tinggal clone dan jalankan!
