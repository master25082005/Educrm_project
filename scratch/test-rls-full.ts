import { createClient } from "@supabase/supabase-js";

const supabaseUrl = "https://mxnhqhswsehlbueyfdsx.supabase.co";
const serviceRoleKey = "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6Im14bmhxaHN3c2VobGJ1ZXlmZHN4Iiwicm9sZSI6InNlcnZpY2Vfcm9sZSIsImlhdCI6MTc4MzI2NjQ1MiwiZXhwIjoyMDk4ODQyNDUyfQ.s8_Bm7F3rNmTP1Jav9eDAuOCIdv38BoNP-KQs7VhdyY";
const anonKey = "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6Im14bmhxaHN3c2VobGJ1ZXlmZHN4Iiwicm9sZSI6ImFub24iLCJpYXQiOjE3ODMyNjY0NTIsImV4cCI6MjA5ODg0MjQ1Mn0.NOnJZ50dLXq6MfChXRRF3n4mDl66INZiudFGm7TGE_Q";

const svc = createClient(supabaseUrl, serviceRoleKey);

async function insertAsUser(accessToken: string, payload: any) {
  const res = await fetch(`${supabaseUrl}/rest/v1/study_materials`, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      "apikey": anonKey,
      "Authorization": `Bearer ${accessToken}`,
      "Prefer": "return=representation"
    },
    body: JSON.stringify(payload)
  });
  
  const text = await res.text();
  if (!res.ok) {
    return { error: text, data: null };
  }
  
  try {
    return { data: JSON.parse(text), error: null };
  } catch {
    return { data: text, error: null };
  }
}

async function run() {
  console.log("=== RLS Policy Integration Test (via REST API) ===\n");

  // Fetch trainer user
  const { data: trainers } = await svc.from("users")
    .select("id, name, role, email")
    .eq("role", "Trainer")
    .limit(1);
  
  if (!trainers || trainers.length === 0) {
    console.error("No trainers found");
    return;
  }
  const trainer = trainers[0];
  console.log(`Trainer: ${trainer.name}, id: ${trainer.id}`);

  // Generate a magic link and verify to get a session
  const { data: linkData } = await svc.auth.admin.generateLink({
    type: "magiclink",
    email: trainer.email
  });

  const hashedToken = linkData?.properties?.hashed_token;
  if (!hashedToken) {
    console.error("Could not get hashed token");
    return;
  }

  // Verify OTP to get session token
  const authClient = createClient(supabaseUrl, anonKey);
  const { data: sessionData, error: sessionErr } = await authClient.auth.verifyOtp({
    type: "magiclink",
    token_hash: hashedToken
  });

  if (sessionErr || !sessionData?.session) {
    console.error("Could not get session:", sessionErr?.message);
    return;
  }

  const accessToken = sessionData.session.access_token;
  console.log(`Authenticated as: uid: ${sessionData.user?.id}\n`);

  const basePayload = {
    subject: "Testing",
    course: "Test",
    batch: "Test Batch",
    type: "DOC",
    upload_date: new Date().toISOString().split("T")[0],
    bucket: null,
    path: null,
    file_name: null,
    mime_type: null,
    size: 0,
    external_url: "https://test.example.com",
    is_downloadable: true
  };

  // Test 1: Correct owner (should PASS)
  console.log("=== Test 1: Insert with correct uploaded_by (should succeed) ===");
  const result1 = await insertAsUser(accessToken, {
    ...basePayload,
    title: "RLS Test - Correct Owner",
    uploaded_by: trainer.name
  });
  if (result1.error) {
    console.error("FAIL:", result1.error);
  } else {
    const record = Array.isArray(result1.data) ? result1.data[0] : result1.data;
    console.log("PASS - Insert succeeded, id:", record?.id);
    if (record?.id) {
      await svc.from("study_materials").delete().eq("id", record.id);
      console.log("Cleanup done.");
    }
  }

  // Test 2: Wrong owner (should FAIL with RLS error)
  console.log("\n=== Test 2: Insert with wrong uploaded_by (should fail RLS) ===");
  const result2 = await insertAsUser(accessToken, {
    ...basePayload,
    title: "RLS Test - Wrong Owner",
    uploaded_by: "Some Other Trainer Name"
  });
  if (result2.error) {
    const err: any = result2.error;
    if (typeof err === "string" && (err.includes("row-level security") || err.includes("violates") || err.includes("403") || err.includes("insufficient"))) {
      console.log("PASS - RLS correctly rejected spoofed insert:", err.substring(0, 100));
    } else {
      console.log("Rejected (different error):", err.substring(0, 200));
    }
  } else {
    const record = Array.isArray(result2.data) ? result2.data[0] : result2.data;
    console.error("FAIL - Insert with wrong owner succeeded! id:", record?.id);
    if (record?.id) await svc.from("study_materials").delete().eq("id", record.id);
  }

  // Test 3: External URL, correct owner (should PASS)
  console.log("\n=== Test 3: External URL with correct uploaded_by (should succeed) ===");
  const result3 = await insertAsUser(accessToken, {
    title: "RLS Test - External URL",
    subject: "URL test",
    course: "Test",
    batch: "Test Batch",
    type: "DOC",
    uploaded_by: trainer.name,
    upload_date: new Date().toISOString().split("T")[0],
    bucket: null,
    path: null,
    file_name: null,
    mime_type: "text/html",
    size: 0,
    external_url: "https://github.com/test-slides",
    is_downloadable: false
  });
  if (result3.error) {
    console.error("FAIL:", result3.error);
  } else {
    const record = Array.isArray(result3.data) ? result3.data[0] : result3.data;
    console.log("PASS - External URL insert succeeded, id:", record?.id);
    if (record?.id) {
      await svc.from("study_materials").delete().eq("id", record.id);
      console.log("Cleanup done.");
    }
  }

  console.log("\n=== All RLS Tests Complete ===");
}

run().catch(console.error);
