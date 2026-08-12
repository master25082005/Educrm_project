import { createClient } from "@supabase/supabase-js";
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

const svc = createClient(supabaseUrl, serviceRoleKey);

async function run() {
  console.log("=== STORAGE POLICIES ===");
  
  // Fetch policies on storage.objects
  const { data: policies, error } = await svc.from("pg_policies" as any).select("*").eq("schemaname", "storage").eq("tablename", "objects");

  if (error) {
    // Let's use direct postgres RPC if it was created, or fallback
    // Since exec_sql is not exposed to service_role, let's look for a helper
    console.error("Error direct query:", error.message);
  } else {
    console.log(JSON.stringify(policies, null, 2));
  }
}

run().catch(console.error);
