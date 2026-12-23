# Video Call Architecture — Salugu Connect (`WebRTC + Socket.IO`)

## Architecture Summary

**Salugu Connect** (`/connect`) pairs **REST room management** (`/api/v1/connect/*`) with an **authenticated Socket.IO signaling server** (`server/src/modules/connect/connect.socket.js`) and browser-native **`RTCPeerConnection`**.

```
Citizen Browser A  <── WSS /socket.io (JWT) ──>  Express 5 + Socket.IO Signaling
        ▲                                                   ▲
        └──────── Peer-to-Peer WebRTC Media (SRTP) ─────────┘
                     (STUN direct; TURN relay if NAT blocks)
```

## Supported Features

- **1-to-1 video calls** & **audio-only calls**
- **Panchayat appointment-based calls** (`scheduledAt` + purpose note)
- **Authorized group & virtual community meetings** (mesh cap: **`maxParticipants = 6`**)
- Incoming call alerts with **Accept** / **Reject** controls
- Explicit user-triggered camera/mic permission (never auto-activated!)
- Mute/unmute mic, toggle camera, screen sharing (`getDisplayMedia`), End Call
- Mutual **block/unblock** enforcement & **abuse reporting**

## Security & Privacy Controls

1. **JWT Handshake Auth:** Unauthenticated Socket.IO connections are rejected immediately with `AUTH_REQUIRED`.
2. **Room Membership Authorization:** Non-members receive `ROOM_FORBIDDEN` on `room:join` and cannot receive/inject SDP offers, answers, or ICE candidates.
3. **Mutual Blocking:** Blocked accounts cannot create rooms together (`403 BLOCKED_PARTICIPANT`) or join shared rooms.
4. **Recording Disabled by Default:** `recordingEnabled` is locked `false` (`immutable: true`) in MongoDB schema.
5. **Rate & Payload Limits:** `maxHttpBufferSize: 128 KB` and per-socket sliding window (`80 events / 10s`).
6. **Zero Server Media Storage:** Media streams travel directly peer-to-peer (DTLS-SRTP encrypted), never persisted on the Express server.
