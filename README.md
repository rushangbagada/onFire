# SENTINEL-STAY

A covert, encrypted, tamper-resistant crisis response system for hospitality venues. Built on Next.js 14, this platform provides guests with disguised emergency beacons embedded seamlessly within standard hotel applications (e.g., room service, digital concierge) while offering security staff a tactical, highly secure command dashboard for incident response.

The system is designed to operate stealthily under duress, ensuring arbitrary actors cannot identify, intercept, or cancel an SOS trigger from the client device. Security is maximized via AES-256-GCM encryption, granular Role-Based Access Control, and an immutable evidence vault that snapshots critical hotel telemetry (CCTV feeds, door logs, BLE positioning) the moment an incident is triggered.

## Architecture Architecture

```
[ GUEST DEVICE ]               [ IOT HARDWARE ]
  Next.js PWA                   BLE Key Card
      │                              │
(Covert Triggers)              (Triple Tap)
      │                              │
      v                              v
[ ENCRYPTION LAYER ]           [ BLE GATEWAY ]
 AES-256 / XOR                   Local Network
      │                              │
      └─────────┐          ┌─────────┘
                v          v
          [ NEXT.JS API / SERVER ]
          POST /api/v1/telemetry
                │          │
        ┌───────┴──────┐   └─► [ PUSHER WEBSOCKETS ]
        v              v               │
[ PRISMA/SQLITE ] [ VAULT ]            │
    DB Store      Evidence             v
                               [ TACTICAL DISPATCH ]
                             Responder UI / Next.js
```

## Security Model

1. **Covert API Routing:** Endpoint is disguised as `POST /api/v1/telemetry` mimicking normal app analytics. 
2. **Zero-Trace Client UI:** The trigger methods never produce visual feedback indicating an SOS.
3. **Payload Encryption:** Client payloads are AES-256-GCM encrypted; keys exist only in server memory.
4. **Server-Side Immutability:** Once the SOS payload hits the server, it creates an incident and locks evidence atomically.
5. **No Client Cancellation:** Guests cannot cancel an alert. Only a Manager or Admin can cancel with an audited reason.
6. **Role-Based Redaction:** Responder roles only see floor/zone data. PI (Guest Identity) is redacted unless assigned Manager/Admin roles.

## Setup Instructions

1. `npm install`
2. Configure `.env` using `.env.example` as a template.
3. `npx prisma migrate dev --name init`
4. `npx ts-node prisma/seed.ts`
5. `npm run dev`

## Demo Walkthrough

1. Open `http://localhost:3000/dashboard` and log in as `admin@sentinel.com` (pw: `demo1234`).
2. Observe the command center UI, note the active incident seeded from DB.
3. In a new incognito window, open `http://localhost:3000/home`.
4. Click the hotel logo "S" precisely 3 times within 1.5 seconds.
5. Observe that the UI does NOT change, maintaining perfect covert operation.
6. Switch back to the Responder Dashboard. A new incident suddenly appears via Pusher websockets with an audible alert.
7. Click the Incident card. Escalate or Acknowledge.
8. Check the Escalation Timer (which turns red under 60s).
9. Attempt to access Evidence as a Security role (blocked), then as Admin (granted).

## Role Credentials

| Email | Password | Role | Permissions |
|-------|----------|------|-------------|
| guest@sentinel.com | demo1234 | GUEST | Access PWA triggers |
| officer@sentinel.com | demo1234 | SECURITY | Access Dashboard, ACK incidents |
| mgr@sentinel.com | demo1234 | MANAGER | Access Dashboard, Cancel incidents, View Guest ID |
| admin@sentinel.com | demo1234 | ADMIN | All above + Access Evidence Vault |