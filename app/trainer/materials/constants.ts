export const ACCEPTED_EXTENSIONS = [
  ".pdf",
  ".doc",
  ".docx",
  ".ppt",
  ".pptx",
  ".xls",
  ".xlsx",
  ".zip",
  ".mp4"
];

export const MATERIAL_TYPES = [
  "Notes",
  "Presentation",
  "Document",
  "Worksheet",
  "Video",
  "Zip File"
];

export const FILTER_OPTIONS = [
  { value: "all", label: "All Materials", types: [] as string[] },
  { value: "notes", label: "Notes", types: ["Notes"] },
  { value: "presentation", label: "PPT / Presentation", types: ["Presentation"] },
  { value: "documents", label: "Documents", types: ["Document"] },
  { value: "videos", label: "Videos", types: ["Video"] },
  { value: "worksheets", label: "Worksheets", types: ["Worksheet"] },
  { value: "zip-files", label: "Zip Files", types: ["Zip File"] }
] as const;
