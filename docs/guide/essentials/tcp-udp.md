---
outline: deep
---

# Dasar-Dasar TCP/UDP <Badge type="tip" text="beta" />

## TCP (*Transmission Control Protocol*)

### 1. Konsep & Analogi

::: info Definisi Singkat
TCP adalah protokol layer transport yang menjamin data sampai ke tujuan secara berurutan dan utuh (*reliable*).
:::

- **Analogi:** Bayangkan percakapan telepon. "Halo, apakah suara saya terdengar?" -> "Ya, terdengar jelas." -> "Baik, saya mulai berbicara."
- **Karakteristik Utama:**
  - *Connection-oriented* (Harus membangun sesi koneksi terlebih dahulu).
  - *Reliable* (Memiliki jaminan pengiriman ulang jika paket hilang).
  - *Flow Control* (Mengatur laju kirim agar tidak membanjiri penerima).

### 2. Anatomi Header

*Fokus pada bagian penting:*

1. **Sequence Number (32 bit):** Nomor urut paket agar data dapat disusun ulang secara tepat di sisi penerima.
2. **Acknowledgment (32 bit):** Tanda konfirmasi penerimaan paket ("Paket hingga nomor urut tersebut sudah diterima").
3. **Control Flags (masing-masing 1 bit):** Penanda status kontrol koneksi seperti `SYN`, `ACK`, `FIN`, dan `RST`.

### 3. Mekanisme Kerja (*3-Way Handshake*)

Bagaimana TCP memulai sebuah koneksi yang andal?

```mermaid
sequenceDiagram
    Client-->>+Web-server: Kirim SYN (Seq = A)
    Web-server-->>+Client: Kirim SYN-ACK (Seq = B, ACK = A+1)
    Client-->>+Web-server: Kirim ACK (Seq = A+1, ACK = B+1)
```

## UDP (*User Datagram Protocol*)

### 1. Konsep & Analogi

::: info Definisi Singkat
UDP adalah protokol layer transport berlatensi rendah yang mengirimkan datagram secara langsung tanpa jaminan pengiriman (*unreliable*).
:::

- **Analogi:** Seperti menyiram air ke selokan atau mengirim siaran radio langsung tanpa menunggu konfirmasi pendengar.
- **Karakteristik Utama:**
  - *Connectionless* (Langsung mengirim tanpa jabat tangan koneksi).
  - *Unreliable* (Tidak ada pengiriman ulang otomatis jika paket hilang).
  - *No Flow Control* (Tidak mengatur laju penerimaan untuk menjaga latensi tetap minimal).

### 2. Anatomi Header

::: info Header UDP
UDP hanya memiliki header ringkas berukuran 8 byte.
:::

*Fokus pada bagian penting:*

1. **Source Port (16 bit):** Nomor port sumber pengirim.
2. **Destination Port (16 bit):** Nomor port tujuan pada penerima.

### 3. Mekanisme Kerja

Bagaimana UDP mengirim dan menerima paket secara langsung?

```mermaid
sequenceDiagram
    Client-->>+Web-server: Permintaan (Request)
    Web-server-->>+Client: Respons (Response)
    Web-server-->>+Client: Respons (Response)
    Web-server-->>+Client: Respons (Response)
```

<QuickQuiz topic="tcp-udp" />
