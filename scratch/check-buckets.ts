import { createClient } from "@supabase/supabase-js";

const supabaseUrl = "https://mxnhqhswsehlbueyfdsx.supabase.co";
const serviceRoleKey = "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6Im14bmhxaHN3c2VobGJ1ZXlmZHN4Iiwicm9sZSI6InNlcnZpY2Vfcm9sZSIsImlhdCI6MTc4MzI2NjQ1MiwiZXhwIjoyMDk4ODQyNDUyfQ.s8_Bm7F3rNmTP1Jav9eDAuOCIdv38BoNP-KQs7VhdyY";

const supabase = createClient(supabaseUrl, serviceRoleKey);

async function run() {
  console.log("Listing buckets...");
  const { data: buckets, error } = await supabase.storage.listBuckets();

  if (error) {
    console.error("Error listing buckets:", error);
    return;
  }

  console.log("Buckets found:", buckets?.map(b => ({ id: b.id, name: b.name, public: b.public })));
}

run().catch(console.error);
