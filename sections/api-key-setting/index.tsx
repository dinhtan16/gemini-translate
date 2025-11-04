"use client";
import { AlertCircle, CheckCircle, Key, Sparkles } from "lucide-react";
import React, { useContext } from "react";

import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { ApiKeyContext } from "@/hooks/use-context";

const SettingsPage: React.FC = () => {
  const context = useContext(ApiKeyContext);

  const { tempApiKey, apiStatus, setTempApiKey, handleSaveApiKey } =
    context || {};

  return (
    <Card className="">
      <CardHeader>
        <CardTitle className="flex items-center gap-2">
          <Key className="w-5 h-5 text-primary" />
          Cài đặt API Key
        </CardTitle>
        <CardDescription>
          API Key của bạn được lưu trữ an toàn trong trình duyệt.
        </CardDescription>
      </CardHeader>
      <CardContent>
        <div className="space-y-4">
          <div className="flex flex-col sm:flex-row gap-3">
            <div className="space-y-2 flex-1">
              <Label htmlFor="api-key" className="sr-only">
                Gemini API Key
              </Label>
              <Input
                id="api-key"
                type="password"
                value={tempApiKey}
                onChange={(e) => setTempApiKey?.(e.target.value)}
                placeholder="Nhập Google Gemini API Key của bạn"
              />
            </div>
            <Button onClick={handleSaveApiKey} className="sm:w-auto w-full">
              <Key className="mr-2 h-4 w-4" />
              Lưu Key
            </Button>
          </div>

          {/* Thông báo khi lưu thành công */}
          {apiStatus === "success" && (
            <Alert className="border-green-500 bg-green-100">
              <CheckCircle className="h-4 w-4" />
              <AlertTitle>Đã lưu thành công!</AlertTitle>
              <AlertDescription>
                API Key đã được lưu. Bạn có thể bắt đầu dịch ngay.
              </AlertDescription>
            </Alert>
          )}

          {/* Thông báo khi nhập rỗng */}
          {apiStatus === "error" && (
            <Alert className="border-red-500 bg-red-100">
              <AlertCircle className="h-4 w-4" />
              <AlertTitle>Lỗi</AlertTitle>
              <AlertDescription>Vui lòng nhập API Key hợp lệ!</AlertDescription>
            </Alert>
          )}

          {/* Hướng dẫn lấy API Key */}
          <Alert className="border-blue-500 bg-blue-100">
            <Sparkles className="h-4 w-4" />
            <AlertTitle>💡 Lấy API Key miễn phí:</AlertTitle>
            <AlertDescription>
              Truy cập{" "}
              <a
                href="https://aistudio.google.com/app/apikey"
                target="_blank"
                rel="noopener noreferrer"
                className="font-semibold underline hover:text-primary/90"
              >
                Google AI Studio
              </a>{" "}
              để tạo API key của bạn.
            </AlertDescription>
          </Alert>
        </div>
      </CardContent>
    </Card>
  );
};

export default SettingsPage;
