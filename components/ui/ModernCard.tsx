"use client"

import React from "react"
import { View, Text, StyleSheet, type ViewStyle, type TextStyle } from "react-native"
import Animated, { useSharedValue, useAnimatedStyle, withSpring } from "react-native-reanimated"
import { LinearGradient } from "expo-linear-gradient"

interface ModernCardProps {
  children: React.ReactNode
  style?: ViewStyle
  gradient?: boolean
  shadow?: "sm" | "md" | "lg" | "xl"
  padding?: "sm" | "md" | "lg"
  borderRadius?: "sm" | "md" | "lg" | "xl"
  animated?: boolean
}

interface CardHeaderProps {
  children: React.ReactNode
  style?: ViewStyle
}

interface CardTitleProps {
  children: React.ReactNode
  style?: TextStyle
}

interface CardContentProps {
  children: React.ReactNode
  style?: ViewStyle
}

interface CardFooterProps {
  children: React.ReactNode
  style?: ViewStyle
}

const AnimatedView = Animated.createAnimatedComponent(View)

export function ModernCard({
  children,
  style,
  gradient = false,
  shadow = "md",
  padding = "md",
  borderRadius = "md",
  animated = false,
}: ModernCardProps) {
  const scale = useSharedValue(1)
  const translateY = useSharedValue(0)

  React.useEffect(() => {
    if (animated) {
      scale.value = withSpring(1, { damping: 15, stiffness: 100 })
      translateY.value = withSpring(0, { damping: 15, stiffness: 100 })
    }
  }, [animated])

  const animatedStyle = useAnimatedStyle(() => ({
    transform: [{ scale: scale.value }, { translateY: translateY.value }],
  }))

  const cardStyle = [
    styles.card,
    styles[`shadow${shadow.charAt(0).toUpperCase() + shadow.slice(1)}`],
    styles[`padding${padding.charAt(0).toUpperCase() + padding.slice(1)}`],
    styles[`radius${borderRadius.charAt(0).toUpperCase() + borderRadius.slice(1)}`],
    style,
  ]

  if (gradient) {
    return (
      <AnimatedView style={[animatedStyle, animated && styles.animated]}>
        <LinearGradient colors={["#FFFFFF", "#F8FAFC"]} start={{ x: 0, y: 0 }} end={{ x: 1, y: 1 }} style={cardStyle}>
          {children}
        </LinearGradient>
      </AnimatedView>
    )
  }

  return <AnimatedView style={[animatedStyle, cardStyle, animated && styles.animated]}>{children}</AnimatedView>
}

export function CardHeader({ children, style }: CardHeaderProps) {
  return <View style={[styles.header, style]}>{children}</View>
}

export function CardTitle({ children, style }: CardTitleProps) {
  return <Text style={[styles.title, style]}>{children}</Text>
}

export function CardContent({ children, style }: CardContentProps) {
  return <View style={[styles.content, style]}>{children}</View>
}

export function CardFooter({ children, style }: CardFooterProps) {
  return <View style={[styles.footer, style]}>{children}</View>
}

const styles = StyleSheet.create({
  card: {
    backgroundColor: "#FFFFFF",
    borderWidth: 1,
    borderColor: "#E5E7EB",
  },
  animated: {
    transform: [{ scale: 0.95 }, { translateY: 20 }],
  },
  // Shadows
  shadowSm: {
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.05,
    shadowRadius: 2,
    elevation: 2,
  },
  shadowMd: {
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.1,
    shadowRadius: 6,
    elevation: 4,
  },
  shadowLg: {
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 8 },
    shadowOpacity: 0.15,
    shadowRadius: 12,
    elevation: 8,
  },
  shadowXl: {
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 12 },
    shadowOpacity: 0.2,
    shadowRadius: 16,
    elevation: 12,
  },
  // Padding
  paddingSm: {
    padding: 12,
  },
  paddingMd: {
    padding: 16,
  },
  paddingLg: {
    padding: 20,
  },
  // Border Radius
  radiusSm: {
    borderRadius: 8,
  },
  radiusMd: {
    borderRadius: 12,
  },
  radiusLg: {
    borderRadius: 16,
  },
  radiusXl: {
    borderRadius: 20,
  },
  // Sub-components
  header: {
    marginBottom: 12,
  },
  title: {
    fontSize: 18,
    fontWeight: "700",
    color: "#111827",
    marginBottom: 4,
  },
  content: {
    flex: 1,
  },
  footer: {
    marginTop: 16,
    paddingTop: 16,
    borderTopWidth: 1,
    borderTopColor: "#E5E7EB",
  },
})
