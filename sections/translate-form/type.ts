export interface Word {
  word: string;
  type: "noun" | "verb" | "adjective" | "adverb" | "other";
  meaning: string;
  example?: string;
}

export interface TranslationResult {
  translation: string;
  words?: Word[]; // Optional based on analysis
}

export interface Language {
  code: string;
  name: string;
}

export type WordType = "noun" | "verb" | "adjective" | "adverb" | "other";
export type ApiStatus = "" | "success" | "error";
export type ActiveTab = "translate" | "image";

// --- Language Data ---

export const LANGUAGES: Language[] = [
  { code: "auto", name: "Phát hiện ngôn ngữ" },
  { code: "vi", name: "Tiếng Việt" },
  { code: "en", name: "Tiếng Anh" },
  { code: "fr", name: "Tiếng Pháp" },
  { code: "es", name: "Tiếng Tây Ban Nha" },
  { code: "ja", name: "Tiếng Nhật" },
  { code: "ko", name: "Tiếng Hàn" },
  { code: "zh", name: "Tiếng Trung" },
  { code: "de", name: "Tiếng Đức" },
  { code: "ru", name: "Tiếng Nga" },
];

// --- Helper for Shadcn Badge Variants ---
export const getWordTypeVariant = (
  type: WordType
): "default" | "secondary" | "destructive" | "outline" => {
  const variants: Record<
    WordType,
    "default" | "secondary" | "destructive" | "outline"
  > = {
    noun: "default", // 'primary'
    verb: "secondary",
    adjective: "default", // 'success' -> 'default'
    adverb: "outline", // 'warning' -> 'outline'
    other: "destructive", // 'danger'
  };
  return variants[type] || "outline";
};
