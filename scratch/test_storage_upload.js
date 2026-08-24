/**
 * Test: upload a small image to trainer-profile-images bucket using the service role
 * to isolate whether the issue is:
 *   (a) Storage policy / RLS
 *   (b) Bucket config
 *   (c) Path format
 */
const { createClient } = require("@supabase/supabase-js");
const fs = require("fs");
const path = require("path");

const envPath = path.join(__dirname, "..", ".env.local");
let supabaseUrl = "";
let serviceRoleKey = "";

fs.readFileSync(envPath, "utf-8").split("\n").forEach((line) => {
  const m1 = line.match(/NEXT_PUBLIC_SUPABASE_URL\s*=\s*(.*)/);
  const m2 = line.match(/SUPABASE_SERVICE_ROLE_KEY\s*=\s*(.*)/);
  if (m1) supabaseUrl = m1[1].trim().replace(/['"]/g, "");
  if (m2) serviceRoleKey = m2[1].trim().replace(/['"]/g, "");
});

// Also grab anon key
let anonKey = "";
fs.readFileSync(envPath, "utf-8").split("\n").forEach((line) => {
  const m = line.match(/NEXT_PUBLIC_SUPABASE_ANON_KEY\s*=\s*(.*)/);
  if (m) anonKey = m[1].trim().replace(/['"]/g, "");
});

console.log("Supabase URL:", supabaseUrl);

// Test 1: service role upload (bypasses RLS)
async function testServiceRoleUpload() {
  console.log("\n=== Test 1: Service Role Upload ===");
  const adminClient = createClient(supabaseUrl, serviceRoleKey, {
    auth: { persistSession: false }
  });

  // Create a tiny 1x1 PNG (valid minimal PNG bytes)
  const minimalPng = Buffer.from(
    "89504e470d0a1a0a0000000d49484452000000010000000108060000001f15c489" +
    "0000000a49444154789c6260000000020001e221bc33000000000049454e44ae426082",
    "hex"
  );

  const filePath = `user-avatars/test_service_${Date.now()}.png`;
  const { data, error } = await adminClient.storage
    .from("trainer-profile-images")
    .upload(filePath, minimalPng, { contentType: "image/png", upsert: true });

  if (error) {
    console.error("Service role upload FAILED:", error);
  } else {
    console.log("Service role upload SUCCEEDED:", data);
    // Get public URL
    const { data: urlData } = adminClient.storage
      .from("trainer-profile-images")
      .getPublicUrl(filePath);
    console.log("Public URL:", urlData.publicUrl);

    // Clean up
    await adminClient.storage.from("trainer-profile-images").remove([filePath]);
    console.log("Cleaned up test file.");
  }
}

// Test 2: Anon key upload (simulates browser client WITHOUT auth session)
async function testAnonUpload() {
  console.log("\n=== Test 2: Anon Key Upload (no session) ===");
  const anonClient = createClient(supabaseUrl, anonKey, {
    auth: { persistSession: false }
  });

  const minimalPng = Buffer.from(
    "89504e470d0a1a0a0000000d49484452000000010000000108060000001f15c489" +
    "0000000a49444154789c6260000000020001e221bc33000000000049454e44ae426082",
    "hex"
  );

  const filePath = `user-avatars/test_anon_${Date.now()}.png`;
  const { data, error } = await anonClient.storage
    .from("trainer-profile-images")
    .upload(filePath, minimalPng, { contentType: "image/png", upsert: true });

  if (error) {
    console.error("Anon upload FAILED:", JSON.stringify(error, null, 2));
  } else {
    console.log("Anon upload SUCCEEDED:", data);
    await anonClient.storage.from("trainer-profile-images").remove([filePath]);
    console.log("Cleaned up test file.");
  }
}

async function run() {
  await testServiceRoleUpload();
  await testAnonUpload();
}

run().catch(console.error);
