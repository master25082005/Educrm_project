import * as fs from "fs";
import * as path from "path";

// Load env
const envPath = path.resolve(__dirname, "../.env.local");
if (fs.existsSync(envPath)) {
  const envContent = fs.readFileSync(envPath, "utf-8");
  envContent.split("\n").forEach(line => {
    const match = line.match(/^\s*([\w.-]+)\s*=\s*(.*)?\s*$/);
    if (match) {
      process.env[match[1]] = (match[2] || "").trim().replace(/^['"]|['"]$/g, "");
    }
  });
}

const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL || "https://mxnhqhswsehlbueyfdsx.supabase.co";
const serviceRoleKey = process.env.SUPABASE_SERVICE_ROLE_KEY || "";

async function run() {
  console.log("=== FETCHING OPENAPI SPEC ===");
  
  const res = await fetch(`${supabaseUrl}/rest/v1/`, {
    headers: {
      "apikey": serviceRoleKey,
      "Authorization": `Bearer ${serviceRoleKey}`
    }
  });

  if (!res.ok) {
    console.error("Failed to fetch OpenAPI spec:", res.status, await res.text());
    return;
  }

  const spec = await res.json();
  console.log("Exposed RPC functions / tables:");
  const paths = Object.keys(spec.paths || {});
  paths.forEach(p => {
    if (p.startsWith("/rpc/")) {
      console.log("  RPC:", p);
    } else {
      console.log("  Table/View:", p);
    }
  });
}

run().catch(console.error);
