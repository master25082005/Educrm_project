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

async function run() {
  console.log("=== Running database schema alterations for phone length via REST RPC ===");
  
  const sql = `
    ALTER TABLE public.users ALTER COLUMN phone TYPE VARCHAR(30);
    ALTER TABLE public.students ALTER COLUMN phone TYPE VARCHAR(30);
    ALTER TABLE public.telecallers ALTER COLUMN phone TYPE VARCHAR(30);
  `;
  
  const res = await fetch(`${supabaseUrl}/rest/v1/rpc/exec_sql`, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      "apikey": serviceRoleKey,
      "Authorization": `Bearer ${serviceRoleKey}`
    },
    body: JSON.stringify({ query: sql })
  });
  
  if (!res.ok) {
    const err = await res.text();
    console.error("RPC exec_sql failed:", err);
    process.exit(1);
  } else {
    const result = await res.json();
    console.log("Alterations successfully applied via REST RPC!", result);
  }
}

run();
