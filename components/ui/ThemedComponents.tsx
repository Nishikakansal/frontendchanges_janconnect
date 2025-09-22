import React from "react"
import {
  View,
  Text,
  ScrollView,
  SafeAreaView,
  ViewStyle,
  TextStyle,
  ScrollViewProps,
} from "react-native"
import { useTheme } from "../../contexts/ThemeContext"

interface ThemedViewProps {
  children: React.ReactNode
  style?: ViewStyle
  surface?: boolean
  card?: boolean
}

interface ThemedTextProps {
  children: React.ReactNode
  style?: TextStyle
  variant?: "primary" | "secondary" | "muted"
  size?: "xs" | "sm" | "md" | "lg" | "xl" | "xxl"
  weight?: "normal" | "medium" | "semibold" | "bold"
}

interface ThemedScrollViewProps extends ScrollViewProps {
  children: React.ReactNode
  style?: ViewStyle
}

interface ThemedSafeAreaProps {
  children: React.ReactNode
  style?: ViewStyle
}

export function ThemedView({ children, style, surface, card }: ThemedViewProps) {
  const { theme } = useTheme()

  let backgroundColor = theme.colors.background
  if (surface) backgroundColor = theme.colors.surface
  if (card) backgroundColor = theme.colors.card

  return <View style={[{ backgroundColor }, style]}>{children}</View>
}

export function ThemedText({ children, style, variant = "primary", size = "md", weight = "normal" }: ThemedTextProps) {
  const { theme } = useTheme()

  let color = theme.colors.text
  if (variant === "secondary") color = theme.colors.textSecondary
  if (variant === "muted") color = theme.colors.textMuted

  const fontSize = {
    xs: 12,
    sm: 14,
    md: 16,
    lg: 18,
    xl: 20,
    xxl: 24,
  }[size]

  const fontWeight = {
    normal: "400",
    medium: "500",
    semibold: "600",
    bold: "700",
  }[weight] as TextStyle['fontWeight']

  return <Text style={[{ color, fontSize, fontWeight }, style]}>{children}</Text>
}

export function ThemedScrollView({ children, style, ...props }: ThemedScrollViewProps) {
  const { theme } = useTheme()

  return (
    <ScrollView style={[{ backgroundColor: theme.colors.background }, style]} {...props}>
      {children}
    </ScrollView>
  )
}

export function ThemedSafeArea({ children, style }: ThemedSafeAreaProps) {
  const { theme } = useTheme()

  return <SafeAreaView style={[{ backgroundColor: theme.colors.background, flex: 1 }, style]}>{children}</SafeAreaView>
}