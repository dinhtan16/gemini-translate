"use client";
import {
  AlertCircle,
  BookOpen,
  CheckCircle,
  Languages,
  Loader2,
} from "lucide-react";
import React, { useState } from "react";

// --- Shadcn/ui Imports ---
// Giả định bạn đã cài đặt và cấu hình shadcn/ui
// và các đường dẫn này là chính xác
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Label } from "@/components/ui/label";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Switch } from "@/components/ui/switch";
import { Textarea } from "@/components/ui/textarea";
import {
  getWordTypeVariant,
  LANGUAGES,
  TranslationResult,
  Word,
  WordType,
} from "./type";

const LanguageTranslatorTab: React.FC<{ apiKey: string }> = ({ apiKey }) => {
  const [inputText, setInputText] = useState<string>("");
  const [translation, setTranslation] = useState<TranslationResult | null>(
    null
  );
  const [isLoading, setIsLoading] = useState<boolean>(false);
  const [error, setError] = useState<string>("");
  const [sourceLang, setSourceLang] = useState<string>("auto");
  const [targetLang, setTargetLang] = useState<string>("vi");
  const [analyzeWords, setAnalyzeWords] = useState<boolean>(true);

  const translateText = async (): Promise<void> => {
    if (!apiKey) {
      setError("Vui lòng nhập và lưu API Key trước!");
      return;
    }
    if (!inputText.trim()) {
      setError("Vui lòng nhập văn bản cần dịch!");
      return;
    }

    setIsLoading(true);
    setError("");
    setTranslation(null);

    const sourceLangName =
      LANGUAGES.find((l) => l.code === sourceLang)?.name || sourceLang;
    const targetLangName =
      LANGUAGES.find((l) => l.code === targetLang)?.name || targetLang;

    let jsonSchema = "";
    if (analyzeWords) {
      jsonSchema = `{
  "translation": "Bản dịch ở đây",
  "words": [
    {
      "word": "từ gốc trong văn bản",
      "type": "loại từ (noun, verb, adjective, adverb, other)",
      "meaning": "nghĩa tiếng Việt của từ",
      "example": "câu ví dụ (nếu có)"
    }
  ]
}`;
    } else {
      jsonSchema = `{
  "translation": "Bản dịch ở đây"
}`;
    }

    const prompt = `Bạn là một chuyên gia dịch thuật và ngôn ngữ học. Hãy thực hiện các bước sau:
1. Dịch văn bản sau từ "${sourceLangName}" sang "${targetLangName}". Nếu là 'Phát hiện ngôn ngữ', hãy tự động xác định ngôn ngữ nguồn.
2. ${
      analyzeWords
        ? "Phân tích các từ quan trọng trong văn bản gốc, bao gồm từ, loại từ (noun, verb, adjective, adverb, other), nghĩa tiếng Việt và câu ví dụ."
        : ""
    }
3. Trả về kết quả theo định dạng JSON sau:
${jsonSchema}

Văn bản cần dịch: "${inputText}"

Chỉ trả về JSON, không thêm bất kỳ text nào khác.`;

    try {
      const response = await fetch(
        `https://generativelanguage.googleapis.com/v1beta/models/gemini-2.5-flash-preview-09-2025:generateContent?key=${apiKey}`,
        {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
          },
          body: JSON.stringify({
            contents: [{ parts: [{ text: prompt }] }],
            generationConfig: {
              responseMimeType: "application/json",
            },
          }),
        }
      );

      if (!response.ok) {
        const errorData = await response.json();
        throw new Error(
          `API request failed: ${response.statusText} - ${
            errorData.error?.message || "Unknown API error"
          }`
        );
      }

      const data = await response.json();
      const textResponse = data.candidates[0].content.parts[0].text;

      const parsedResult: TranslationResult = JSON.parse(textResponse);
      setTranslation(parsedResult);
    } catch (err) {
      const errorMessage = err instanceof Error ? err.message : "Unknown error";
      setError(
        errorMessage + ". Vui lòng kiểm tra API Key, prompt và thử lại."
      );
    } finally {
      setIsLoading(false);
    }
  };

  const getVietnameseType = (type: WordType): string => {
    const types: Record<WordType, string> = {
      noun: "Danh từ",
      verb: "Động từ",
      adjective: "Tính từ",
      adverb: "Trạng từ",
      other: "Khác",
    };
    return types[type] || type;
  };

  return (
    <div className="space-y-6">
      <Card>
        <CardContent className="pt-6 space-y-4">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div className="space-y-2">
              <Label htmlFor="source-lang">Từ ngôn ngữ</Label>
              <Select value={sourceLang} onValueChange={setSourceLang}>
                <SelectTrigger id="source-lang" className="w-full">
                  <SelectValue placeholder="Chọn ngôn ngữ" />
                </SelectTrigger>
                <SelectContent>
                  {LANGUAGES.map((option) => (
                    <SelectItem key={option.code} value={option.code}>
                      {option.name}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
            <div className="space-y-2">
              <Label htmlFor="target-lang">Sang ngôn ngữ</Label>
              <Select value={targetLang} onValueChange={setTargetLang}>
                <SelectTrigger id="target-lang" className="w-full">
                  <SelectValue placeholder="Chọn ngôn ngữ" />
                </SelectTrigger>
                <SelectContent>
                  {LANGUAGES.filter((l) => l.code !== "auto").map((option) => (
                    <SelectItem key={option.code} value={option.code}>
                      {option.name}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
          </div>
          <div className="space-y-2">
            <Label htmlFor="text-translate">Nhập văn bản cần dịch</Label>
            <Textarea
              id="text-translate"
              value={inputText}
              onChange={(e) => setInputText(e.target.value)}
              placeholder="Nhập văn bản..."
              rows={6}
            />
          </div>
          <div className="flex items-center space-x-2">
            <Switch
              id="analyze-words"
              checked={analyzeWords}
              onCheckedChange={setAnalyzeWords}
            />
            <Label htmlFor="analyze-words">Phân tích từ loại</Label>
          </div>
          <Button
            onClick={translateText}
            disabled={!apiKey || !inputText.trim() || isLoading}
            className="w-full"
          >
            {isLoading ? (
              <Loader2 className="mr-2 h-4 w-4 animate-spin" />
            ) : (
              <Languages className="mr-2 h-4 w-4" />
            )}
            Dịch
          </Button>
          {error && (
            <Alert variant="destructive">
              <AlertCircle className="h-4 w-4" />
              <AlertTitle>Lỗi</AlertTitle>
              <AlertDescription>{error}</AlertDescription>
            </Alert>
          )}
        </CardContent>
      </Card>

      {translation && (
        <div className="space-y-6">
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <CheckCircle className="w-5 h-5 text-green-600" />
                Kết quả dịch
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="p-4 bg-muted rounded-xl border-l-4 border-primary">
                <p className="text-lg leading-relaxed">
                  {translation.translation}
                </p>
              </div>
            </CardContent>
          </Card>

          {analyzeWords && translation.words && (
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <BookOpen className="w-5 h-5 text-primary" />
                  Phân tích từ loại
                </CardTitle>
              </CardHeader>
              <CardContent>
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                  {translation.words.map((word: Word, index: number) => (
                    <Card
                      key={index}
                      className="shadow-sm hover:shadow-md transition-shadow"
                    >
                      <CardContent className="p-4">
                        <div className="flex items-start justify-between mb-3">
                          <h3 className="text-lg font-bold">{word.word}</h3>
                          <Badge variant={getWordTypeVariant(word.type)}>
                            {getVietnameseType(word.type)}
                          </Badge>
                        </div>
                        <p className="text-sm mb-2">
                          <strong>Nghĩa:</strong> {word.meaning}
                        </p>
                        {word.example && (
                          <p className="text-sm text-muted-foreground italic">
                            "{word.example}"
                          </p>
                        )}
                      </CardContent>
                    </Card>
                  ))}
                </div>
              </CardContent>
            </Card>
          )}
        </div>
      )}
    </div>
  );
};

export default LanguageTranslatorTab;
