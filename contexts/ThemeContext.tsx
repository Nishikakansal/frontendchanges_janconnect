import React, { createContext, useContext, useState, useEffect } from "react"
import { useColorScheme } from "react-native"
import AsyncStorage from "@react-native-async-storage/async-storage"

export interface Theme {
  colors: {
    // Background colors
    background: string
    surface: string
    card: string

    // Text colors
    text: string
    textSecondary: string
    textMuted: string

    // Primary colors
    primary: string
    primaryLight: string
    primaryDark: string

    // Status colors
    success: string
    warning: string
    error: string
    info: string

    // Border and divider colors
    border: string
    divider: string

    // Shadow colors
    shadow: string

    // Navigation colors
    tabBarBackground: string
    tabBarActive: string
    tabBarInactive: string

    // Header colors
    headerBackground: string
    headerText: string
  }
  spacing: {
    xs: number
    sm: number
    md: number
    lg: number
    xl: number
    xxl: number
  }
  borderRadius: {
    sm: number
    md: number
    lg: number
    xl: number
  }
  shadows: {
    sm: object
    md: object
    lg: object
    xl: object
  }
}

const lightTheme: Theme = {
  colors: {
    background: "#FFFFFF",
    surface: "#F9FAFB",
    card: "#FFFFFF",

    text: "#111827",
    textSecondary: "#374151",
    textMuted: "#6B7280",

    primary: "#3B82F6",
    primaryLight: "#60A5FA",
    primaryDark: "#1D4ED8",

    success: "#10B981",
    warning: "#F59E0B",
    error: "#EF4444",
    info: "#3B82F6",

    border: "#E5E7EB",
    divider: "#F3F4F6",

    shadow: "#000000",

    tabBarBackground: "#FFFFFF",
    tabBarActive: "#3B82F6",
    tabBarInactive: "#6B7280",

    headerBackground: "#1E40AF",
    headerText: "#FFFFFF",
  },
  spacing: {
    xs: 4,
    sm: 8,
    md: 16,
    lg: 24,
    xl: 32,
    xxl: 48,
  },
  borderRadius: {
    sm: 8,
    md: 12,
    lg: 16,
    xl: 20,
  },
  shadows: {
    sm: {
      shadowColor: "#000",
      shadowOffset: { width: 0, height: 1 },
      shadowOpacity: 0.05,
      shadowRadius: 2,
      elevation: 2,
    },
    md: {
      shadowColor: "#000",
      shadowOffset: { width: 0, height: 4 },
      shadowOpacity: 0.1,
      shadowRadius: 6,
      elevation: 4,
    },
    lg: {
      shadowColor: "#000",
      shadowOffset: { width: 0, height: 8 },
      shadowOpacity: 0.15,
      shadowRadius: 12,
      elevation: 8,
    },
    xl: {
      shadowColor: "#000",
      shadowOffset: { width: 0, height: 12 },
      shadowOpacity: 0.2,
      shadowRadius: 16,
      elevation: 12,
    },
  },
}

const darkTheme: Theme = {
  colors: {
    background: "#111827",
    surface: "#1F2937",
    card: "#1F2937",

    text: "#F9FAFB",
    textSecondary: "#E5E7EB",
    textMuted: "#9CA3AF",

    primary: "#60A5FA",
    primaryLight: "#93C5FD",
    primaryDark: "#3B82F6",

    success: "#34D399",
    warning: "#FBBF24",
    error: "#F87171",
    info: "#60A5FA",

    border: "#374151",
    divider: "#2D3748",

    shadow: "#000000",

    tabBarBackground: "#1F2937",
    tabBarActive: "#60A5FA",
    tabBarInactive: "#9CA3AF",

    headerBackground: "#1F2937",
    headerText: "#F9FAFB",
  },
  spacing: {
    xs: 4,
    sm: 8,
    md: 16,
    lg: 24,
    xl: 32,
    xxl: 48,
  },
  borderRadius: {
    sm: 8,
    md: 12,
    lg: 16,
    xl: 20,
  },
  shadows: {
    sm: {
      shadowColor: "#000",
      shadowOffset: { width: 0, height: 1 },
      shadowOpacity: 0.3,
      shadowRadius: 2,
      elevation: 2,
    },
    md: {
      shadowColor: "#000",
      shadowOffset: { width: 0, height: 4 },
      shadowOpacity: 0.4,
      shadowRadius: 6,
      elevation: 4,
    },
    lg: {
      shadowColor: "#000",
      shadowOffset: { width: 0, height: 8 },
      shadowOpacity: 0.5,
      shadowRadius: 12,
      elevation: 8,
    },
    xl: {
      shadowColor: "#000",
      shadowOffset: { width: 0, height: 12 },
      shadowOpacity: 0.6,
      shadowRadius: 16,
      elevation: 12,
    },
  },
}

interface ThemeContextType {
  theme: Theme
  isDark: boolean
  toggleTheme: () => void
  setTheme: (isDark: boolean) => void
}

const ThemeContext = createContext<ThemeContextType | undefined>(undefined)

export const useTheme = () => {
  const context = useContext(ThemeContext)
  if (!context) {
    throw new Error("useTheme must be used within a ThemeProvider")
  }
  return context
}

interface ThemeProviderProps {
  children: React.ReactNode
}

export const ThemeProvider: React.FC<ThemeProviderProps> = ({ children }) => {
  const systemColorScheme = useColorScheme()
  const [isDark, setIsDark] = useState(systemColorScheme === "dark")
  const [isLoaded, setIsLoaded] = useState(false)

  useEffect(() => {
    loadThemePreference()
  }, [])

  const loadThemePreference = async () => {
    try {
      const savedTheme = await AsyncStorage.getItem("theme")
      if (savedTheme !== null) {
        setIsDark(savedTheme === "dark")
      } else {
        // Use system preference if no saved preference
        setIsDark(systemColorScheme === "dark")
      }
    } catch (error) {
      console.error("Error loading theme preference:", error)
      setIsDark(systemColorScheme === "dark")
    } finally {
      setIsLoaded(true)
    }
  }

  const saveThemePreference = async (darkMode: boolean) => {
    try {
      await AsyncStorage.setItem("theme", darkMode ? "dark" : "light")
    } catch (error) {
      console.error("Error saving theme preference:", error)
    }
  }

  const toggleTheme = () => {
    const newTheme = !isDark
    setIsDark(newTheme)
    saveThemePreference(newTheme)
  }

  const setTheme = (darkMode: boolean) => {
    setIsDark(darkMode)
    saveThemePreference(darkMode)
  }

  const theme = isDark ? darkTheme : lightTheme

  if (!isLoaded) {
    return null // Or a loading screen
  }

  return <ThemeContext.Provider value={{ theme, isDark, toggleTheme, setTheme }}>{children}</ThemeContext.Provider>
}