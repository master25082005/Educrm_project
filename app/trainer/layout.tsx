import React from "react";
import "./trainer.css";
import RoleLayout from "@/components/layout/RoleLayout";
import { createSupabaseServerClient } from "@/lib/supabase/server";
import { getTrainerOrThrow } from "@/lib/auth/trainerAuth";

export default async function Layout({ children }: { children: React.ReactNode }) {
  let userProfile = undefined;

  try {
    const supabase = await createSupabaseServerClient();
    const trainer = await getTrainerOrThrow(supabase);
    
    let avatarUrl = undefined;
    if (trainer.avatar) {
      avatarUrl = supabase.storage.from("trainer-profile-images").getPublicUrl(trainer.avatar).data.publicUrl;
    }

    userProfile = {
      name: trainer.name || "Trainer",
      role: trainer.role || "Trainer",
      avatarUrl
    };
  } catch (e) {
    console.error("[Trainer Layout] Error resolving trainer profile for header:", e);
  }

  return (
    <div className="role-trainer-container min-h-screen w-full flex flex-col">
      <RoleLayout userProfile={userProfile}>{children}</RoleLayout>
    </div>
  );
}
