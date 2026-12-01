---
outline: deep
head:
  - - meta
    - name: description
      content: "Panduan penggunaan skrip Bash Web Latency Profiler untuk mengukur waktu respons dan mengisolasi latensi jaringan maupun hosting."
  - - meta
    - name: keywords
      content: "Bash Scripting, Web Latency Profiler, curl, TTFB, Network Diagnostics, Oktanetflow"
  - - meta
    - name: author
      content: "Oktanetflow"
  - - meta
    - property: "og:title"
      content: "Lab 02: Profiler Latensi Web dengan Bash - Oktanetflow"
  - - meta
    - property: "og:description"
      content: "Jalankan profiler latensi web berbasis Bash untuk memetakan bottleneck antara aplikasi dan hosting."
  - - meta
    - property: "og:type"
      content: "article"
  - - meta
    - property: "og:image"
      content: "https://oktanetflow.vercel.app/oktanetflow.png"
  - - link
    - rel: canonical
      href: "https://oktanetflow.vercel.app/infra/linux/labs/bash/lab-02-bash-scripting-web-latency-profiler"
---

# Lab 02: Profiler Latensi Web dengan Bash

## 1. Jalankan Web Latency Profiler

Jalankan perintah berikut di terminal Linux untuk melakukan pengukuran latensi pada target URL:

```bash
bash <(curl -fsSL https://oktanetflow.vercel.app/infra/linux/labs/bash/web-latency-profiler.sh | tr -d '\r')
```

::: info Catatan Penggunaan
Jalankan pada lingkungan Linux yang memiliki `bash` dan `curl`. Skrip ini mengukur rincian latensi permintaan HTTP untuk berbagai URL target dan menampilkan hasil terstruktur guna membantu membedakan apakah hambatan berasal dari kode aplikasi atau jaringan/hosting.
:::
