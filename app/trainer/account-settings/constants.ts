export const AUTO_LOGOUT_MAP_DB_TO_UI: Record<number | string, string> = {
  15: "15 minutes",
  30: "30 minutes",
  60: "1 hour",
  never: "Never",
};

export const AUTO_LOGOUT_MAP_UI_TO_DB: Record<string, number | null> = {
  "15 minutes": 15,
  "30 minutes": 30,
  "1 hour": 60,
  "Never": null,
};

export const VISIBILITY_MAP_DB_TO_UI: Record<string, string> = {
  public: "Public",
  institution: "Visible to Institute",
  private: "Private",
};

export const VISIBILITY_MAP_UI_TO_DB: Record<string, string> = {
  "Public": "public",
  "Visible to Institute": "institution",
  "Private": "private",
};

export const CONTACT_MAP_DB_TO_UI: Record<string, string> = {
  everyone: "Students & Staff",
  institution_only: "Staff Only",
  nobody: "No One",
};

export const CONTACT_MAP_UI_TO_DB: Record<string, string> = {
  "Students & Staff": "everyone",
  "Staff Only": "institution_only",
  "No One": "nobody",
};
