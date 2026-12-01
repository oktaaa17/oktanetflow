---
outline: deep
head:
  - - meta
    - name: description
      content: "Run the Bash Web Latency Profiler script to measure HTTP timing phases and isolate bottlenecks between application code and hosting."
  - - meta
    - name: keywords
      content: "Bash Scripting, Web Latency Profiler, curl, TTFB, Network Diagnostics, Oktanetflow"
  - - meta
    - name: author
      content: "Oktanetflow"
  - - meta
    - property: "og:title"
      content: "Lab 02: Bash Web Latency Profiler - Oktanetflow"
  - - meta
    - property: "og:description"
      content: "Measure detailed HTTP latency breakdown across endpoints directly from a Linux terminal."
  - - meta
    - property: "og:type"
      content: "article"
  - - meta
    - property: "og:image"
      content: "https://oktanetflow.vercel.app/oktanetflow.png"
  - - link
    - rel: canonical
      href: "https://oktanetflow.vercel.app/en/infra/linux/labs/bash/lab-02-bash-scripting-web-latency-profiler"
---

# Lab 02: Web Latency Profiler

## 1. Run the Web Latency Profiler

Execute the following command in a Linux terminal to profile HTTP latency across target URLs:

```bash
bash <(curl -fsSL https://oktanetflow.vercel.app/infra/linux/labs/bash/web-latency-profiler.sh | tr -d '\r')
```

::: info Usage Note
Run inside a Linux environment with `bash` and `curl` installed. This script measures structured HTTP timing phases for specified URLs to help distinguish application code bottlenecks from hosting or network latency.
:::
