"use client";
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert";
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
import { Textarea } from "@/components/ui/textarea";
import {
  AlertCircle,
  CheckCircle,
  FileText,
  Languages,
  Loader2,
  UploadCloud,
} from "lucide-react";
import { useCallback, useEffect, useState } from "react";
import { LANGUAGES } from "./type";

const ImageTranslatorTab: React.FC<{ apiKey: string; isActive: boolean }> = ({
  apiKey,
  isActive,
}) => {
  const [imageFile, setImageFile] = useState<File | null>(null);
  const [imagePreview, setImagePreview] = useState<string | null>(null);
  const [extractedText, setExtractedText] = useState<string>("");
  const [imageTranslation, setImageTranslation] = useState<string>("");
  const [targetLang, setTargetLang] = useState<string>("vi");
  const [isProcessing, setIsProcessing] = useState<boolean>(false);
  const [isTranslating, setIsTranslating] = useState<boolean>(false);
  const [error, setError] = useState<string>("");

  const processImageFile = useCallback((file: File) => {
    // Chỉ chấp nhận các loại ảnh hợp lệ
    if (file && file.type.startsWith("image/")) {
      setImageFile(file);
      setImagePreview(URL.createObjectURL(file));
      setExtractedText("");
      setImageTranslation("");
      setError("");
    } else {
      setError(
        "Loại tệp không hợp lệ. Vui lòng chọn một tệp ảnh (PNG, JPG, WEBP)."
      );
    }
  }, []);

  const handlePaste = useCallback(
    (event: ClipboardEvent) => {
      const items = event.clipboardData?.items;
      if (!items) return;

      let imageFile: File | null = null;
      for (let i = 0; i < items.length; i++) {
        if (items[i].type.indexOf("image") !== -1) {
          imageFile = items[i].getAsFile();
          break;
        }
      }

      if (imageFile) {
        event.preventDefault();
        processImageFile(imageFile);
      }
    },
    [processImageFile]
  );

  useEffect(() => {
    if (isActive) {
      // Chỉ thêm listener nếu tab này đang hoạt động
      window.addEventListener("paste", handlePaste);
      return () => {
        window.removeEventListener("paste", handlePaste);
      };
    }
  }, [isActive, handlePaste]);

  const fileToBase64 = (file: File): Promise<string> => {
    return new Promise((resolve, reject) => {
      const reader = new FileReader();
      reader.readAsDataURL(file);
      reader.onload = () => {
        const result = reader.result as string;
        // Loại bỏ phần "data:image/jpeg;base64,"
        resolve(result.split(",")[1]);
      };
      reader.onerror = (error) => reject(error);
    });
  };

  const handleImageChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      processImageFile(file);
    }
  };

  const extractTextFromImage = async () => {
    if (!imageFile || !apiKey) {
      setError("Vui lòng chọn ảnh và đảm bảo đã nhập API Key.");
      return;
    }

    setIsProcessing(true);
    setError("");
    setExtractedText("");
    setImageTranslation("");

    try {
      const base64ImageData = await fileToBase64(imageFile);
      const prompt =
        "Trích xuất tất cả văn bản có trong hình ảnh này. Chỉ trả về nội dung văn bản, không thêm bất kỳ lời giải thích nào.";

      const response = await fetch(
        `https://generativelanguage.googleapis.com/v1beta/models/gemini-2.5-flash-preview-09-2025:generateContent?key=${apiKey}`,
        {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            contents: [
              {
                parts: [
                  { text: prompt },
                  {
                    inlineData: {
                      mimeType: imageFile.type,
                      data: base64ImageData,
                    },
                  },
                ],
              },
            ],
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
      const text = data.candidates[0].content.parts[0].text;
      setExtractedText(text);
    } catch (err) {
      const errorMessage = err instanceof Error ? err.message : "Unknown error";
      setError(errorMessage + ". Vui lòng kiểm tra API Key và thử lại.");
    } finally {
      setIsProcessing(false);
    }
  };

  const translateExtractedText = async () => {
    if (!extractedText || !apiKey) {
      setError("Không có văn bản nào để dịch.");
      return;
    }

    setIsTranslating(true);
    setError("");
    setImageTranslation("");

    const targetLangName =
      LANGUAGES.find((l) => l.code === targetLang)?.name || targetLang;
    const prompt = `Dịch văn bản sau sang "${targetLangName}". Chỉ trả về nội dung bản dịch, không thêm bất kỳ lời giải thích nào.

Văn bản: "${extractedText}"`;

    try {
      const response = await fetch(
        `https://generativelanguage.googleapis.com/v1beta/models/gemini-2.5-flash-preview-09-2025:generateContent?key=${apiKey}`,
        {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            contents: [{ parts: [{ text: prompt }] }],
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
      const text = data.candidates[0].content.parts[0].text;
      setImageTranslation(text);
    } catch (err) {
      const errorMessage = err instanceof Error ? err.message : "Unknown error";
      setError(errorMessage + ". Vui lòng kiểm tra API Key và thử lại.");
    } finally {
      setIsTranslating(false);
    }
  };

  return (
    <div className="space-y-6">
      <Card>
        <CardContent className="pt-6 space-y-4">
          <div className="space-y-2">
            <Label htmlFor="file-upload-label">Tải ảnh lên</Label>
            <div className="mt-2 flex justify-center rounded-lg border border-dashed border-input px-6 py-10">
              <div className="text-center">
                <UploadCloud
                  className="mx-auto h-12 w-12 text-gray-400"
                  aria-hidden="true"
                />
                <div className="mt-4 flex text-sm leading-6">
                  <Label
                    htmlFor="file-upload"
                    className="relative cursor-pointer rounded-md font-semibold text-primary focus-within:outline-none focus-within:ring-2 focus-within:ring-ring focus-within:ring-offset-2 hover:text-primary/90"
                  >
                    <span>Chọn một tệp</span>
                    <input
                      id="file-upload"
                      name="file-upload"
                      type="file"
                      className="sr-only"
                      accept="image/png, image/jpeg, image/webp"
                      onChange={handleImageChange}
                    />
                  </Label>
                  <p className="pl-1">hoặc kéo và thả (hoặc dán)</p>
                </div>
                <p className="text-xs leading-5 text-muted-foreground">
                  PNG, JPG, WEBP tối đa 10MB
                </p>
              </div>
            </div>
          </div>

          {imagePreview && (
            <div className="w-full max-w-sm mx-auto space-y-2">
              <Label>Xem trước ảnh:</Label>
              <img
                src={imagePreview}
                alt="Image preview"
                className="rounded-lg object-contain w-full h-auto border"
              />
            </div>
          )}

          <Button
            onClick={extractTextFromImage}
            disabled={!imageFile || isProcessing || !apiKey}
            className="w-full"
          >
            {isProcessing ? (
              <Loader2 className="mr-2 h-4 w-4 animate-spin" />
            ) : (
              <FileText className="mr-2 h-4 w-4" />
            )}
            Trích xuất văn bản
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

      {extractedText && (
        <Card>
          <CardContent className="pt-6 space-y-4">
            <div className="space-y-2">
              <Label htmlFor="extracted-text">Văn bản đã trích xuất</Label>
              <Textarea
                id="extracted-text"
                value={extractedText}
                readOnly
                rows={6}
                className="bg-muted"
              />
            </div>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4 items-end">
              <div className="space-y-2 md:col-span-2">
                <Label htmlFor="target-lang-img">Dịch sang ngôn ngữ</Label>
                <Select value={targetLang} onValueChange={setTargetLang}>
                  <SelectTrigger id="target-lang-img" className="w-full">
                    <SelectValue placeholder="Chọn ngôn ngữ" />
                  </SelectTrigger>
                  <SelectContent>
                    {LANGUAGES.filter((l) => l.code !== "auto").map(
                      (option) => (
                        <SelectItem key={option.code} value={option.code}>
                          {option.name}
                        </SelectItem>
                      )
                    )}
                  </SelectContent>
                </Select>
              </div>
              <Button
                onClick={translateExtractedText}
                disabled={isTranslating}
                className="w-full"
              >
                {isTranslating ? (
                  <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                ) : (
                  <Languages className="mr-2 h-4 w-4" />
                )}
                Dịch
              </Button>
            </div>
            {imageTranslation && (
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
                      {imageTranslation}
                    </p>
                  </div>
                </CardContent>
              </Card>
            )}
          </CardContent>
        </Card>
      )}
    </div>
  );
};

export default ImageTranslatorTab;
