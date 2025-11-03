"use client";
import React, { createContext, useState, useContext, ReactNode } from "react";

// --- Key mặc định bạn đã cung cấp ---
const DEFAULT_API_KEY = "AIzaSyAHCBu8JlMLEUauL5BM4rmkqABt865lvjk";

// --- Định nghĩa Types ---
type ApiStatus = "" | "success" | "error";

interface ApiKeyContextType {
  apiKey: string;
  tempApiKey: string;
  apiStatus: ApiStatus;
  setTempApiKey: (key: string) => void;
  handleSaveApiKey: () => void;
}

// 1. Tạo Context
export const ApiKeyContext = createContext<ApiKeyContextType | undefined>(
  undefined
);

// Hàm helper để lấy key ban đầu
const getInitialKey = (): string => {
  // Tránh lỗi "sessionStorage is not defined" khi render phía server (SSR)
  if (typeof window === "undefined") {
    return DEFAULT_API_KEY;
  }
  const savedKey = sessionStorage.getItem("geminiApiKey");

  // Ưu tiên key đã lưu; nếu không có, dùng key mặc định
  return savedKey || DEFAULT_API_KEY;
};

// 2. Tạo Provider
export const ApiKeyProvider = ({ children }: { children: ReactNode }) => {
  // Sử dụng hàm helper để khởi tạo state
  const [apiKey, setApiKey] = useState<string>(getInitialKey);
  const [tempApiKey, setTempApiKey] = useState<string>(getInitialKey);

  const [apiStatus, setApiStatus] = useState<ApiStatus>(() => {
    // Nếu có key đã lưu, trạng thái ban đầu là "success"
    if (typeof window === "undefined") return "";
    return sessionStorage.getItem("geminiApiKey") ? "success" : "";
  });

  const handleSaveApiKey = () => {
    if (!tempApiKey.trim()) {
      setApiStatus("error");
      return;
    }
    setApiKey(tempApiKey);
    sessionStorage.setItem("geminiApiKey", tempApiKey);
    setApiStatus("success");
  };

  const value = {
    apiKey,
    tempApiKey,
    apiStatus,
    setTempApiKey,
    handleSaveApiKey,
  };

  return (
    <ApiKeyContext.Provider value={value}>{children}</ApiKeyContext.Provider>
  );
};

// 3. Tạo Hook tùy chỉnh (Custom Hook)
export const useApiKey = () => {
  const context = useContext(ApiKeyContext);
  if (!context) {
    throw new Error("useApiKey must be used within an ApiKeyProvider");
  }
  return context;
};
