import { createClient } from "@supabase/supabase-js";
import { createMaterial } from "../app/trainer/materials/actions";
import * as fs from "fs";
import * as path from "path";

// Load .env.local manually
const envPath = path.resolve(__dirname, "../.env.local");
if (fs.existsSync(envPath)) {
  const envContent = fs.readFileSync(envPath, "utf-8");
  envContent.split("\n").forEach(line => {
    const match = line.match(/^\s*([\w.-]+)\s*=\s*(.*)?\s*$/);
    if (match) {
      const key = match[1];
      let value = match[2] || "";
      if (value.startsWith('"') && value.endsWith('"')) {
        value = value.substring(1, value.length - 1);
      } else if (value.startsWith("'") && value.endsWith("'")) {
        value = value.substring(1, value.length - 1);
      }
      process.env[key] = value.trim();
    }
  });
}

const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL || "https://mxnhqhswsehlbueyfdsx.supabase.co";
const serviceRoleKey = process.env.SUPABASE_SERVICE_ROLE_KEY || "";
const anonKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY || "";

const svc = createClient(supabaseUrl, serviceRoleKey);

async function run() {
  console.log("=== SIMULATING SERVER ACTION ===");

  // 1. Get Trainer One user
  const { data: trainers } = await svc.from("users")
    .select("id, name, email")
    .eq("email", "trainer1@gmail.com")
    .limit(1);
  const trainer = trainers?.[0];
  if (!trainer) {
    console.error("Trainer not found");
    return;
  }

  // 2. Generate a magic link and verify it to get session cookies
  const { data: linkData } = await svc.auth.admin.generateLink({
    type: "magiclink",
    email: trainer.email
  });
  const hashedToken = linkData?.properties?.hashed_token;
  if (!hashedToken) {
    console.error("Hashed token not generated");
    return;
  }

  const authC = createClient(supabaseUrl, anonKey);
  const { data: sessionData, error: sessionErr } = await authC.auth.verifyOtp({
    type: "magiclink",
    token_hash: hashedToken
  });

  if (sessionErr || !sessionData?.session) {
    console.error("Session error:", sessionErr?.message);
    return;
  }

  const session = sessionData.session;
  console.log("Authenticated user email:", session.user.email);
  console.log("AccessToken:", session.access_token.substring(0, 15) + "...");

  // Next.js 16/15 Server Actions use next/headers cookies.
  // Next.js mock environment: let's mock cookies() using next/headers or by monkeypatching next/headers!
  // Wait, Next.js 'next/headers' cookies() returns a ReadonlyRequestCookies object.
  // We can monkeypatch next/headers cookies() function before calling createMaterial!
  const nextHeaders = require("next/headers");
  
  // Create cookie store mockup
  const mockCookiesStore = {
    getAll: () => {
      // Supabase cookies look like sb-mxnhqhswsehlbueyfdsx-auth-token
      const ref = "mxnhqhswsehlbueyfdsx";
      const tokenValue = JSON.stringify({
        access_token: session.access_token,
        refresh_token: session.refresh_token,
        user: session.user,
        expires_at: session.expires_at,
        expires_in: session.expires_in,
        token_type: session.token_type
      });
      const base64Value = Buffer.from(tokenValue).toString("base64");
      return [
        {
          name: `sb-${ref}-auth-token`,
          value: `base64-${base64Value}`
        }
      ];
    },
    set: (name: string, value: string, options: any) => {
      console.log(`[Mock Cookies] SET Cookie ${name} = ${value.substring(0, 20)}...`);
    }
  };

  // Monkeypatch nextHeaders.cookies
  nextHeaders.cookies = () => Promise.resolve(mockCookiesStore);

  // 3. Create FormData for the Server Action
  // We will need a mock class/batch. Let's find one first.
  const { data: batches } = await svc.from("batches").select("title").limit(1);
  const batchTitle = batches?.[0]?.title || "Test Batch";

  // Create a dummy File object
  const fileContent = "This is a dummy test file content.";
  const file = new File([fileContent], "test-upload.pdf", { type: "application/pdf" });

  const formData = new FormData();
  formData.append("title", "Simulation File Material");
  formData.append("description", "Testing RLS file upload from Server Action");
  formData.append("classId", batchTitle);
  formData.append("sourceType", "file");
  formData.append("file", file);
  formData.append("isDownloadable", "true");
  formData.append("materialType", "document");

  console.log("\n--- Invoking createMaterial Server Action with FILE ---");
  const result = await createMaterial(formData);
  console.log("\nServer Action result:", result);

  if (result.success && result.materialId) {
    const id = parseInt(result.materialId, 10);
    // Cleanup database
    await svc.from("study_materials").delete().eq("id", id);
    console.log("Cleanup database record done.");
    
    // We should also delete the file from storage to avoid orphaned files, 
    // but the MaterialService might have already deleted it or we want to make sure.
    // Let's check where the file is uploaded.
    // The folder name is batchTitle
    const safeName = file.name.replace(/[^a-zA-Z0-9.\-_]/g, "_");
    // Actually, safeName will have timestamp suffix, so let's list files in storage and remove matching ones
    const { data: storageFiles } = await svc.storage.from("materials").list(batchTitle);
    if (storageFiles) {
      const filesToDelete = storageFiles
        .filter(f => f.name.startsWith("test-upload"))
        .map(f => `${batchTitle}/${f.name}`);
      if (filesToDelete.length > 0) {
        await svc.storage.from("materials").remove(filesToDelete);
        console.log("Cleanup storage files done:", filesToDelete);
      }
    }
  }
}

run().catch(console.error);
