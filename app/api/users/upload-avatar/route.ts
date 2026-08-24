import { NextResponse, type NextRequest } from "next/server";
import { createSupabaseServerClient } from "@/lib/supabase/server";
import { createSupabaseServiceRoleClient } from "@/lib/supabase/service-role";

const BUCKET = "trainer-profile-images";
const MAX_SIZE_BYTES = 5 * 1024 * 1024; // 5 MB
const ALLOWED_TYPES = ["image/jpeg", "image/jpg", "image/png", "image/webp"];
const ALLOWED_EXTENSIONS = ["jpg", "jpeg", "png", "webp"];

export async function POST(request: NextRequest) {
  try {
    // 1. Authenticate the requesting session
    const supabaseUser = await createSupabaseServerClient();
    const { data: { user: currentUser }, error: authError } = await supabaseUser.auth.getUser();

    if (authError || !currentUser) {
      return NextResponse.json(
        { success: false, code: "UNAUTHORIZED", message: "You must be logged in to upload files." },
        { status: 401 }
      );
    }

    // 2. Parse multipart form data
    const formData = await request.formData();
    const file = formData.get("file") as File | null;
    const userId = (formData.get("userId") as string | null)?.trim();

    if (!file || !(file instanceof File)) {
      return NextResponse.json(
        { success: false, code: "NO_FILE", message: "No file provided." },
        { status: 400 }
      );
    }

    // 3. Validate file type
    const mimeType = file.type.toLowerCase();
    if (!ALLOWED_TYPES.includes(mimeType)) {
      return NextResponse.json(
        { success: false, code: "INVALID_TYPE", message: "Please upload a JPG, PNG, or WebP image." },
        { status: 400 }
      );
    }

    // 4. Validate file size
    if (file.size > MAX_SIZE_BYTES) {
      return NextResponse.json(
        { success: false, code: "FILE_TOO_LARGE", message: "Profile picture must be smaller than 5 MB." },
        { status: 400 }
      );
    }

    // 5. Build a unique, safe storage path
    const rawExt = file.name.split(".").pop()?.toLowerCase() || "jpg";
    const safeExt = ALLOWED_EXTENSIONS.includes(rawExt) ? rawExt : "jpg";
    const uniqueId = userId || `tmp_${Date.now()}_${Math.random().toString(36).slice(2, 8)}`;
    // Sanitize uniqueId: only alphanumeric, dashes, and underscores
    const safeId = uniqueId.replace(/[^a-zA-Z0-9_-]/g, "_");
    const filePath = `user-avatars/${safeId}_${Date.now()}.${safeExt}`;

    // 6. Upload using service role client (bypasses RLS, keeps key server-side)
    const supabaseAdmin = createSupabaseServiceRoleClient();
    const fileBuffer = Buffer.from(await file.arrayBuffer());

    const { error: uploadError } = await supabaseAdmin.storage
      .from(BUCKET)
      .upload(filePath, fileBuffer, {
        contentType: mimeType,
        upsert: true,
      });

    if (uploadError) {
      console.error("[UPLOAD_FAILED] Storage upload error:", uploadError);
      return NextResponse.json(
        { success: false, code: "UPLOAD_FAILED", message: "Unable to upload profile picture. Please try again." },
        { status: 500 }
      );
    }

    // 7. Return the public URL
    const { data: urlData } = supabaseAdmin.storage
      .from(BUCKET)
      .getPublicUrl(filePath);

    return NextResponse.json({
      success: true,
      url: urlData.publicUrl,
      path: filePath,
    });

  } catch (err: any) {
    console.error("[POST /api/users/upload-avatar] Unexpected error:", err);
    return NextResponse.json(
      { success: false, code: "INTERNAL_SERVER_ERROR", message: "An unexpected error occurred." },
      { status: 500 }
    );
  }
}
