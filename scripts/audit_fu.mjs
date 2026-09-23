import { createClient } from "@supabase/supabase-js";
import fs from "fs";

const envContent = fs.readFileSync(".env.local", "utf8");
const env = {};
envContent.split("\n").forEach(line => {
  const [k, ...v] = line.trim().split("=");
  if (k && v.length) env[k.trim()] = v.join("=").trim();
});

const admin = createClient(env.NEXT_PUBLIC_SUPABASE_URL, env.SUPABASE_SERVICE_ROLE_KEY);
const anon = createClient(env.NEXT_PUBLIC_SUPABASE_URL, env.NEXT_PUBLIC_SUPABASE_ANON_KEY);

async function run() {
  console.log("=== FOLLOW UPS AUDIT ===");

  // 1. Check all records in follow_ups
  const { data: fus, error: fuErr } = await admin
    .from("follow_ups")
    .select("*");
  
  console.log("follow_ups raw count (admin):", fus?.length, "error:", fuErr);
  if (fus?.length) {
    console.log("Sample follow_ups rows:", JSON.stringify(fus.slice(0, 5), null, 2));
  }

  // 2. Check all records in leads
  const { data: leads, error: leadErr } = await admin
    .from("leads")
    .select("id, name, email, phone, status, assigned_telecaller_id");
  console.log("leads raw count (admin):", leads?.length, "error:", leadErr);
  if (leads?.length) {
    console.log("Sample leads rows:", JSON.stringify(leads.slice(0, 3), null, 2));
  }

  // 3. Test the join query with admin client
  const { data: joinedAdmin, error: joinAdminErr } = await admin
    .from("follow_ups")
    .select(`
      id, lead_id, assigned_to, status, type, scheduled_at, remarks, created_at,
      leads ( id, name, phone, email, course, source, status, assigned_telecaller_id )
    `);
  console.log("Admin joined query count:", joinedAdmin?.length, "error:", joinAdminErr);
  if (joinedAdmin?.length) {
    console.log("Sample joinedAdmin rows:", JSON.stringify(joinedAdmin.slice(0, 3), null, 2));
  }

  // 4. Test with anon client (without auth)
  const { data: anonFus, error: anonFuErr } = await anon
    .from("follow_ups")
    .select("*");
  console.log("Anon follow_ups count:", anonFus?.length, "error:", anonFuErr);

  // 5. Check Admission Manager users in auth.users and public.users
  const { data: amUsers } = await admin
    .from("users")
    .select("*")
    .ilike("role", "%admission%");
  console.log("AM in public.users:", amUsers);

  // 6. Test querying as an authenticated Admission Manager user
  const { data: authData } = await admin.auth.admin.listUsers();
  const amAuth = authData?.users?.find(u => u.email?.toLowerCase().includes("admission") || amUsers?.some(au => au.id === u.id || au.email?.toLowerCase() === u.email?.toLowerCase()));
  console.log("AM auth user:", amAuth?.id, amAuth?.email);

  if (amAuth && amUsers?.[0]) {
    // Sign in as this AM user or test query with user token
    const { data: signInData, error: signInErr } = await anon.auth.signInWithPassword({
      email: amAuth.email,
      password: "password123", // or test if we can generate link
    });
    console.log("Sign in test:", signInData?.user?.id, "error:", signInErr?.message);
    if (!signInData?.session) {
      // Let's create an authenticated client using admin.auth.admin generateLink or similar, or check RLS policies
    }
  }

  // 7. Check if there are RLS policies on follow_ups table
  // Query pg_policies via RPC if available or check errors
}

run().catch(console.error);
