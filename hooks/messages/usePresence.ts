import { useEffect, useState } from "react";
import { supabase } from "@/lib/supabaseClient";
import { updatePresence } from "@/services/messagesService";

export function usePresence(currentUserId: string | undefined) {
  const [presences, setPresences] = useState<Record<string, { status: "online" | "offline"; last_seen?: string }>>({});

  useEffect(() => {
    if (!currentUserId) return;

    // Mark current user as online on mount
    updatePresence(currentUserId, "online");

    // Periodically update last seen (heartbeat) every 30 seconds
    const interval = setInterval(() => {
      updatePresence(currentUserId, "online");
    }, 30000);

    // Fetch existing presence table entries
    supabase
      .from("user_presence")
      .select("*")
      .then(({ data }) => {
        if (data) {
          const map: Record<string, { status: "online" | "offline"; last_seen?: string }> = {};
          data.forEach((p) => {
            map[p.user_id] = { status: p.status, last_seen: p.last_seen };
          });
          setPresences(map);
        }
      });

    // Subscribe to presence table updates
    const channel = supabase
      .channel("public-presence-changes")
      .on(
        "postgres_changes",
        { event: "*", schema: "public", table: "user_presence" },
        (payload) => {
          const newPresence = payload.new as any;
          if (newPresence && newPresence.user_id) {
            setPresences((prev) => ({
              ...prev,
              [newPresence.user_id]: {
                status: newPresence.status,
                last_seen: newPresence.last_seen,
              },
            }));
          }
        }
      )
      .subscribe();

    return () => {
      clearInterval(interval);
      // Mark current user as offline on unmount
      updatePresence(currentUserId, "offline");
      supabase.removeChannel(channel);
    };
  }, [currentUserId]);

  return presences;
}
