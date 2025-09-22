"use client"

import React from "react"
import { View, Text, StyleSheet, type ViewStyle, type TextStyle } from "react-native"
import Animated, {
  useSharedValue,
  useAnimatedStyle,
  withSpring,
  withSequence,
  withTiming,
} from "react-native-reanimated"

interface ModernBadgeProps {
  children: React.ReactNode
  variant?: "default" | "success" | "warning" | "error" | "info" | "purple"
  size?: "sm" | "md" | "lg"
  style?: ViewStyle
  textStyle?: TextStyle
  animated?: boolean
  pulse?: boolean
}

const AnimatedView = Animated.createAnimatedComponent(View)

export default function ModernBadge({
  children,
  variant = "default",
  size = "md",
  style,
  textStyle,
  animated = false,
  pulse = false,
}: ModernBadgeProps) {
  const scale = useSharedValue(animated ? 0 : 1)
  const pulseScale = useSharedValue(1)

  React.useEffect(() => {
    if (animated) {
      scale.value = withSpring(1, { damping: 15, stiffness: 200 })
    }
  }, [animated])

  React.useEffect(() => {
    if (pulse) {
      const pulseAnimation = () => {
        pulseScale.value = withSequence(withTiming(1.1, { duration: 600 }), withTiming(1, { duration: 600 }))
      }

      pulseAnimation()
      const interval = setInterval(pulseAnimation, 2000)

      return () => clearInterval(interval)
    }
  }, [pulse])

  const animatedStyle = useAnimatedStyle(() => ({
    transform: [{ scale: scale.value * pulseScale.value }],
  }))

  const getBadgeStyle = () => {
    const baseStyle = [styles.badge, styles[size]]

    switch (variant) {
      case "success":
        return [...baseStyle, styles.success]
      case "warning":
        return [...baseStyle, styles.warning]
      case "error":
        return [...baseStyle, styles.error]
      case "info":
        return [...baseStyle, styles.info]
      case "purple":
        return [...baseStyle, styles.purple]
      default:
        return [...baseStyle, styles.default]
    }
  }

  const getTextStyle = () => {
    const baseTextStyle = [styles.text, styles[`${size}Text`]]

    switch (variant) {
      case "success":
        return [...baseTextStyle, styles.successText]
      case "warning":
        return [...baseTextStyle, styles.warningText]
      case "error":
        return [...baseTextStyle, styles.errorText]
      case "info":
        return [...baseTextStyle, styles.infoText]
      case "purple":
        return [...baseTextStyle, styles.purpleText]
      default:
        return [...baseTextStyle, styles.defaultText]
    }
  }

  return (
    <AnimatedView style={[animatedStyle, getBadgeStyle(), style]}>
      <Text style={[getTextStyle(), textStyle]}>{children}</Text>
    </AnimatedView>
  )
}

const styles = StyleSheet.create({
  badge: {
    alignSelf: "flex-start",
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 12,
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.1,
    shadowRadius: 2,
    elevation: 2,
  },
  // Sizes
  sm: {
    paddingHorizontal: 6,
    paddingVertical: 2,
    borderRadius: 8,
  },
  md: {
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 12,
  },
  lg: {
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 16,
  },
  // Variants
  default: {
    backgroundColor: "#F3F4F6",
  },
  success: {
    backgroundColor: "#DCFCE7",
  },
  warning: {
    backgroundColor: "#FEF3C7",
  },
  error: {
    backgroundColor: "#FEE2E2",
  },
  info: {
    backgroundColor: "#DBEAFE",
  },
  purple: {
    backgroundColor: "#EDE9FE",
  },
  // Text styles
  text: {
    fontWeight: "600",
    textAlign: "center",
  },
  smText: {
    fontSize: 10,
  },
  mdText: {
    fontSize: 12,
  },
  lgText: {
    fontSize: 14,
  },
  defaultText: {
    color: "#374151",
  },
  successText: {
    color: "#166534",
  },
  warningText: {
    color: "#92400E",
  },
  errorText: {
    color: "#DC2626",
  },
  infoText: {
    color: "#1D4ED8",
  },
  purpleText: {
    color: "#7C3AED",
  },
})
