import { Megaphone, Star, AlertCircle, BookOpen } from "lucide-react";
import { AnnouncementType } from "./types";

export const TYPE_METADATA: Record<
  AnnouncementType,
  { label: string; icon: React.ComponentType<any>; colorClass: string }
> = {
  general: { 
    label: "General Notice", 
    icon: Megaphone, 
    colorClass: "text-[#5D2DF5] bg-[#5D2DF5]/10 border-[#5D2DF5]/20" 
  },
  academic: { 
    label: "Class Update", 
    icon: BookOpen, 
    colorClass: "text-[#0EA5E9] bg-[#E0F2FE] border-[#0EA5E9]/20" 
  },
  event: { 
    label: "Event", 
    icon: Star, 
    colorClass: "text-[#F59E0B] bg-[#F59E0B]/10 border-[#F59E0B]/20" 
  },
  emergency: { 
    label: "Emergency", 
    icon: AlertCircle, 
    colorClass: "text-[#EF4444] bg-[#FEF2F2] border-[#EF4444]/20" 
  }
};

export const STATUS_STYLES = {
  Draft: "text-[#64748B]",
  Published: "text-[#10B981]",
  Scheduled: "text-[#F59E0B]",
  Expired: "text-[#EF4444]"
};
