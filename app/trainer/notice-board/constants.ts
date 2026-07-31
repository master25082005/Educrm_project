import { 
  Megaphone, 
  Calendar, 
  Star, 
  BookOpen, 
  AlertCircle, 
  ClipboardList, 
  Award,
  LucideIcon
} from "lucide-react";
import { NoticeDisplayStatus } from "./types";

export interface CategoryStyle {
  icon: LucideIcon;
  iconBg: string;
  iconColor: string;
  badgeClass: string;
}

export const CATEGORY_STYLES: Record<string, CategoryStyle> = {
  "General Notice": {
    icon: Megaphone,
    iconBg: "bg-[#F3E8FF]",
    iconColor: "text-[#9333EA]",
    badgeClass: "text-[#9333EA] bg-[#F3E8FF] border-[#9333EA]/20"
  },
  "Class Update": {
    icon: Calendar,
    iconBg: "bg-[#ECFDF5]",
    iconColor: "text-[#10B981]",
    badgeClass: "text-[#10B981] bg-[#ECFDF5] border-[#10B981]/20"
  },
  "Event": {
    icon: Star,
    iconBg: "bg-[#FFF4E5]",
    iconColor: "text-[#F59E0B]",
    badgeClass: "text-[#F59E0B] bg-[#FFF4E5] border-[#F59E0B]/20"
  },
  "Study Material": {
    icon: BookOpen,
    iconBg: "bg-[#E0F2FE]",
    iconColor: "text-[#0EA5E9]",
    badgeClass: "text-[#0EA5E9] bg-[#E0F2FE] border-[#0EA5E9]/20"
  },
  "Exam": {
    icon: AlertCircle,
    iconBg: "bg-[#FEF2F2]",
    iconColor: "text-[#EF4444]",
    badgeClass: "text-[#EF4444] bg-[#FEF2F2] border-[#EF4444]/20"
  },
  "Assignment": {
    icon: ClipboardList,
    iconBg: "bg-[#ECFDF5]",
    iconColor: "text-[#10B981]",
    badgeClass: "text-[#10B981] bg-[#ECFDF5] border-[#10B981]/20"
  },
  "Achievement": {
    icon: Award,
    iconBg: "bg-[#F3E8FF]",
    iconColor: "text-[#9333EA]",
    badgeClass: "text-[#9333EA] bg-[#F3E8FF] border-[#9333EA]/20"
  }
};

export const DEFAULT_CATEGORY_STYLE: CategoryStyle = CATEGORY_STYLES["General Notice"];

export const STATUS_TEXT_COLORS: Record<NoticeDisplayStatus, string> = {
  "Draft": "text-[#64748B]",
  "Published": "text-[#10B981]",
  "Scheduled": "text-[#F59E0B]",
  "Archived": "text-[#EF4444]"
};
