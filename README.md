# Solusi Cabai — Sistem Pakar Identifikasi Penyakit Tanaman Cabai

**Mata Kuliah:** Sistem Pakar  
**Versi:** 2.0 (Certainty Factor + Kuesioner 5 Bagian + Foto Dokumentasi Lapangan)  

---

## 1. Ringkasan Produk

**Solusi Cabai** adalah aplikasi web sistem pakar untuk membantu petani cabai, pengguna usia 25 tahun ke atas maupun yang kurang terbiasa dengan teknologi, serta mahasiswa mengidentifikasi penyakit tanaman cabai berdasarkan tingkat keyakinan gejala.

Versi web utama menggunakan metode **Certainty Factor (CF)** dengan:
- **20 gejala (`G01`–`G20`)** yang dikelompokkan per bagian tanaman (**Buah**, **Daun**, **Batang/Akar**, **Hama**, **Kondisi Lingkungan**) lengkap dengan progress bar dan deskripsi visual singkat.
- **8 penyakit utama (`P01`–`P08`)** disertai foto dokumentasi lapangan, 4 tab penanganan (*Segera dilakukan*, *Budidaya/sanitasi*, *Hayati/organik*, *Kimia — hanya bahan aktif*), pencegahan jangka panjang, cetak/simpan PDF, baca suara Bahasa Indonesia, dan riwayat diagnosis lokal (`localStorage`).
- Pemisahan tegas antara **data pakar** (`knowledge_base/knowledge.json`) dan **mesin prediksi** (`web/engine.js`).

---

## 2. Struktur Proyek

```text
cabai/
├── README.md
├── requirements.txt
├── prd.txt
├── knowledge_base/
│   ├── knowledge.json         # Basis pengetahuan Certainty Factor (20 gejala, 8 penyakit P01-P08)
│   └── rules.json             # Basis pengetahuan Forward Chaining (arsip modul Python)
├── web/
│   ├── index.html             # Aplikasi web utama Solusi Cabai
│   ├── styles.css             # Tema merah-hijau hangat, responsif, & aksesibilitas lansia
│   ├── engine.js              # Modul mesin prediksi Certainty Factor (terpisah dari UI & data)
│   ├── knowledge-data.js      # Salinan tersinkronisasi dari knowledge_base/knowledge.json
│   ├── app.js                 # Logika kuesioner, hasil, 4 tab penanganan, suara, & riwayat lokal
│   └── images/                # Foto riil tanaman cabai & 8 penyakit utama
├── tests/
│   ├── test_cf_engine.js      # Unit test mesin Certainty Factor (3+ skenario)
│   ├── test_cases.json        # Skenario uji modul Forward Chaining
│   ├── test_web_js.js         # Uji modul Forward Chaining JS
│   └── run_tests.py           # Runner uji Python
├── engine/                    # Modul Python Forward Chaining
└── app/                       # Antarmuka opsional Python (Streamlit & CLI)
```

---

## 3. Mesin Prediksi Certainty Factor (`web/engine.js`)

Untuk setiap penyakit `P` yang memiliki bobot pakar `CF_pakar` pada gejala `g`:
1. Hitung kontribusi tiap gejala yang bernilai `CF_user > 0` (`Tidak = 0`, `Sedikit yakin = 0.4`, `Cukup yakin = 0.6`, `Yakin = 0.8`, `Sangat yakin = 1.0`):
   ```text
   CF_gejala = CF_pakar × CF_user
   ```
2. Gabungkan secara berurutan mulai dari `CF_lama = 0`:
   ```text
   CF_baru = CF_lama + CF_gejala × (1 - CF_lama)
   ```
3. Persentase akhir tiap penyakit = `CF_akhir × 100`.
4. Penyakit diurutkan dari nilai tertinggi ke terendah dan ditampilkan **3 teratas** dengan label tingkat:
   - **Rendah:** `< 40%`
   - **Sedang:** `40% – 70%`
   - **Tinggi:** `> 70%`
5. Jika persentase tertinggi **`< 30%`**, sistem menampilkan pesan:
   > *"Gejala belum cukup untuk menyimpulkan, hubungi penyuluh pertanian setempat"*

---

## 4. Cara Menambah Penyakit atau Gejala Baru lewat `knowledge.json`

Pakar atau pengembang dapat menambah/mengubah gejala maupun penyakit **tanpa menyentuh kode `engine.js` maupun `app.js`**:

1. Buka berkas `knowledge_base/knowledge.json`.
2. **Menambah gejala baru:** tambahkan objek baru ke array `"symptoms"`:
   ```json
   {
     "id": "G21",
     "category": "daun",
     "name": "Deskripsi gejala singkat",
     "visual_cue": "Panduan visual cara melihat gejala di kebun."
   }
   ```
   *(Pastikan `"category"` sesuai salah satu ID di `"categories"`: `buah`, `daun`, `batang_akar`, `hama`, atau `lingkungan`.)*
3. **Menambah penyakit baru:** tambahkan objek baru ke array `"diseases"`:
   ```json
   {
     "id": "P09",
     "name": "Nama Penyakit Lokal",
     "scientific_name": "Nama Ilmiah",
     "category": "Jamur",
     "cause": "Penjelasan singkat penyebab penyakit.",
     "summary": "Ringkasan gejala utama untuk kartu katalog.",
     "image": "images/hero-cabai.jpg",
     "image_caption": "Keterangan foto",
     "weights": {
       "G08": 0.8,
       "G21": 0.9
     },
     "treatments": {
       "segera": ["Langkah darurat di kebun"],
       "budidaya": ["Langkah budidaya dan sanitasi"],
       "hayati": ["Pengendalian hayati/organik"],
       "kimia": ["Sebutkan hanya nama bahan aktif yang relevan"]
     },
     "prevention": "Langkah pencegahan jangka panjang."
   }
   ```
4. **Sinkronkan untuk mode offline (`file://`):** jalankan perintah berikut dari folder `cabai`:
   ```powershell
   python -c "import pathlib; data = pathlib.Path('knowledge_base/knowledge.json').read_text(encoding='utf-8').strip(); pathlib.Path('web/knowledge-data.js').write_text('/* Auto-synced from knowledge_base/knowledge.json */\nwindow.SOLUSI_CABAI_KB = ' + data + ';\n', encoding='utf-8')"
   ```
5. Jalankan unit test untuk memastikan data dan perhitungan tetap valid:
   ```powershell
   node tests/test_cf_engine.js
   ```

---

## 5. Cara Menjalankan Aplikasi & Pengujian

### Menjalankan Web di Browser
Dari folder `cabai`:
```powershell
python -m http.server 8000
```
Lalu buka `http://localhost:8000/web/`. *(Bisa juga langsung membuka berkas `web/index.html` di browser.)*

### Menjalankan Unit Test Certainty Factor
```powershell
node tests/test_cf_engine.js
```

### Menjalankan Pengujian Modul Python (Opsional)
```powershell
python tests/run_tests.py
```

---

## 6. Peringatan Penggunaan

> *"Hasil ini adalah perkiraan berbasis gejala, bukan diagnosis pasti. Gejala beberapa penyakit mirip. Konfirmasi ke penyuluh/BPTP/dinas pertanian. Ikuti label dan dosis pada kemasan pestisida, gunakan APD, dan patuhi masa tunggu panen."*
