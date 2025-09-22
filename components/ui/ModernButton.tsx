import type React from "react"
import { TouchableOpacity, Text, StyleSheet, type ViewStyle, type TextStyle, ActivityIndicator } from "react-native"
import Animated, { useSharedValue, useAnimatedStyle, withSpring, withTiming } from "react-native-reanimated"
import { LinearGradient } from "expo-linear-gradient"

interface ModernButtonProps {
  title: string
  onPress: () => void
  variant?: "primary" | "secondary" | "outline" | "ghost" | "destructive"
  size?: "sm" | "md" | "lg"
  disabled?: boolean
  loading?: boolean
  icon?: React.ReactNode
  style?: ViewStyle
  textStyle?: TextStyle
  gradient?: boolean
}

const AnimatedTouchableOpacity = Animated.createAnimatedComponent(TouchableOpacity)

export default function ModernButton({
  title,
  onPress,
  variant = "primary",
  size = "md",
  disabled = false,
  loading = false,
  icon,
  style,
  textStyle,
  gradient = false,
}: ModernButtonProps) {
  const scale = useSharedValue(1)
  const opacity = useSharedValue(1)

  const handlePressIn = () => {
    scale.value = withSpring(0.95, { damping: 15, stiffness: 300 })
    opacity.value = withTiming(0.8, { duration: 100 })
  }

  const handlePressOut = () => {
    scale.value = withSpring(1, { damping: 15, stiffness: 300 })
    opacity.value = withTiming(1, { duration: 100 })
  }

  const animatedStyle = useAnimatedStyle(() => ({
    transform: [{ scale: scale.value }],
    opacity: opacity.value,
  }))

  const getButtonStyle = () => {
    const baseStyle = [styles.button, styles[size]]

    switch (variant) {
      case "primary":
        return [...baseStyle, styles.primary]
      case "secondary":
        return [...baseStyle, styles.secondary]
      case "outline":
        return [...baseStyle, styles.outline]
      case "ghost":
        return [...baseStyle, styles.ghost]
      case "destructive":
        return [...baseStyle, styles.destructive]
      default:
        return [...baseStyle, styles.primary]
    }
  }

  const getTextStyle = () => {
    const baseTextStyle = [styles.text, styles[`${size}Text`]]

    switch (variant) {
      case "primary":
        return [...baseTextStyle, styles.primaryText]
      case "secondary":
        return [...baseTextStyle, styles.secondaryText]
      case "outline":
        return [...baseTextStyle, styles.outlineText]
      case "ghost":
        return [...baseTextStyle, styles.ghostText]
      case "destructive":
        return [...baseTextStyle, styles.destructiveText]
      default:
        return [...baseTextStyle, styles.primaryText]
    }
  }

  const ButtonContent = () => (
    <>
      {loading && (
        <ActivityIndicator size="small" color={variant === "primary" ? "#FFFFFF" : "#3B82F6"} style={styles.loader} />
      )}
      {icon && !loading && <>{icon}</>}
      <Text style={[getTextStyle(), textStyle, disabled && styles.disabledText]}>{title}</Text>
    </>
  )

  if (gradient && variant === "primary") {
    return (
      <AnimatedTouchableOpacity
        style={[animatedStyle, style]}
        onPress={onPress}
        onPressIn={handlePressIn}
        onPressOut={handlePressOut}
        disabled={disabled || loading}
        activeOpacity={1}
      >
        <LinearGradient
          colors={["#3B82F6", "#1D4ED8"]}
          start={{ x: 0, y: 0 }}
          end={{ x: 1, y: 1 }}
          style={[getButtonStyle(), disabled && styles.disabled]}
        >
          <ButtonContent />
        </LinearGradient>
      </AnimatedTouchableOpacity>
    )
  }

  return (
    <AnimatedTouchableOpacity
      style={[animatedStyle, getButtonStyle(), disabled && styles.disabled, style]}
      onPress={onPress}
      onPressIn={handlePressIn}
      onPressOut={handlePressOut}
      disabled={disabled || loading}
      activeOpacity={1}
    >
      <ButtonContent />
    </AnimatedTouchableOpacity>
  )
}

const styles = StyleSheet.create({
  button: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    borderRadius: 12,
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 3,
  },
  // Sizes
  sm: {
    paddingHorizontal: 16,
    paddingVertical: 8,
    minHeight: 36,
  },
  md: {
    paddingHorizontal: 20,
    paddingVertical: 12,
    minHeight: 44,
  },
  lg: {
    paddingHorizontal: 24,
    paddingVertical: 16,
    minHeight: 52,
  },
  // Variants
  primary: {
    backgroundColor: "#3B82F6",
  },
  secondary: {
    backgroundColor: "#F3F4F6",
  },
  outline: {
    backgroundColor: "transparent",
    borderWidth: 1.5,
    borderColor: "#3B82F6",
  },
  ghost: {
    backgroundColor: "transparent",
    shadowOpacity: 0,
    elevation: 0,
  },
  destructive: {
    backgroundColor: "#EF4444",
  },
  // Text styles
  text: {
    fontWeight: "600",
    textAlign: "center",
  },
  smText: {
    fontSize: 14,
  },
  mdText: {
    fontSize: 16,
  },
  lgText: {
    fontSize: 18,
  },
  primaryText: {
    color: "#FFFFFF",
  },
  secondaryText: {
    color: "#374151",
  },
  outlineText: {
    color: "#3B82F6",
  },
  ghostText: {
    color: "#3B82F6",
  },
  destructiveText: {
    color: "#FFFFFF",
  },
  // States
  disabled: {
    opacity: 0.5,
  },
  disabledText: {
    opacity: 0.7,
  },
  loader: {
    marginRight: 8,
  },
})
