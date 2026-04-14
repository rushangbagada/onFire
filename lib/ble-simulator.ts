// Simulated BLE Gateway Logic

export async function simulateBLEPing(gatewayId: string, roomNumber: string, isCovertTrigger: boolean = false) {
  const signalData = isCovertTrigger ? {
    pattern: "TRIPLE_TAP",
    rssi: -45,
    deviceId: `BLE-CARD-${roomNumber}`
  } : {
    pattern: "HEARTBEAT",
    rssi: -60,
    deviceId: `BLE-CARD-${roomNumber}`
  };

  try {
    const res = await fetch('/api/ble/ping', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ gatewayId, signalData })
    });
    return res.json();
  } catch (error) {
    console.error("BLE Simulation failed", error);
    return null;
  }
}
