"use client";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { FileText, Image as ImageIcon, Languages } from "lucide-react";
import React, { useContext, useState } from "react";

// --- Types ---
import ImageTranslatorTab from "./image-trans";
import { ActiveTab } from "./type";
import LanguageTranslatorTab from "./word-trans";
import { ApiKeyContext } from "@/hooks/use-context";

// --- Main Component ---
const GeminiTranslator: React.FC = () => {
  const [activeTab, setActiveTab] = useState<ActiveTab>("translate");

  const { apiKey } = useContext(ApiKeyContext) || {};

  return (
    <div className="min-h-screen bg-background text-foreground p-4 md:p-8 ">
      <div className="max-w-6xl mx-auto">
        {/* Header */}
        <div className="text-center mb-8">
          <div className="inline-flex items-center gap-3 mb-4">
            <div className="p-3 bg-primary text-primary-foreground rounded-2xl">
              <Languages className="w-8 h-8" />
            </div>
            <h1 className="text-4xl md:text-5xl font-bold">
              Gemini AI Translator
            </h1>
          </div>
          <p className="text-lg text-muted-foreground">
            Dịch thuật và trích xuất văn bản với Gemini AI
          </p>
        </div>

        {/* Translation Section with Tabs */}
        <Tabs
          value={activeTab}
          onValueChange={(value) => setActiveTab(value as ActiveTab)}
          className="w-full"
        >
          <TabsList className="grid w-full grid-cols-2">
            <TabsTrigger value="translate">
              <FileText className="mr-2 h-4 w-4" />
              Dịch Văn Bản
            </TabsTrigger>
            <TabsTrigger value="image">
              <ImageIcon className="mr-2 h-4 w-4" />
              Dịch Hình Ảnh
            </TabsTrigger>
          </TabsList>
          <TabsContent value="translate" className="mt-6">
            <LanguageTranslatorTab apiKey={apiKey || ""} />
          </TabsContent>
          <TabsContent value="image" className="mt-6">
            <ImageTranslatorTab
              apiKey={apiKey || ""}
              isActive={activeTab === "image"}
            />
          </TabsContent>
        </Tabs>

        {/* Footer */}
        <div className="mt-8 text-center text-sm text-muted-foreground">
          <p>Powered by Google Gemini AI</p>
        </div>
      </div>
    </div>
  );
};

export default GeminiTranslator;
