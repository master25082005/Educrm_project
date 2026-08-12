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
  console.log("=== STUDY_MATERIALS CONSTRAINTS ===");
  
  // Try using the client's RPC if exec_sql is available
  // Or check pg_policies
  const { data: constraints, error } = await svc.rpc("exec_sql" as any, {
    query: `
      SELECT conname, pg_get_constraintdef(c.oid) as def
      FROM pg_constraint c
      JOIN pg_class t ON c.conrelid = t.oid
      WHERE t.relname = 'study_materials';
    `
  });

  if (error) {
    console.error("Error fetching constraints:", error.message);
  } else {
    console.log(JSON.stringify(constraints, null, 2));
  }
}

run().catch(console.error);
