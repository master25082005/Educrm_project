import { createClient } from "@supabase/supabase-js";

const supabaseUrl = "https://mxnhqhswsehlbueyfdsx.supabase.co";
const serviceRoleKey = "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6Im14bmhxaHN3c2VobGJ1ZXlmZHN4Iiwicm9sZSI6InNlcnZpY2Vfcm9sZSIsImlhdCI6MTc4MzI2NjQ1MiwiZXhwIjoyMDk4ODQyNDUyfQ.s8_Bm7F3rNmTP1Jav9eDAuOCIdv38BoNP-KQs7VhdyY";
const supabase = createClient(supabaseUrl, serviceRoleKey);

async function checkRLSPolicies() {
  console.log("=== Verifying study_materials RLS policies ===");

  // 1. Check policies exist
  const { data: policies, error: policiesError } = await supabase
    .rpc("exec_sql" as any, {
      query: `
        SELECT policyname, cmd, qual, with_check
        FROM pg_policies
        WHERE tablename = 'study_materials'
        ORDER BY policyname;
      `
    });
  
  if (policiesError) {
    // Fallback: query the information schema
    const { data: rawPolicies, error: rawErr } = await supabase
      .from("pg_policies" as any)
      .select("*")
      .eq("tablename", "study_materials");
    console.log("Direct pg_policies query error:", rawErr);
  } else {
    console.log("Policies found:", policies);
  }

  // 2. Check RLS is enabled on study_materials
  const { data: rls, error: rlsError } = await supabase
    .from("pg_tables" as any)
    .select("tablename, rowsecurity")
    .eq("tablename", "study_materials");
  
  if (rlsError) {
    console.log("RLS check error:", rlsError);
  } else {
    console.log("RLS status:", rls);
  }

  // 3. Fetch a trainer to test with
  const { data: trainers, error: trainerErr } = await supabase
    .from("users")
    .select("id, name, role")
    .eq("role", "Trainer")
    .limit(1);

  if (trainerErr || !trainers || trainers.length === 0) {
    console.log("No trainers found in users table:", trainerErr);
    return;
  }

  const trainer = trainers[0];
  console.log(`\nTest trainer: id=${trainer.id}, name=${trainer.name}`);

  // 4. Fetch a batch for the trainer
  const { data: batches, error: batchErr } = await supabase
    .from("batches")
    .select("*")
    .limit(1);
  
  if (batchErr || !batches || batches.length === 0) {
    console.log("No batches found:", batchErr);
    return;
  }
  const batch = batches[0];
  console.log(`Test batch: title=${batch.title}`);

  // 5. Try to insert via service role (bypasses RLS) - should succeed
  console.log("\n=== Test 1: Insert via service role (bypasses RLS) ===");
  const { data: svcInsert, error: svcInsertErr } = await supabase
    .from("study_materials")
    .insert({
      title: "RLS Test Material",
      subject: "RLS verification",
      course: "Test Course",
      batch: batch.title,
      type: "DOC",
      uploaded_by: trainer.name,
      upload_date: new Date().toISOString().split("T")[0],
      bucket: null,
      path: null,
      file_name: null,
      mime_type: null,
      size: 0,
      external_url: "https://test.example.com",
      is_downloadable: true
    })
    .select()
    .single();

  if (svcInsertErr) {
    console.error("Service role insert FAILED:", svcInsertErr.message);
  } else {
    console.log("Service role insert SUCCESS, id:", svcInsert?.id);
    // Cleanup
    const { error: delErr } = await supabase
      .from("study_materials")
      .delete()
      .eq("id", svcInsert!.id);
    if (delErr) console.error("Cleanup delete failed:", delErr.message);
    else console.log("Cleanup: Test record deleted.");
  }
}

checkRLSPolicies().catch(console.error);
