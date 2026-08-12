import { createClient } from "@supabase/supabase-js";

const supabaseUrl = "https://mxnhqhswsehlbueyfdsx.supabase.co";
const serviceRoleKey = "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6Im14bmhxaHN3c2VobGJ1ZXlmZHN4Iiwicm9sZSI6InNlcnZpY2Vfcm9sZSIsImlhdCI6MTc4MzI2NjQ1MiwiZXhwIjoyMDk4ODQyNDUyfQ.s8_Bm7F3rNmTP1Jav9eDAuOCIdv38BoNP-KQs7VhdyY";

const supabase = createClient(supabaseUrl, serviceRoleKey, {
  db: { schema: "public" }
});

const sql = `
-- Enable RLS
ALTER TABLE "public"."study_materials" ENABLE ROW LEVEL SECURITY;

-- Drop existing policies
DROP POLICY IF EXISTS study_materials_select_own ON public.study_materials;
DROP POLICY IF EXISTS study_materials_insert_own ON public.study_materials;
DROP POLICY IF EXISTS study_materials_update_own ON public.study_materials;
DROP POLICY IF EXISTS study_materials_delete_own ON public.study_materials;

-- SELECT policy
CREATE POLICY study_materials_select_own
ON public.study_materials
FOR SELECT
TO authenticated
USING (
    uploaded_by = (
        SELECT name
        FROM public.users
        WHERE id = auth.uid()::text
        LIMIT 1
    )
);

-- INSERT policy
CREATE POLICY study_materials_insert_own
ON public.study_materials
FOR INSERT
TO authenticated
WITH CHECK (
    uploaded_by = (
        SELECT name
        FROM public.users
        WHERE id = auth.uid()::text
        LIMIT 1
    )
);

-- UPDATE policy
CREATE POLICY study_materials_update_own
ON public.study_materials
FOR UPDATE
TO authenticated
USING (
    uploaded_by = (
        SELECT name
        FROM public.users
        WHERE id = auth.uid()::text
        LIMIT 1
    )
)
WITH CHECK (
    uploaded_by = (
        SELECT name
        FROM public.users
        WHERE id = auth.uid()::text
        LIMIT 1
    )
);

-- DELETE policy
CREATE POLICY study_materials_delete_own
ON public.study_materials
FOR DELETE
TO authenticated
USING (
    uploaded_by = (
        SELECT name
        FROM public.users
        WHERE id = auth.uid()::text
        LIMIT 1
    )
);
`;

async function run() {
  // Use the REST API directly to execute SQL via RPC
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
    // Try psql via pg
    console.log("Attempting direct pg connection...");
    
    // Use node-postgres via supabase's postgres connection
    const { Pool } = require("pg");
    // Supabase projects expose a direct PG connection
    const pool = new Pool({
      connectionString: `postgresql://postgres.mxnhqhswsehlbueyfdsx:${process.env.SUPABASE_DB_PASSWORD || ""}@aws-0-ap-south-1.pooler.supabase.com:6543/postgres`
    });
    
    try {
      await pool.query(sql);
      console.log("SQL applied successfully via pg!");
    } catch (pgErr) {
      console.error("PG error:", pgErr);
    } finally {
      await pool.end();
    }
  } else {
    const result = await res.text();
    console.log("SQL applied via RPC:", result);
  }
}

run().catch(console.error);
