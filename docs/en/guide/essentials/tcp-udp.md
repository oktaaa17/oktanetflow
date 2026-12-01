---
outline: deep
---

# TCP/UDP Essentials <Badge type="tip" text="beta" />

## TCP (*Transmission Control Protocol*)

### 1. Concept & Analogy

::: info Quick Definition
TCP is a connection-oriented transport protocol that guarantees reliable, ordered delivery of data streams.
:::

- **Analogy:** Think of a phone call. "Hello, can you hear me?" -> "Yes, I hear you." -> "Great, I'll start speaking."
- **Key Characteristics:**
  - **Connection-oriented**: Establishes a session before exchanging payload data.
  - **Reliable**: Retransmits lost segments automatically.
  - **Flow Control**: Prevents a fast sender from overwhelming a slower receiver.

### 2. Header Anatomy

*Key fields to focus on:*

1. **Sequence Number (32 bits):** Tracks byte order so segments can be reassembled accurately.
2. **Acknowledgment Number (32 bits):** Confirms receipt ("Data up to this sequence has arrived").
3. **Control Flags (1 bit each):** Session control indicators including `SYN`, `ACK`, `FIN`, and `RST`.

### 3. How It Works (3-Way Handshake)

How does TCP establish a reliable session?

```mermaid
sequenceDiagram
    Client-->>+Web-server: Send SYN (Seq = A)
    Web-server-->>+Client: Send SYN-ACK (Seq = B, ACK = A+1)
    Client-->>+Web-server: Send ACK (Seq = A+1, ACK = B+1)
```

## UDP (*User Datagram Protocol*)

### 1. Concept & Analogy

::: info Quick Definition
UDP is a lightweight, connectionless transport protocol that prioritizes speed over delivery guarantees.
:::

- **Analogy:** Like shouting across a room or streaming live radio without waiting for listeners to confirm every word.
- **Key Characteristics:**
  - **Connectionless**: Sends datagrams immediately with zero handshake overhead.
  - **Unreliable**: No built-in retransmission for dropped packets.
  - **No Flow Control**: Minimal header processing keeps latency low for DNS, VoIP, and gaming.

### 2. Header Anatomy

::: info UDP Header
UDP uses a compact, fixed 8-byte header.
:::

*Key fields to focus on:*

1. **Source Port (16 bits):** Sender application port number.
2. **Destination Port (16 bits):** Receiver application port number.

### 3. How It Works

How does UDP exchange datagrams directly?

```mermaid
sequenceDiagram
    Client-->>+Web-server: Request
    Web-server-->>+Client: Response
    Web-server-->>+Client: Response
    Web-server-->>+Client: Response
```

<QuickQuiz topic="tcp-udp" />
