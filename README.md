# 🛡️ Sentinel: AI-Driven Emergency Response System

Sentinel is a next-generation command-and-control dashboard designed for hospitality and industrial security. It integrates **VideoMAE Deep Learning** with real-time telemetry to provide instantaneous criminal activity detection and automated tactical dispatch.

## 🚀 Key Features

*   **Neural Surveillance**: Real-time video classification using the VideoMAE-V2 architecture.
*   **Zero-Click Dispatch**: Automated escalation of incidents (Abuse, Assault, Fire, etc.) directly to the command center.
*   **Tactical Dashboard**: A high-fidelity, glassmorphic interface for security operators providing live telemetry and sector maps.
*   **Evidence Vault**: Secure, encrypted storage of incident payloads, STT transcripts, and synchronized CCTV snapshots.
*   **Multi-Channel Escalation**: Automated SMS notification via Twilio based on incident severity and type.

## 🧠 AI Intelligence

Sentinel utilizes the **VideoMAE-Large** model, fine-tuned on the **UCF-Crime Dataset**.

*   **Model Reference**: `OPear/videomae-large-finetuned-UCF-Crime`
*   **Capabilities**: Detects 13 classes of activity, including Abuse, Arrest, Arson, Assault, Burglary, Explosion, Fighting, RoadAccidents, Robbery, Shooting, Shoplifting, Stealing, and Vandalism.
*   **Inference Pipeline**: 
    1. Uniform sampling of 16 frames from surveillance streams.
    2. Deep feature extraction via Video Vision Transformer.
    3. Softmax probability classification for threat assessment.

## 🛠️ Technology Stack

*   **Frontend**: Next.js 14 (App Router), Tailwind CSS, Lucide Icons.
*   **Backend**: Node.js (Next API Routes), FastAPI (Python AI Inference).
*   **Database**: Supabase (PostgreSQL) with Row-Level Security.
*   **Real-time**: Pusher (WebSockets) for millisecond-latency alert broadcasting.
*   **Auth**: NextAuth.js with JWT Strategy & RBAC (Role-Based Access Control).

## 🔄 System Workflow

```mermaid
sequenceDiagram
    participant U as Surveillance Stream
    participant AI as VideoMAE Neural Net (FastAPI)
    participant B as Sentinel Backend (Next.js)
    participant D as Supabase DB
    participant P as Pusher (Real-time)
    participant C as Command Center Dashboard

    U->>AI: Upload Footage Packet
    AI->>AI: Frame Sampling & Neural Inference
    AI->>B: POST /api/ml/predict (Prediction Results)
    B->>B: Category Mapping (AI -> Tactical Protocol)
    B->>D: Store Incident & Lock Evidence
    B->>P: Broadcast "new-incident"
    P->>C: Push Alert to UI
    C->>C: Trigger Audio Alarm & Visual Badge
```

## ⚙️ Installation & Setup

1.  **Clone the infrastructure**:
    ```bash
    git clone [repository-url]
    cd onFire
    ```

2.  **Install dependencies**:
    ```bash
    npm install
    ```

3.  **Environment Configuration**:
    Create a `.env.local` file with the following:
    ```env
    NEXT_PUBLIC_SUPABASE_URL=your_supabase_url
    SUPABASE_SERVICE_ROLE_KEY=your_service_key
    NEXT_PUBLIC_PUSHER_KEY=your_pusher_key
    NEXT_PUBLIC_PUSHER_CLUSTER=your_cluster
    PUSHER_SECRET=your_pusher_secret
    AUTH_SECRET=your_nextauth_secret
    ```

4.  **Run Development Server**:
    ```bash
    npm run dev
    ```

## 💂‍♂️ Operational Protocols

*   **Lobby/Front Desk**: Access via internal override (Triple-tap logo interaction).
*   **Security Teams**: Real-time push alerts with severity levels (MEDIUM -> HIGH -> CRITICAL).
*   **Command Center**: Full oversight of all sectors via the Neural Analysis module.

---
**SENTINEL** - *Precision Security Through Neural Intelligence.*