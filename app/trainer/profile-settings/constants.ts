export const DEFAULT_AVATAR = "https://images.unsplash.com/photo-1472099645785-5658abf4ff4e?q=80&w=256&auto=format&fit=crop";

export const GENDER_MAP_DB_TO_UI: Record<string, string> = {
  male: "Male",
  female: "Female",
  other: "Other",
  prefer_not_to_say: "Other",
};

export const GENDER_MAP_UI_TO_DB: Record<string, string> = {
  Male: "male",
  Female: "female",
  Other: "other",
};

export const LANGUAGE_MAP_DB_TO_UI: Record<string, string> = {
  en: "English",
  hi: "Hindi",
  es: "Spanish",
};

export const LANGUAGE_MAP_UI_TO_DB: Record<string, string> = {
  English: "en",
  Hindi: "hi",
  Spanish: "es",
};

export const THEME_MAP_DB_TO_UI: Record<string, string> = {
  light: "Light",
  dark: "Dark",
  system: "System",
};

export const THEME_MAP_UI_TO_DB: Record<string, string> = {
  Light: "light",
  Dark: "dark",
  System: "system",
};
