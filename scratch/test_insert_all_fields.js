const { createClient } = require("@supabase/supabase-js");
const fs = require("fs");
const path = require("path");

const envPath = path.join(__dirname, "..", ".env.local");
let supabaseUrl = "";
let serviceRoleKey = "";

if (fs.existsSync(envPath)) {
  const envContent = fs.readFileSync(envPath, "utf-8");
  envContent.split("\n").forEach((line) => {
    const matchUrl = line.match(/NEXT_PUBLIC_SUPABASE_URL\s*=\s*(.*)/);
    const matchKey = line.match(/SUPABASE_SERVICE_ROLE_KEY\s*=\s*(.*)/);
    if (matchUrl) supabaseUrl = matchUrl[1].trim().replace(/['"]/g, "");
    if (matchKey) serviceRoleKey = matchKey[1].trim().replace(/['"]/g, "");
  });
}

console.log("Supabase URL:", supabaseUrl);
if (!supabaseUrl || !serviceRoleKey) {
  console.error("Missing env keys!");
  process.exit(1);
}

const supabase = createClient(supabaseUrl, serviceRoleKey, {
  auth: { persistSession: false },
});

async function run() {
  const testUserId = "test-uuid-diag-9999";
  
  // Clean up existing
  await supabase.from("users").delete().eq("id", testUserId);
  
  const testPayload = {
    id: testUserId,
    name: "Diag Test",
    email: "diag@test.com",
    phone: "+91 9999999999", // standard 14 chars
    role: "Admission Manager",
    department: "Admissions",
    status: "Active",
    last_login: "Never Logged In",
    date_of_joining: "2026-08-24",
    campus: "Main Campus",
    access_level: "Custom Access",
    program_access: "All Programs",
  };

  // Test 1: Try base insert
  console.log("\n--- Test 1: Standard Base Insert ---");
  const { error: err1 } = await supabase.from("users").insert(testPayload);
  if (err1) {
    console.error("Test 1 failed:", err1);
  } else {
    console.log("Test 1 succeeded!");
    await supabase.from("users").delete().eq("id", testUserId);
  }

  // Test 2: Let's test inserting a Counsellor (violating the check constraint)
  console.log("\n--- Test 2: Inserting 'Counsellor' ---");
  const { error: err2 } = await supabase.from("users").insert({
    ...testPayload,
    role: "Counsellor"
  });
  if (err2) {
    console.error("Test 2 failed:", err2);
  } else {
    console.log("Test 2 succeeded!");
    await supabase.from("users").delete().eq("id", testUserId);
  }

  // Test 3: Let's test inserting a Senior Counsellor (length 17 chars, but violates constraint)
  console.log("\n--- Test 3: Inserting 'Senior Counsellor' ---");
  const { error: err3 } = await supabase.from("users").insert({
    ...testPayload,
    role: "Senior Counsellor"
  });
  if (err3) {
    console.error("Test 3 failed:", err3);
  } else {
    console.log("Test 3 succeeded!");
    await supabase.from("users").delete().eq("id", testUserId);
  }
}

run();
