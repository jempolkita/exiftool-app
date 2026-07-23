# Future Feature Roadmap

Dokumen ini mencatat rencana ide dan fitur-fitur lanjutan berbasis **ExifTool** yang berpotensi dikembangkan untuk meningkatkan fungsionalitas aplikasi **ExifTool Media Hub**.

---

## 🚀 Priority Feature Ideas

### 1. 🛡️ Privacy Cleaner (Strip / Clear Metadata)
* **Deskripsi**: Menghapus seluruh metadata sensitif (Lokasi GPS, Serial Number Kamera, Model Perintah/Device, Tanggal Ambil) dari foto/video dengan 1 klik sebelum diunggah ke internet.
* **Tujuan**: Menjaga privasi pengguna saat membagikan media ke publik.
* **Perintah ExifTool**:
  ```bash
  exiftool -all= -overwrite_original <file_or_folder>
  ```
* **Kebutuhan UI**:
  - Pilihan hapus *All Metadata* vs *Hanya GPS & Lokasi*.
  - Opsi backup file asli sebelum penghapusan.

---

### 2. 🕒 Shift / Offset Date & Time
* **Deskripsi**: Mengubah waktu & tanggal berkas secara masal dengan menambah atau mengurangi durasi tertentu.
* **Skenario Penggunaan**:
  - Foto liburan diambil dengan 2 kamera/HP yang zona waktu/jamnya berbeda (misal Kamera DSLR telat 2 jam).
* **Perintah ExifTool**:
  ```bash
  exiftool "-AllDates+=0:0:0 2:15:00" <file_or_folder>   # Tambah 2 jam 15 menit
  exiftool "-AllDates-=0:0:0 1:0:0" <file_or_folder>    # Kurangi 1 jam
  ```
* **Kebutuhan UI**:
  - Picker penambahan/pengurangan waktu (`+/- Jam, Menit, Detik`).
  - Live preview hasil perubahan waktu sebelum dieksekusi.

---

### 3. 🏷️ Batch Rename File by EXIF Date
* **Deskripsi**: Mengubah nama berkas asli secara otomatis mengikuti tanggal pengambilan yang tersimpan di metadata EXIF.
* **Skenario Penggunaan**:
  - Mengubah nama file foto yang acak-acakan (misal: `IMG_2039.JPG`, `DCIM0001.JPG`) menjadi format standar rapi: `20231231_143022.jpg`.
* **Perintah ExifTool**:
  ```bash
  exiftool "-FileName<CreateDate" -d "%Y%m%d_%H%M%S.%%e" <folder>
  ```

---

### 4. 📍 Geotagging & GPS Metadata Editor
* **Deskripsi**: Menambahkan atau menyunting koordinat lokasi GPS (Latitude, Longitude, Altitude, Nama Kota) secara massal pada berkas foto/video dari kamera non-GPS.
* **Kebutuhan UI**:
  - Input teks koordinat manual / peta interaktif sederhana.

---

### 5. 🗂️ Auto Organize / Sort into Folders by Year & Month
* **Deskripsi**: Memindahkan atau mengelompokkan berkas-berkas foto secara otomatis ke dalam sub-folder berdasarkan Tahun dan Bulan.
* **Struktur Target**:
  - `Folder_Tujuan/2023/12_Desember/photo1.jpg`
* **Perintah ExifTool**:
  ```bash
  exiftool "-Directory<CreateDate" -d "%Y/%m_%B" <folder>
  ```

---

*Last Updated: 2026-07-23*
