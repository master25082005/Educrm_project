import { createClient } from "@supabase/supabase-js";

const supabaseUrl = "https://mxnhqhswsehlbueyfdsx.supabase.co";
const serviceRoleKey = "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6Im14bmhxaHN3c2VobGJ1ZXlmZHN4Iiwicm9sZSI6InNlcnZpY2Vfcm9sZSIsImlhdCI6MTc4MzI2NjQ1MiwiZXhwIjoyMDk4ODQyNDUyfQ.s8_Bm7F3rNmTP1Jav9eDAuOCIdv38BoNP-KQs7VhdyY";
const supabase = createClient(supabaseUrl, serviceRoleKey);

async function runMigration() {
  console.log("=== Running public.batches schema alterations ===");

  const { data, error } = await supabase.rpc("exec_sql" as any, {
    query: `
      ALTER TABLE public.batches ADD COLUMN IF NOT EXISTS course VARCHAR(200);
      ALTER TABLE public.batches ADD COLUMN IF NOT EXISTS max_seats INTEGER;
      ALTER TABLE public.batches ADD COLUMN IF NOT EXISTS start_date VARCHAR(50);
      ALTER TABLE public.batches ADD COLUMN IF NOT EXISTS end_date VARCHAR(50);
    `
  });

  if (error) {
    console.error("Migration error:", error);
  } else {
    console.log("Migration result:", data);
    console.log("Successfully altered table public.batches!");
  }
}

runMigration().catch(console.error);
