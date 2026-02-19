import { Component } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { ToastController } from '@ionic/angular';
import { FormsModule } from '@angular/forms';

import {
  IonHeader,
  IonToolbar,
  IonTitle,
  IonContent,
  IonCard,
  IonCardHeader,
  IonCardTitle,
  IonCardContent,
  IonInput,
  IonButton,
  IonItem,
  IonLabel,
  IonToggle
} from "@ionic/angular/standalone"; 

@Component({
  selector: 'app-home',
  templateUrl: 'home.page.html',
  standalone: true,
  imports: [
    FormsModule,
    IonHeader,
    IonToolbar,
    IonTitle,
    IonContent,
    IonCard,
    IonCardHeader,
    IonCardTitle,
    IonCardContent,
    IonInput,
    IonButton,
    IonItem,
    IonLabel,
    IonToggle
  ],
})
export class HomePage {

  username = ''; // Menyimpan input username
  password = ''; // Menyimpan input password
  isFakeGPS = false; // Status toggle Fake GPS

  constructor(
    private http: HttpClient, // Untuk komunikasi ke backend
    private toast: ToastController // Untuk menampilkan pesan notifikasi
  ) {}

  // LOGIN VULNERABLE
  loginVulnerable() {
    const data = { // Data yang dikirim ke server
      username: this.username,
      password: this.password
    };

    console.log("DATA KIRIM:", data); // Debug melihat data yang dikirim

    this.http.post('http://localhost:3000/api/login-vulnerable', data)
      .subscribe({
        next: (res: any) => this.showToast(res.message, 'warning'), // Jika berhasil
        error: () => this.showToast('Login Gagal', 'danger') // Jika gagal
      });
  }

  // LOGIN SECURE
  loginSecure() {
    const data = { // Data login
      username: this.username,
      password: this.password
    };

    console.log("DATA KIRIM:", data); // Debug

    this.http.post('http://localhost:3000/api/login-secure', data)
      .subscribe({
        next: (res: any) => this.showToast(res.message, 'success'), // Jika berhasil
        error: () => this.showToast('Login Gagal', 'danger') // Jika gagal
      });
  }

  // FAKE GPS
  kirimLokasi() {
    const payload = { // Data lokasi yang dikirim ke server
      lat: -6.732023,
      lng: 108.552319,
      isMock: this.isFakeGPS // Status apakah menggunakan fake GPS
    };

    this.http.post('http://localhost:3000/api/absen-lokasi', payload)
      .subscribe({
        next: (res: any) => this.showToast(res.message, 'primary'), // Jika diterima
        error: (err) => this.showToast(err.error.message, 'danger') // Jika ditolak server
      });
  }

  async showToast(msg: string, color: string) {
    const t = await this.toast.create({ // Membuat toast
      message: msg,
      duration: 2000, // Tampil 2 detik
      color: color // Warna sesuai status (success, danger, dll)
    });
    t.present(); // Menampilkan toast
  }
}
