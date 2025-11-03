"use client"; // Cần thiết cho hooks (useTheme, useState, useEffect)

import * as React from "react";
import { ThemeProvider as NextThemesProvider } from "next-themes";
import { type ThemeProviderProps } from "next-themes";
import { Moon, Sun } from "lucide-react";
import { useTheme } from "next-themes";

// Giả định các imports này hoạt động trong dự án của bạn (từ shadcn/ui)
import { Switch } from "@/components/ui/switch";
import { Label } from "@/components/ui/label";

// --- Component ThemeProvider (Đã di chuyển vào đây) ---
// (Trước đây được import từ "@/components/theme-provider")
export function ThemeProvider({ children, ...props }: ThemeProviderProps) {
  return <NextThemesProvider {...props}>{children}</NextThemesProvider>;
}

// --- Component ThemeToggle (Đã di chuyển vào đây) ---
// (Trước đây được import từ "@/components/theme-toggle")
export function ThemeToggle() {
  const { theme, setTheme } = useTheme();

  // Xác định trạng thái "checked" cho Switch
  const [isDarkMode, setIsDarkMode] = React.useState(false);

  React.useEffect(() => {
    // Chỉ chạy trên client-side
    if (typeof window === "undefined") return;

    if (theme === "system") {
      const systemTheme = window.matchMedia("(prefers-color-scheme: dark)")
        .matches
        ? "dark"
        : "light";
      setIsDarkMode(systemTheme === "dark");
    } else {
      setIsDarkMode(theme === "dark");
    }
  }, [theme]);

  const handleThemeToggle = (checked: boolean) => {
    setTheme(checked ? "dark" : "light");
  };

  return (
    <div className="flex items-center space-x-2">
      <Sun className="h-5 w-5" />
      <Switch
        id="theme-toggle"
        checked={isDarkMode}
        onCheckedChange={handleThemeToggle}
        aria-label="Toggle theme"
      />
      <Moon className="h-5 w-5" />
      <Label htmlFor="theme-toggle" className="sr-only">
        Toggle theme
      </Label>
    </div>
  );
}
