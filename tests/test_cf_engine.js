const assert = require("assert");
const fs = require("fs");
const path = require("path");
const Engine = require("../web/engine.js");

const rootDir = path.resolve(__dirname, "..");
const kbPath = path.join(rootDir, "knowledge_base", "knowledge.json");
const kbDataJsPath = path.join(rootDir, "web", "knowledge-data.js");
const kb = JSON.parse(fs.readFileSync(kbPath, "utf8"));

console.log("=== Unit Test Mesin Certainty Factor (Solusi Cabai) ===");

// Cek sinkronisasi knowledge.json dan web/knowledge-data.js
const normalize = (s) => s.replace(/\r\n/g, "\n").trim();
const expectedJs =
  "/* Auto-synced from knowledge_base/knowledge.json */\nwindow.SOLUSI_CABAI_KB = " +
  normalize(fs.readFileSync(kbPath, "utf8")) +
  ";";
assert.strictEqual(
  normalize(fs.readFileSync(kbDataJsPath, "utf8")),
  expectedJs,
  "web/knowledge-data.js harus sinkron dengan knowledge_base/knowledge.json"
);
console.log("[LULUS] Sinkronisasi knowledge.json <-> web/knowledge-data.js");

// Skenario 1: Antraknosa kuat (P01 = 96.1%, Tinggi)
const res1 = Engine.predictCertaintyFactor(
  { G01: 0.8, G02: 1.0, G17: 0.6 },
  kb
);
assert.strictEqual(res1.status, "ok");
assert.strictEqual(res1.top_diseases[0].id, "P01");
assert.strictEqual(res1.top_diseases[0].percent, 96.1);
assert.strictEqual(res1.top_diseases[0].level, "Tinggi");
console.log(
  `[LULUS] Skenario 1 (Antraknosa): ${res1.top_diseases[0].name} = ${res1.top_diseases[0].percent}% (${res1.top_diseases[0].level})`
);

// Skenario 2: Gejala ganda Virus Kuning & Mosaik (3 teratas & urutan ranking)
const res2 = Engine.predictCertaintyFactor(
  { G09: 0.6, G10: 0.8, G12: 1.0, G20: 0.4 },
  kb
);
assert.strictEqual(res2.status, "ok");
assert.ok(res2.top_diseases.length <= 3);
assert.strictEqual(res2.top_diseases[0].id, "P05");
assert.strictEqual(res2.top_diseases[0].percent, 97.3);
assert.strictEqual(res2.top_diseases[1].id, "P06");
assert.strictEqual(res2.top_diseases[1].percent, 56.8);
assert.strictEqual(res2.top_diseases[1].level, "Sedang");
console.log(
  `[LULUS] Skenario 2 (Ranking Top 3): #1 ${res2.top_diseases[0].id} (${res2.top_diseases[0].percent}%), #2 ${res2.top_diseases[1].id} (${res2.top_diseases[1].percent}%)`
);

// Skenario 3: Keyakinan tertinggi < 30% -> pesan hubungi penyuluh
const res3 = Engine.predictCertaintyFactor({ G15: 0.4 }, kb);
assert.strictEqual(res3.status, "insufficient");
assert.strictEqual(
  res3.message,
  "Gejala belum cukup untuk menyimpulkan, hubungi penyuluh pertanian setempat"
);
assert.strictEqual(res3.top_diseases[0].percent, 20);
assert.strictEqual(res3.top_diseases[0].level, "Rendah");
console.log(
  `[LULUS] Skenario 3 (CF < 30%): status=${res3.status}, tertinggi=${res3.top_diseases[0].percent}% (${res3.top_diseases[0].level})`
);

// Validasi input kosong & kode tidak dikenal
const resEmpty = Engine.predictCertaintyFactor({ G01: 0, G02: 0 }, kb);
assert.strictEqual(resEmpty.status, "empty");
assert.strictEqual(resEmpty.top_diseases.length, 0);

const resInvalid = Engine.predictCertaintyFactor({ G99: 1.0, G14: 1.0 }, kb);
assert.strictEqual(resInvalid.status, "ok");
assert.deepStrictEqual(resInvalid.ignored_codes, ["G99"]);
assert.strictEqual(resInvalid.top_diseases[0].id, "P08");
assert.strictEqual(resInvalid.top_diseases[0].percent, 95);
console.log("[LULUS] Validasi input kosong & kode tidak valid (G99 diabaikan, P08 = 95%)");
