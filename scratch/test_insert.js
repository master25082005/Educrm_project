const { createClient } = require("@supabase/supabase-js");

// Read keys from .env.local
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
  
  // Let's test inserting with a 25-character phone number
  console.log("Testing phone column with 25 chars...");
  const { error: phoneErr } = await supabase.from("users").insert({
    id: testUserId,
    name: "Diag Test",
    email: "diag@test.com",
    phone: "+91 99999 99999 99999", // 21 characters
    role: "Admission Manager",
    department: "Admissions",
    status: "Active",
    last_login: "Never Logged In",
    date_of_joining: "2026-08-24",
    campus: "Main Campus",
    access_level: "Custom Access",
    program_access: "All Programs",
  });
  
  if (phoneErr) {
    console.log("Phone insert result error:", phoneErr.message);
  } else {
    console.log("Phone insert succeeded!");
    await supabase.from("users").delete().eq("id", testUserId);
  }
}

run();
