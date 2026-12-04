/* Auto-synced from knowledge_base/knowledge.json */
window.SOLUSI_CABAI_KB = {
  "metadata": {
    "app_name": "Solusi Cabai",
    "version": "2.0.0",
    "method": "Certainty Factor (CF)",
    "threshold_percent": 30,
    "insufficient_message": "Gejala belum cukup untuk menyimpulkan, hubungi penyuluh pertanian setempat",
    "warning_disclaimer": "Hasil ini adalah perkiraan berbasis gejala, bukan diagnosis pasti. Gejala beberapa penyakit mirip. Konfirmasi ke penyuluh/BPTP/dinas pertanian. Ikuti label dan dosis pada kemasan pestisida, gunakan APD, dan patuhi masa tunggu panen."
  },
  "certainty_options": [
    { "label": "Tidak", "value": 0 },
    { "label": "Sedikit yakin", "value": 0.4 },
    { "label": "Cukup yakin", "value": 0.6 },
    { "label": "Yakin", "value": 0.8 },
    { "label": "Sangat yakin", "value": 1.0 }
  ],
  "categories": [
    {
      "id": "buah",
      "label": "Buah",
      "icon": "local_florist",
      "description": "Amati permukaan buah cabai muda hingga matang."
    },
    {
      "id": "daun",
      "label": "Daun",
      "icon": "eco",
      "description": "Periksa warna, bentuk, bercak, atau kerontokan daun."
    },
    {
      "id": "batang_akar",
      "label": "Batang/Akar",
      "icon": "park",
      "description": "Perhatikan kondisi layu, tinggi tanaman, pangkal batang, dan akar."
    },
    {
      "id": "hama",
      "label": "Hama",
      "icon": "pest_control",
      "description": "Cek bagian bawah daun atau pucuk apakah ada serangga pembawa penyakit."
    },
    {
      "id": "lingkungan",
      "label": "Kondisi Lingkungan",
      "icon": "water_drop",
      "description": "Riwayat cuaca, drainase lahan, dan pola tanam sebelumnya."
    }
  ],
  "symptoms": [
    {
      "id": "G01",
      "category": "buah",
      "name": "Bercak cekung melingkar pada buah, lama-lama menghitam",
      "visual_cue": "Kulit buah tampak cekung bulat seperti melepuh lalu menghitam."
    },
    {
      "id": "G02",
      "category": "buah",
      "name": "Bintik oranye/merah muda di bercak buah",
      "visual_cue": "Saat lembap terlihat titik-titik massa spora oranye atau merah muda di tengah bercak."
    },
    {
      "id": "G03",
      "category": "buah",
      "name": "Buah mengering, keriput seperti jerami",
      "visual_cue": "Buah mengeras, keriput pucat kecoklatan seperti mumi kering di tangkai."
    },
    {
      "id": "G04",
      "category": "daun",
      "name": "Daun layu dan menguning mulai dari daun bawah",
      "visual_cue": "Daun tua di bagian bawah menguning duluan lalu layu ke atas secara bertahap."
    },
    {
      "id": "G05",
      "category": "batang_akar",
      "name": "Tanaman layu mendadak, daun masih hijau",
      "visual_cue": "Seluruh tanaman terkulai cepat dalam 1–2 hari padahal daun belum menguning."
    },
    {
      "id": "G06",
      "category": "batang_akar",
      "name": "Potongan batang dicelup air bening -> keluar lendir putih keruh",
      "visual_cue": "Celupkan potongan pangkal batang di gelas air bening; tampak benang lendir putih turun."
    },
    {
      "id": "G07",
      "category": "batang_akar",
      "name": "Batang dibelah: berkas pembuluh berwarna cokelat",
      "visual_cue": "Belah memanjang pangkal batang, bagian jaringan kayu dalam tampak kecoklatan."
    },
    {
      "id": "G08",
      "category": "daun",
      "name": "Bercak bulat di daun, pusat abu-abu keputihan, tepi cokelat",
      "visual_cue": "Tampak bercak bulat kecil menyerupai mata katak dengan pinggiran cokelat tua."
    },
    {
      "id": "G09",
      "category": "daun",
      "name": "Daun menguning cerah, mengecil, keriting ke atas",
      "visual_cue": "Pucuk daun berubah kuning terang, ukuran menyempit, tepi melengkung ke atas."
    },
    {
      "id": "G10",
      "category": "batang_akar",
      "name": "Tanaman kerdil",
      "visual_cue": "Tinggi tanaman jauh tertinggal dan ruas batang memendek dibanding tanaman sehat."
    },
    {
      "id": "G11",
      "category": "daun",
      "name": "Daun belang hijau muda-tua, melepuh/bentuk tidak normal",
      "visual_cue": "Warna daun berpola belang mosaik hijau muda-tua, permukaan bergelombang/melepuh."
    },
    {
      "id": "G12",
      "category": "hama",
      "name": "Banyak kutu kebul (serangga putih kecil) di bawah daun",
      "visual_cue": "Serangga putih amat kecil berterbangan seperti tepung saat daun digoyang."
    },
    {
      "id": "G13",
      "category": "batang_akar",
      "name": "Pangkal batang busuk basah kehitaman",
      "visual_cue": "Leher batang dekat tanah tampak basah gelap kehitaman, lunak, lalu tanaman rebah."
    },
    {
      "id": "G14",
      "category": "daun",
      "name": "Bercak kuning di permukaan atas daun, serbuk putih di bawah daun",
      "visual_cue": "Bagian atas daun berbercak kuning, ketika dibalik ada lapisan tepung/serbuk putih."
    },
    {
      "id": "G15",
      "category": "daun",
      "name": "Daun rontok",
      "visual_cue": "Banyak daun menguning atau berbercak yang gugur ke tanah sebelum waktunya."
    },
    {
      "id": "G16",
      "category": "batang_akar",
      "name": "Akar membusuk/cokelat",
      "visual_cue": "Perakaran berwarna cokelat gelap, rapuh, atau membusuk saat tanaman dicabut."
    },
    {
      "id": "G17",
      "category": "lingkungan",
      "name": "Kondisi: sering hujan / kelembapan tinggi",
      "visual_cue": "Kebun sering basah karena hujan, kabut, atau embun tebal berkepanjangan."
    },
    {
      "id": "G18",
      "category": "lingkungan",
      "name": "Kondisi: lahan tergenang / drainase buruk",
      "visual_cue": "Air hujan atau siraman menggenang lama di parit maupun sekitar perakaran."
    },
    {
      "id": "G19",
      "category": "lingkungan",
      "name": "Kondisi: bekas tanam cabai/tomat/terong (tanpa rotasi)",
      "visual_cue": "Lahan sebelumnya ditanami cabai, tomat, terong, atau kentang secara terus-menerus."
    },
    {
      "id": "G20",
      "category": "hama",
      "name": "Ada kutu daun/thrips",
      "visual_cue": "Tampak koloni kutu hijau/hitam di pucuk atau hama thrips kecil di daun muda/bunga."
    }
  ],
  "diseases": [
    {
      "id": "P01",
      "name": "Antraknosa / Patek",
      "scientific_name": "Colletotrichum spp.",
      "category": "Jamur",
      "cause": "Jamur patogen Colletotrichum spp. yang berkembang cepat saat kelembapan tinggi dan menyebar melalui percikan air hujan atau alat panen.",
      "summary": "Menyebabkan bercak cekung gelap pada buah cabai dengan bintik spora oranye/merah muda hingga buah mengering seperti jerami.",
      "image": "images/r04-antraknosa.jpg",
      "image_caption": "Contoh gejala Antraknosa (Patek) pada buah cabai di lapangan",
      "weights": {
        "G01": 0.9,
        "G02": 0.8,
        "G03": 0.7,
        "G17": 0.5
      },
      "treatments": {
        "segera": [
          "Petik dan musnahkan (bakar atau kubur dalam) seluruh buah yang sakit agar spora tidak menular ke buah sehat.",
          "Jangan membuang buah sakit di parit atau sekitar bedengan lahan.",
          "Pangkas bagian tanaman atau ranting yang terinfeksi berat."
        ],
        "budidaya": [
          "Pasang mulsa plastik perak-hitam untuk mengurangi percikan spora dari tanah ke buah.",
          "Atur jarak tanam yang cukup agar sirkulasi udara lancar dan kelembapan kanopi turun.",
          "Hindari memetik cabai saat tanaman masih basah oleh embun atau hujan."
        ],
        "hayati": [
          "Aplikasikan agen hayati Trichoderma sp. atau Bacillus subtilis sesuai petunjuk produk hayati.",
          "Gunakan kompos matang yang diperkaya mikroba antagonis di sekitar perakaran."
        ],
        "kimia": [
          "Bahan aktif fungisida yang umum digunakan: mankozeb, propineb, azoksistrobin, atau difenokonazol.",
          "Lakukan rotasi/pergiliran bahan aktif agar jamur tidak menjadi kebal (resisten). Baca label kemasan dan konsultasikan dosis ke PPL."
        ]
      },
      "prevention": "Gunakan benih sehat bebas patogen (atau perlakuan benih sebelum semai), terapkan mulsa plastik, jaga jarak tanam ideal terutama di musim hujan, dan bersihkan sisa tanaman setelah panen."
    },
    {
      "id": "P02",
      "name": "Layu Fusarium",
      "scientific_name": "Fusarium oxysporum",
      "category": "Jamur",
      "cause": "Jamur tular tanah Fusarium oxysporum yang menginfeksi akar dan menyumbat jaringan pembuluh pengangkut air pada batang.",
      "summary": "Daun menguning dan layu bertahap dari bagian bawah, disertai jaringan pembuluh batang berwarna cokelat saat dibelah.",
      "image": "images/r02-layu-fusarium.jpg",
      "image_caption": "Contoh gejala Layu Fusarium berupa daun menguning dan layu bertahap",
      "weights": {
        "G04": 0.7,
        "G07": 0.9,
        "G15": 0.4,
        "G16": 0.4,
        "G19": 0.5
      },
      "treatments": {
        "segera": [
          "Cabut dan bakar tanaman yang sudah layu beserta akarnya agar spora tidak menyebar ke bedengan lain.",
          "Tutup lubang bekas cabutan dengan kapur pertanian atau agen hayati."
        ],
        "budidaya": [
          "Lakukan rotasi tanaman 2–3 musim dengan tanaman bukan famili terung-terungan (non-Solanaceae) seperti jagung atau bawang.",
          "Berikan kapur dolomit untuk menjaga pH tanah tetap netral (pH 6–7).",
          "Perbaiki saluran drainase agar lahan tidak becek atau tergenang."
        ],
        "hayati": [
          "Berikan agen hayati Trichoderma sp. ke dalam tanah atau dicampur dengan pupuk kandang matang sebelum dan selama budidaya."
        ],
        "kimia": [
          "Catatan penting: fungisida sistemik hanya bersifat penunjang dan umumnya kurang efektif apabila tanaman sudah telanjur layu."
        ]
      },
      "prevention": "Terapkan rotasi tanaman rutin dengan jagung/padi/bawang, jaga pH tanah pada kisaran 6–7 dengan dolomit, gunakan pupuk kandang matang + Trichoderma, dan hindari lahan bekas cabai/tomat/terong berturut-turut."
    },
    {
      "id": "P03",
      "name": "Layu Bakteri",
      "scientific_name": "Ralstonia solanacearum",
      "category": "Bakteri",
      "cause": "Bakteri tular tanah Ralstonia solanacearum yang menyumbat pembuluh batang dengan massa bakteri berlendir dan cepat menular melalui air.",
      "summary": "Tanaman layu mendadak meski daun masih hijau; potongan batang yang dicelup air bening mengeluarkan lendir putih keruh.",
      "image": "images/r03-layu-bakteri.jpg",
      "image_caption": "Contoh tanaman cabai terserang Layu Bakteri (layu mendadak saat daun masih hijau)",
      "weights": {
        "G05": 0.8,
        "G06": 0.95,
        "G18": 0.5,
        "G19": 0.4
      },
      "treatments": {
        "segera": [
          "Cabut tanaman sakit beserta tanah di sekitar akarnya, masukkan ke wadah tertutup dan musnahkan di luar lahan.",
          "Jangan sekali-kali membuang tanaman sakit ke saluran irigasi atau parit karena bakteri mudah terbawa aliran air."
        ],
        "budidaya": [
          "Lakukan rotasi tanaman minimal 3 musim dengan tanaman bukan inang (seperti padi atau jagung).",
          "Terapkan solarisasi tanah sebelum tanam ulang menggunakan plastik bening.",
          "Bersihkan/sterilkan alat pertanian setelah menyentuh tanaman sakit dan hindari melukai akar saat penyiangan."
        ],
        "hayati": [
          "Aplikasikan bakteri antagonis Pseudomonas fluorescens atau Bacillus sp. pada area perakaran tanaman yang masih sehat."
        ],
        "kimia": [
          "Catatan penting: belum ada bakterisida yang benar-benar mampu menyembuhkan tanaman yang sudah terinfeksi layu bakteri. Fokus utama adalah pencabutan dini dan pencegahan penularan."
        ]
      },
      "prevention": "Perbaiki drainase lahan agar tidak tergenang, rotasi minimal 3 musim dari tanaman Solanaceae, gunakan bibit sehat, dan jaga kebersihan alat serta saluran air."
    },
    {
      "id": "P04",
      "name": "Bercak Daun Cercospora",
      "scientific_name": "Cercospora capsici",
      "category": "Jamur",
      "cause": "Jamur Cercospora capsici yang tumbuh subur pada kondisi lembap dan suhu hangat serta mudah menyebar lewat angin dan percikan air.",
      "summary": "Menimbulkan bercak bulat 'mata katak' berpusat abu-abu keputihan dengan tepi cokelat, membuat daun menguning dan rontok.",
      "image": "images/r06-bercak-daun.jpg",
      "image_caption": "Bercak bulat berpusat abu-abu khas Cercospora pada daun cabai",
      "weights": {
        "G08": 0.95,
        "G15": 0.5,
        "G17": 0.5
      },
      "treatments": {
        "segera": [
          "Petik dan buang daun-daun yang berbercak parah (terutama daun bagian bawah) jauh dari lahan."
        ],
        "budidaya": [
          "Kurangi kelembapan di sekitar kanopi dengan mengatur jarak tanam dan memangkas tunas air/daun tua yang terlalu rimbun.",
          "Berikan pemupukan berimbang agar tanaman memiliki ketahanan jaringan daun yang baik."
        ],
        "hayati": [
          "Gunakan agen hayati Trichoderma sp. atau Bacillus sp. secara berkala untuk menekan perkembangan jamur di permukaan daun maupun tanah."
        ],
        "kimia": [
          "Bahan aktif fungisida yang umum dianjurkan: mankozeb, klorotalonil, atau difenokonazol.",
          "Gunakan secara bergiliran dan ikuti petunjuk label serta arahan PPL."
        ]
      },
      "prevention": "Siram tanaman di bagian pangkal pada pagi hari (hindari membasahi daun di sore/malam hari), jaga jarak tanam cukup renggang, dan bersihkan gulma serta daun gugur di bawah tajuk."
    },
    {
      "id": "P05",
      "name": "Virus Kuning / Gemini",
      "scientific_name": "Begomovirus (vektor Kutu Kebul)",
      "category": "Virus",
      "cause": "Infeksi Begomovirus (Gemini Virus) yang ditularkan secara cepat oleh hama kutu kebul (Bemisia tabaci).",
      "summary": "Daun pucuk menguning cerah, mengecil, dan keriting melengkung ke atas disertai tanaman menjadi kerdil dan banyak kutu kebul.",
      "image": "images/r01-virus-kuning.jpg",
      "image_caption": "Contoh gejala Virus Kuning (Gemini) pada pucuk daun cabai di Indonesia",
      "weights": {
        "G09": 0.8,
        "G10": 0.6,
        "G12": 0.9
      },
      "treatments": {
        "segera": [
          "Tidak ada obat yang bisa menyembuhkan virus pada tanaman yang sudah terinfeksi.",
          "Cabut tanaman sakit sejak dini (terutama saat masih muda) dan masukkan ke karung tertutup agar tidak menjadi sumber penularan bagi kutu kebul."
        ],
        "budidaya": [
          "Kendalikan kutu kebul dengan memasang perangkap kuning berperekat (yellow sticky trap).",
          "Gunakan mulsa plastik perak untuk memantulkan cahaya ke bawah daun.",
          "Tanam tanaman pembatas (seperti jagung) di tepi lahan dan gunakan bibit sehat yang dibesarkan di dalam sungkup kasa."
        ],
        "hayati": [
          "Manfaatkan musuh alami pemangsa kutu kebul dan jaga sanitasi gulma inang di sekitar kebun."
        ],
        "kimia": [
          "Tidak ada obat untuk virus; pengendalian kimia hanya ditujukan untuk menekan populasi kutu kebul pembawa virus menggunakan insektisida yang dirotasi sesuai anjuran PPL."
        ]
      },
      "prevention": "Gunakan varietas toleran virus kuning, pembibitan dalam sungkup kasa rapat (bebas serangga), pasang tanaman pembatas jagung, dan pasang perangkap kuning sejak awal tanam."
    },
    {
      "id": "P06",
      "name": "Virus Mosaik / Keriting",
      "scientific_name": "CMV, ChiVMV",
      "category": "Virus",
      "cause": "Infeksi virus mosaik (seperti Cucumber Mosaic Virus / Chilli Veinal Mottle Virus) yang ditularkan oleh kutu daun, thrips, atau sentuhan alat.",
      "summary": "Daun berpola belang hijau muda-tua, permukaan melepuh/tidak normal, tanaman kerdil, dan sering dijumpai kutu daun atau thrips.",
      "image": "images/p06-virus-mosaik.jpg",
      "image_caption": "Contoh daun mengalami gejala mosaik belang dan permukaan bergelombang/melepuh",
      "weights": {
        "G11": 0.9,
        "G10": 0.5,
        "G20": 0.7
      },
      "treatments": {
        "segera": [
          "Tidak ada obat penyembuh tanaman yang sudah terinfeksi virus.",
          "Cabut tanaman yang menunjukkan gejala mosaik berat agar tidak menulari tanaman sehat."
        ],
        "budidaya": [
          "Kendalikan hama penular (kutu daun/thrips) sejak dini dengan perangkap kuning/biru berperekat.",
          "Bersihkan gulma inang di sekitar bedengan.",
          "Cuci tangan dan bersihkan alat pangkas/panen sebelum berpindah ke tanaman sehat."
        ],
        "hayati": [
          "Pertahankan musuh alami kutu daun seperti kumbang koksi (kepik) dan hindari penyemprotan berlebihan yang membunuh musuh alami."
        ],
        "kimia": [
          "Tidak ada obat kimia untuk virus; apabila populasi vektor kutu daun/thrips tinggi, kendalikan vektor dengan insektisida anjuran yang dirotasi sesuai petunjuk PPL."
        ]
      },
      "prevention": "Gunakan benih atau varietas cabai yang toleran terhadap virus, semai bibit di tempat terlindung serangga, kendalikan gulma sekitar kebun, dan jaga kebersihan alat."
    },
    {
      "id": "P07",
      "name": "Busuk Phytophthora",
      "scientific_name": "Phytophthora capsici",
      "category": "Jamur",
      "cause": "Patogen oomycete (jamur air) Phytophthora capsici yang sangat aktif di lahan tergenang, drainase buruk, dan musim hujan.",
      "summary": "Pangkal batang busuk basah kehitaman, akar membusuk, dan tanaman bisa layu mendadak terutama pada lahan basah/tergenang.",
      "image": "images/p07-phytophthora.jpg",
      "image_caption": "Contoh busuk batang dan buah berwarna gelap akibat serangan Phytophthora capsici",
      "weights": {
        "G13": 0.9,
        "G05": 0.4,
        "G18": 0.7,
        "G17": 0.5,
        "G16": 0.5
      },
      "treatments": {
        "segera": [
          "Segera cabut dan singkirkan tanaman yang pangkal batangnya sudah busuk basah kehitaman.",
          "Keringkan genangan air di parit atau sekitar bedengan secepat mungkin."
        ],
        "budidaya": [
          "Perbaiki saluran drainase dan buat bedengan lebih tinggi agar perakaran tidak terendam air.",
          "Hindari penyiraman berlebihan dan pastikan jarak tanam tidak terlalu rapat."
        ],
        "hayati": [
          "Aplikasikan agen hayati Trichoderma sp. di sekitar pangkal batang dan perakaran tanaman sehat."
        ],
        "kimia": [
          "Bahan aktif fungisida yang umum digunakan untuk oomycete: metalaksil + mankozeb atau dimetomorf.",
          "Gunakan sesuai petunjuk kemasan dan rotasikan bahan aktif bersama arahan PPL."
        ]
      },
      "prevention": "Bangun bedengan tinggi dengan drainase lancar di musim hujan, gunakan mulsa plastik, rotasi tanaman, dan aplikasikan Trichoderma sejak pengolahan lahan."
    },
    {
      "id": "P08",
      "name": "Embun Tepung",
      "scientific_name": "Leveillula taurica",
      "category": "Jamur",
      "cause": "Jamur embun tepung Leveillula taurica yang berkembang di permukaan dan jaringan bawah daun pada kondisi ternaungi/lembap.",
      "summary": "Muncul bercak kuning di permukaan atas daun disertai lapisan serbuk putih seperti tepung di balik daun hingga daun rontok.",
      "image": "images/p08-embun-tepung.jpg",
      "image_caption": "Contoh serbuk putih Embun Tepung di balik daun cabai",
      "weights": {
        "G14": 0.95,
        "G15": 0.4
      },
      "treatments": {
        "segera": [
          "Pangkas dan buang daun-daun yang terserang embun tepung agar spora tidak beterbangan ke daun lain."
        ],
        "budidaya": [
          "Kurangi naungan berlebih dan atur kerapatan tajuk agar sinar matahari serta aliran udara masuk merata.",
          "Hindari kelembapan tinggi berkepanjangan di sekitar tanaman."
        ],
        "hayati": [
          "Semprotkan agen hayati Bacillus sp. atau larutan bikarbonat (soda kue encer sesuai anjuran pertanian organik) secara merata terutama di balik daun."
        ],
        "kimia": [
          "Bahan aktif yang umum digunakan: belerang (sulfur) atau heksakonazol.",
          "Aplikasikan dengan arah semprot mengenai bagian bawah daun dan ikuti aturan pakai pada label."
        ]
      },
      "prevention": "Pilih lokasi tanam yang cukup mendapat sinar matahari penuh, atur jarak tanam agar tidak terlalu rimbun, dan pantau bagian bawah daun secara rutin."
    }
  ]
};
