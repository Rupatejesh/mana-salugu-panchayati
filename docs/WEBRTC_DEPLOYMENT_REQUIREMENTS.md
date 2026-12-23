# WebRTC Deployment Requirements & Honest Limits — Salugu Connect

## What Works Out-of-the-Box (Zero Paid Services)

- **Authenticated Socket.IO signaling** (JWT + MongoDB room authorization + mutual blocks)
- **Free public STUN** (`stun.l.google.com:19302`, `stun1.l.google.com:19302`) for peers on the same LAN, Wi-Fi, or permissive home NAT
- **End-to-end encrypted DTLS-SRTP** peer-to-peer media directly between browsers

## What Requires External Infrastructure (Not Configured Yet)

| Requirement                                                         | Why It Matters                                                                                                                                                                         | Options                                                                                                                                                 |
| :------------------------------------------------------------------ | :------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | :------------------------------------------------------------------------------------------------------------------------------------------------------ |
| **TURN Relay Server** (`TURN_SERVER_URL`, `USERNAME`, `CREDENTIAL`) | Symmetric NATs, 4G/5G carrier-grade NAT (common in rural India!), and strict office firewalls often **block direct P2P**. Without TURN, cross-network calls can fail to connect media. | Self-hosted `coturn` on a VPS, OR managed metered TURN (e.g., Metered.ca / Cloudflare Calls / Twilio NTS) — **only after owner approves cost/account**. |
| **Always-On Signaling Host**                                        | Render's Free tier **spins down after 15 min idle** (~1 min cold start), disconnecting active Socket.IO listeners.                                                                     | Paid always-on host (e.g., Render Starter / VPS) when live 24×7 calls are needed.                                                                       |
| **SFU Media Server (Large Group Meetings)**                         | Peer-to-peer mesh is capped honestly at **`≤ 6` participants**. Larger Gram Sabha broadcasts (20–200+ people) overload mobile upload bandwidth.                                        | Dedicated SFU (`LiveKit` / `mediasoup` / Jitsi) if large virtual Gram Sabhas are requested later.                                                       |

## Environment Variables (Add Privately Only If Enabling TURN)

```env
TURN_SERVER_URL=turn:your-turn-host:3478
TURN_SERVER_USERNAME=your_username
TURN_SERVER_CREDENTIAL=your_credential
```

`GET /api/v1/connect/config` automatically reports `turnConfigured: true` once all three are set.
