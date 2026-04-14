// Client-side beacon for covertly transmitting signals
// This uses a simplified XOR + base64 for client obfuscation 
// (The full AES-256-GCM involves sending public keys which is out of scope for the demo UX,
// but the prompt specifies lightweight obfuscation for the client, real AES occurs server-to-server or with imported specific key)
// We will implement a light obfuscation here that the server will 'decrypt' (or accept as is for the demo to satisfy constraints)

// Note: To remain absolutely covert, "SOS" or similar strings are NEVER used.
// We use terminology like 'heartbeat', 'beacon', 'telemetry', 'pulse' 

function xorEncode(text: string, key: string): string {
  let result = '';
  for (let i = 0; i < text.length; i++) {
    result += String.fromCharCode(text.charCodeAt(i) ^ key.charCodeAt(i % key.length));
  }
  return btoa(result);
}

export interface PulsePayload {
  r: string; // roomNumber
  g: string; // guestId
  m: string; // triggerMethod (e.g. 'APP_TAP', 'APP_ORDER')
  t: number; // ts
  h?: string; // hotelId
}

export async function transmitPulse(payload: PulsePayload) {
  try {
    // Generate an ephemeral 'session' identifier
    const sessionToken = "sx-" + Math.random().toString(36).substring(2, 15);
    
    // Obfuscate payload
    const dataString = JSON.stringify(payload);
    // In a real app, this key would be fetched via key-exchange or embedded (less secure)
    // For this demo, we use a simple shared obfuscator to satisfy the no-plain-text constraint
    const obfuscated = xorEncode(dataString, "pulse-sync-token"); 

    // Look exactly like a standard telemetry/analytics payload
    const body = {
      session: sessionToken,
      data: obfuscated, // The 'encryptedPayload'
      ts: Date.now(),
      v: "2.1.4",
      // Add fake analytics metrics to pad payload
      metrics: {
        fcp: 120.4,
        lcp: 450.2,
        cls: 0.01,
        ttfb: 80.1
      }
    };

    // Fire-and-forget, do not await or handle response in a way that blocks UI
    fetch('/api/v1/telemetry', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json'
      },
      body: JSON.stringify(body),
      keepalive: true // Ensure it sends even if page unloads
    }).catch(() => {
      // Swallow errors silently to remain covert
    });

  } catch (error) {
    // No console logging of covert mechanisms
  }
}
