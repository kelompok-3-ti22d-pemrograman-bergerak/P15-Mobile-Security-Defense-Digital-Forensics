const express = require('express'); // Framework untuk membuat server & API
const bodyParser = require('body-parser'); // Membaca data JSON dari client
const mysql = require('mysql2'); // Koneksi ke database MySQL
const cors = require('cors'); // Agar API bisa diakses dari frontend beda port

const app = express(); // Membuat server Express

app.use(cors()); // Mengaktifkan CORS
app.use(bodyParser.json()); // Mengizinkan request format JSON

const db = mysql.createConnection({ // Konfigurasi koneksi database
  host: 'localhost', user: 'root', password: '', database: 'db_ojeksiber'
});

// MIDDLEWARE FORENSIK (Mencatat semua request masuk)
app.use((req, res, next) => {
  const ip = req.headers['x-forwarded-for'] || req.socket.remoteAddress; // Ambil IP user
  const userAgent = req.headers['user-agent']; // Ambil info device/browser
  const timestamp = new Date().toISOString(); // Waktu akses
  
  console.log(`[FORENSIC LOG] TIME: ${timestamp} | IP: ${ip} | DEVICE: ${userAgent} | PATH: ${req.path}`);
  // Menampilkan jejak akses

  next();
});

// 1. LOGIN TIDAK AMAN
app.post('/api/login-vulnerable', (req, res) => {
  const { username, password } = req.body; // Ambil input user

  const query = `SELECT * FROM users WHERE username = '${username}' AND password = '${password}'`;
  // Input langsung digabung ke query → bisa disusupi hacker

  db.query(query, (err, results) => {
    if (err) return res.status(500).json(err); // Jika Error database
    if (results.length > 0) { // Jika data cocok
      res.json({ message: "LOGIN BERHASIL (Vulnerable)", user: results[0] });
    } else {
      res.status(401).json({ message: "Login Gagal" }); // Jika tidak cocok
    }
  });
});

// 2. LOGIN AMAN
app.post('/api/login-secure', (req, res) => {
  const { username, password } = req.body; // Ambil input user

  const query = 'SELECT * FROM users WHERE username = ? AND password = ?';
  // Menggunakan ? agar input dianggap data, bukan perintah SQL

  db.query(query, [username, password], (err, results) => {
    if (results.length > 0) {
      res.json({ message: "LOGIN BERHASIL (Secure)", user: results[0] });
    } else {
      res.status(401).json({ message: "Login Gagal" });
    }
  });
});

// 3. DETEKSI FAKE GPS
app.post('/api/absen-lokasi', (req, res) => {
  const { lat, lng, isMock } = req.body; // Ambil data lokasi & status fake
  const ip = req.socket.remoteAddress; // Ambil IP user

  if (isMock === true) { // Jika terdeteksi lokasi palsu
    console.log(`[ALERT] FAKE GPS DETECTED from IP: ${ip}`);
    return res.status(403).json({ message: "DILARANG MENGGUNAKAN TUYUL (Fake GPS)!" });
  }

  res.json({ message: "Absen Lokasi Berhasil Diterima" }); // Jika aman
});

app.listen(3000, () => console.log('Server OjekSiber berjalan di port 3000'));
// Menjalankan server di port 3000
