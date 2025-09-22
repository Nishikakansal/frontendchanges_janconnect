"use client"

import type React from "react"
import { useState } from "react"
import { View, TextInput, Text, StyleSheet, type ViewStyle, type TextStyle, type TextInputProps } from "react-native"
import Animated, { useSharedValue, useAnimatedStyle, withTiming, interpolateColor } from "react-native-reanimated"

interface ModernInputProps extends TextInputProps {
  label?: string
  error?: string
  hint?: string
  leftIcon?: React.ReactNode
  rightIcon?: React.ReactNode
  containerStyle?: ViewStyle
  inputStyle?: TextStyle
  labelStyle?: TextStyle
  variant?: "default" | "filled" | "outline"
  size?: "sm" | "md" | "lg"
}

export default function ModernInput({
  label,
  error,
  hint,
  leftIcon,
  rightIcon,
  containerStyle,
  inputStyle,
  labelStyle,
  variant = "outline",
  size = "md",
  ...props
}: ModernInputProps) {
  const [isFocused, setIsFocused] = useState(false)
  const focusAnimation = useSharedValue(0)

  const handleFocus = () => {
    setIsFocused(true)
    focusAnimation.value = withTiming(1, { duration: 200 })
    props.onFocus?.({} as any)
  }

  const handleBlur = () => {
    setIsFocused(false)
    focusAnimation.value = withTiming(0, { duration: 200 })
    props.onBlur?.({} as any)
  }

  const animatedContainerStyle = useAnimatedStyle(() => {
    const borderColor = interpolateColor(
      focusAnimation.value,
      [0, 1],
      [error ? "#EF4444" : "#D1D5DB", error ? "#EF4444" : "#3B82F6"],
    )

    return {
      borderColor,
      shadowOpacity: focusAnimation.value * 0.1,
    }
  })

  const animatedLabelStyle = useAnimatedStyle(() => {
    const color = interpolateColor(
      focusAnimation.value,
      [0, 1],
      [error ? "#EF4444" : "#6B7280", error ? "#EF4444" : "#3B82F6"],
    )

    return { color }
  })

  const getContainerStyle = () => {
    const baseStyle = [styles.container, styles[size]]

    switch (variant) {
      case "filled":
        return [...baseStyle, styles.filled]
      case "outline":
        return [...baseStyle, styles.outline]
      default:
        return [...baseStyle, styles.default]
    }
  }

  return (
    <View style={[styles.wrapper, containerStyle]}>
      {label && (
        <Animated.Text style={[styles.label, styles[`${size}Label`], labelStyle, animatedLabelStyle]}>
          {label}
        </Animated.Text>
      )}

      <Animated.View style={[getContainerStyle(), animatedContainerStyle, error && styles.error]}>
        {leftIcon && <View style={styles.leftIcon}>{leftIcon}</View>}

        <TextInput
          style={[
            styles.input,
            styles[`${size}Input`],
            leftIcon && styles.inputWithLeftIcon,
            rightIcon && styles.inputWithRightIcon,
            inputStyle,
          ]}
          onFocus={handleFocus}
          onBlur={handleBlur}
          placeholderTextColor="#9CA3AF"
          {...props}
        />

        {rightIcon && <View style={styles.rightIcon}>{rightIcon}</View>}
      </Animated.View>

      {error && <Text style={styles.errorText}>{error}</Text>}
      {hint && !error && <Text style={styles.hintText}>{hint}</Text>}
    </View>
  )
}

const styles = StyleSheet.create({
  wrapper: {
    marginBottom: 16,
  },
  container: {
    flexDirection: "row",
    alignItems: "center",
    borderWidth: 1.5,
    borderRadius: 12,
    backgroundColor: "#FFFFFF",
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 2 },
    shadowRadius: 4,
    elevation: 2,
  },
  // Variants
  default: {
    borderColor: "#D1D5DB",
    backgroundColor: "#F9FAFB",
  },
  filled: {
    borderColor: "transparent",
    backgroundColor: "#F3F4F6",
  },
  outline: {
    borderColor: "#D1D5DB",
    backgroundColor: "#FFFFFF",
  },
  // Sizes
  sm: {
    paddingHorizontal: 12,
    paddingVertical: 8,
    minHeight: 36,
  },
  md: {
    paddingHorizontal: 16,
    paddingVertical: 12,
    minHeight: 44,
  },
  lg: {
    paddingHorizontal: 20,
    paddingVertical: 16,
    minHeight: 52,
  },
  // Input
  input: {
    flex: 1,
    fontSize: 16,
    color: "#111827",
    fontWeight: "400",
  },
  smInput: {
    fontSize: 14,
  },
  mdInput: {
    fontSize: 16,
  },
  lgInput: {
    fontSize: 18,
  },
  inputWithLeftIcon: {
    marginLeft: 8,
  },
  inputWithRightIcon: {
    marginRight: 8,
  },
  // Icons
  leftIcon: {
    marginRight: 8,
  },
  rightIcon: {
    marginLeft: 8,
  },
  // Label
  label: {
    fontWeight: "600",
    marginBottom: 6,
    color: "#374151",
  },
  smLabel: {
    fontSize: 12,
  },
  mdLabel: {
    fontSize: 14,
  },
  lgLabel: {
    fontSize: 16,
  },
  // States
  error: {
    borderColor: "#EF4444",
  },
  errorText: {
    fontSize: 12,
    color: "#EF4444",
    marginTop: 4,
    fontWeight: "500",
  },
  hintText: {
    fontSize: 12,
    color: "#6B7280",
    marginTop: 4,
  },
})
