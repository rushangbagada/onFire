import { supabase } from "./supabase";

export async function lockEvidence(incidentId: string, incidentData: any, encryptedPayload: string) {
  const floor = incidentData.floor || 1;
  const zone = incidentData.zone || "A";

  const mockCameras = [
    { id: `CAM-F${floor}-${zone}-01`, location: `Corridor ${zone}`, status: "RECORDING" },
    { id: `CAM-F${floor}-${zone}-02`, location: `Elevator Lobby`, status: "RECORDING" },
    { id: `CAM-F${floor}-${zone}-03`, location: `Stairwell ${zone}`, status: "RECORDING" },
  ];

  const mockDoorEvents = Array.from({ length: 10 }).map((_, i) => ({
    timestamp: new Date(Date.now() - i * 60000 - Math.random() * 5000).toISOString(),
    event: i % 2 === 0 ? "ENTRY_GRANTED" : "EXIT",
    cardId: i % 3 === 0 ? "STAFF_HK_04" : `GUEST_${incidentData.roomNumber}`,
  }));

  const mockBleEvents = Array.from({ length: 5 }).map((_, i) => ({
    timestamp: new Date(Date.now() - i * 30000).toISOString(),
    gatewayId: `GW-F${floor}-${zone}`,
    rssi: -50 - Math.floor(Math.random() * 30),
    deviceType: "GUEST_CARD",
  }));

  const evidences = [
    { type: "INCIDENT_SNAPSHOT", data: JSON.stringify(incidentData) },
    { type: "CCTV_FEED_LIST", data: JSON.stringify(mockCameras) },
    { type: "DOOR_ACCESS_LOG", data: JSON.stringify(mockDoorEvents) },
    { type: "BLE_GATEWAY_LOG", data: JSON.stringify(mockBleEvents) },
    { type: "TRIGGER_PAYLOAD", data: encryptedPayload },
  ];

  await (supabase.from("Evidence") as any).insert(
    evidences.map(ev => ({
      incidentId,
      type: ev.type,
      data: ev.data,
      lockedAt: new Date().toISOString(),
    }))
  );
}
