require('dotenv').config();
const { createClient } = require('@supabase/supabase-js');
const bcrypt = require('bcryptjs');

const supabase = createClient(
  process.env.NEXT_PUBLIC_SUPABASE_URL || "",
  process.env.SUPABASE_SERVICE_ROLE_KEY || ""
);

async function main() {
  if (!process.env.NEXT_PUBLIC_SUPABASE_URL || !process.env.SUPABASE_SERVICE_ROLE_KEY) {
      console.warn("Please set NEXT_PUBLIC_SUPABASE_URL and SUPABASE_SERVICE_ROLE_KEY in `.env` to seed.");
      return;
  }

  console.log("Cleaning up database...");
  await supabase.from("AuditLog").delete().neq('id', '0');
  await supabase.from("Evidence").delete().neq('id', '0');
  await supabase.from("Incident").delete().neq('id', '0');
  await supabase.from("BLEGateway").delete().neq('id', '0');
  await supabase.from("User").delete().neq('id', '0');
  await supabase.from("Hotel").delete().neq('id', '0');

  console.log("Seeding Hotel...");
  const { data: hotel, error: hotelError } = await supabase.from("Hotel").insert({
    name: "Grand Sentinel Palace",
    address: "100 Confidential Way",
    floors: 8,
    encryptionKeyHash: "mocked-hash",
  }).select().single();

  if (hotelError) {
      console.error("Error creating hotel. Have you run the SQL in database.sql yet?");
      console.error(hotelError);
      return;
  }

  console.log(`Hotel created: ${hotel.id}`);

  const users = [
    { email: "guest@sentinel.com", name: "John Guest", role: "GUEST" },
    { email: "officer@sentinel.com", name: "Officer Smith", role: "SECURITY" },
    { email: "captain@sentinel.com", name: "Captain Holt", role: "SECURITY" },
    { email: "mgr@sentinel.com", name: "Manager Davis", role: "MANAGER" },
    { email: "admin@sentinel.com", name: "System Admin", role: "ADMIN" },
  ];

  const pwHash = await bcrypt.hash("demo1234", 10);
  for (const u of users) {
    const { error: userError } = await supabase.from("User").insert({
      ...u,
      hotelId: hotel.id,
      passwordHash: pwHash,
    });
    if (userError) console.error(`Error creating user ${u.email}:`, userError);
    else console.log(`User created: ${u.email}`);
  }

  const gateways = [];
  for (let i = 1; i <= 8; i++) {
    gateways.push({
      hotelId: hotel.id,
      floor: i,
      zone: "A",
      status: "ONLINE",
      lastPingAt: new Date().toISOString(),
    });
  }
  await supabase.from("BLEGateway").insert(gateways);

  // Resolved incident
  await supabase.from("Incident").insert({
    hotelId: hotel.id,
    guestId: "GUEST_OLD",
    roomNumber: "305",
    floor: 3,
    zone: "B",
    triggerMethod: "PHONE",
    status: "RESOLVED",
    severity: "LOW",
    encryptedPayload: "mock",
    createdAt: new Date(Date.now() - 2 * 3600000).toISOString(),
    resolvedAt: new Date(Date.now() - 1.5 * 3600000).toISOString(),
  });

  // Active incident
  await supabase.from("Incident").insert({
    hotelId: hotel.id,
    guestId: "GUEST_NEW",
    roomNumber: "712",
    floor: 7,
    zone: "A",
    triggerMethod: "APP_TAP",
    status: "ACTIVE",
    severity: "MEDIUM",
    encryptedPayload: "mock_active",
    createdAt: new Date(Date.now() - 4 * 60000).toISOString(),
  });

  console.log("Seed complete.");
}

main().catch(console.error);
