import { useEffect, useState } from "react";
import { supabase } from "@/lib/supabase";

export interface UserPresenceRecord {
  user_id: string;
  status: "online" | "offline";
  last_seen: string;
}

export function useRealtimePresenceMap() {
  const [presenceMap, setPresenceMap] = useState<Record<string, UserPresenceRecord>>({});

  useEffect(() => {
    let isMounted = true;

    async function fetchInitialPresence() {
      try {
        const { data, error } = await supabase.from("user_presence").select("*");
        if (error) {
          console.warn("Fetch presence map notice:", error.message);
          return;
        }
        if (data && isMounted) {
          const map: Record<string, UserPresenceRecord> = {};
          data.forEach((p) => {
            map[p.user_id] = p;
          });
          setPresenceMap(map);
        }
      } catch (e) {
        console.warn("Fetch presence map exception:", e);
      }
    }

    fetchInitialPresence();

    const channel = supabase
      .channel("global-user-presence-map")
      .on(
        "postgres_changes",
        { event: "*", schema: "public", table: "user_presence" },
        (payload) => {
          const newRecord = payload.new as UserPresenceRecord;
          if (newRecord && newRecord.user_id) {
            setPresenceMap((prev) => ({
              ...prev,
              [newRecord.user_id]: newRecord,
            }));
          }
        }
      )
      .subscribe();

    return () => {
      isMounted = false;
      supabase.removeChannel(channel);
    };
  }, []);

  const isUserOnline = (userId?: string | null): boolean => {
    if (!userId) return false;
    const p = presenceMap[userId];
    if (!p) return false;
    if (p.status !== "online") return false;
    if (!p.last_seen) return false;
    const lastSeenTime = new Date(p.last_seen).getTime();
    const now = Date.now();
    // Consider online if status is 'online' and last_seen is within 2 minutes (120,000 ms)
    return now - lastSeenTime <= 120000;
  };

  return { presenceMap, isUserOnline };
}
