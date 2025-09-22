"use client"

import React from "react"
import { View, Text, TouchableOpacity, StyleSheet, SafeAreaView, Image, Switch } from "react-native"
import { DrawerContentScrollView } from "@react-navigation/drawer"
import Animated, { useSharedValue, useAnimatedStyle, withSpring, withTiming } from "react-native-reanimated"
import {
  Home,
  User,
  Settings,
  Bell,
  HelpCircle,
  LogOut,
  Moon,
  Sun,
  MapPin,
  Trophy,
  MessageSquare,
} from "lucide-react-native"
import { useRouter } from "expo-router"
import { useTheme } from "@/contexts/ThemeContext"

interface AnimatedDrawerItemProps {
  icon: React.ReactNode
  label: string
  onPress: () => void
  index: number
  isVisible: boolean
}

const AnimatedDrawerItem: React.FC<AnimatedDrawerItemProps> = ({ icon, label, onPress, index, isVisible }) => {
  const { theme } = useTheme()
  const translateX = useSharedValue(-50)
  const opacity = useSharedValue(0)

  React.useEffect(() => {
    if (isVisible) {
      translateX.value = withSpring(0, {
        damping: 15,
        stiffness: 100,
        delay: index * 50,
      })
      opacity.value = withTiming(1, {
        duration: 300,
        delay: index * 50,
      })
    } else {
      translateX.value = withTiming(-50, { duration: 200 })
      opacity.value = withTiming(0, { duration: 200 })
    }
  }, [isVisible, index])

  const animatedStyle = useAnimatedStyle(() => ({
    transform: [{ translateX: translateX.value }],
    opacity: opacity.value,
  }))

  const scale = useSharedValue(1)

  const handlePressIn = () => {
    scale.value = withSpring(0.95, { damping: 15, stiffness: 300 })
  }

  const handlePressOut = () => {
    scale.value = withSpring(1, { damping: 15, stiffness: 300 })
  }

  const scaleStyle = useAnimatedStyle(() => ({
    transform: [{ scale: scale.value }],
  }))

  return (
    <Animated.View style={[animatedStyle]}>
      <Animated.View style={scaleStyle}>
        <TouchableOpacity
          style={[styles.drawerItem, { backgroundColor: "transparent" }]}
          onPress={onPress}
          onPressIn={handlePressIn}
          onPressOut={handlePressOut}
          activeOpacity={1}
        >
          <View style={styles.drawerItemIcon}>{icon}</View>
          <Text style={[styles.drawerItemText, { color: theme.colors.text }]}>{label}</Text>
        </TouchableOpacity>
      </Animated.View>
    </Animated.View>
  )
}

export default function ThemedDrawerContent(props: any) {
  const router = useRouter()
  const { theme, isDark, toggleTheme } = useTheme()
  const [isVisible, setIsVisible] = React.useState(false)

  const headerScale = useSharedValue(0.8)
  const headerOpacity = useSharedValue(0)

  React.useEffect(() => {
    setIsVisible(true)
    headerScale.value = withSpring(1, { damping: 15, stiffness: 100 })
    headerOpacity.value = withTiming(1, { duration: 400 })
  }, [])

  const headerAnimatedStyle = useAnimatedStyle(() => ({
    transform: [{ scale: headerScale.value }],
    opacity: headerOpacity.value,
  }))

  const iconSize = 22

  const navigationItems = [
    {
      icon: <Home size={iconSize} color={theme.colors.text} />,
      label: "Home",
      route: "/(tabs)/",
    },
    {
      icon: <MapPin size={iconSize} color={theme.colors.text} />,
      label: "Report Issue",
      route: "/(tabs)/report",
    },
    {
      icon: <MapPin size={iconSize} color={theme.colors.text} />,
      label: "Issue Map",
      route: "/(tabs)/heatmap",
    },
    {
      icon: <Trophy size={iconSize} color={theme.colors.text} />,
      label: "Leaderboard",
      route: "/(tabs)/leaderboard",
    },
    {
      icon: <MessageSquare size={iconSize} color={theme.colors.text} />,
      label: "Community",
      route: "/(tabs)/community",
    },
    {
      icon: <User size={iconSize} color={theme.colors.text} />,
      label: "Profile",
      route: "/(tabs)/profile",
    },
  ]

  const utilityItems = [
    {
      icon: <Bell size={iconSize} color={theme.colors.text} />,
      label: "Notifications",
      route: "/notifications",
    },
    {
      icon: <Settings size={iconSize} color={theme.colors.text} />,
      label: "Settings",
      route: "/settings",
    },
    {
      icon: <HelpCircle size={iconSize} color={theme.colors.text} />,
      label: "Help & Support",
      route: "/(tabs)/contact",
    },
  ]

  const handleNavigation = (route: string) => {
    router.push(route as any)
    props.navigation.closeDrawer()
  }

  return (
    <SafeAreaView style={[styles.container, { backgroundColor: theme.colors.background }]}>
      <DrawerContentScrollView {...props} contentContainerStyle={styles.scrollView}>
        {/* Animated Header Section */}
        <Animated.View
          style={[
            styles.header,
            {
              borderBottomColor: theme.colors.border,
              backgroundColor: theme.colors.surface,
            },
            headerAnimatedStyle,
          ]}
        >
          <Image source={require("../../jan-connect-main/assets/images/icon.png")} style={styles.logo} />
          <Text style={[styles.appName, { color: theme.colors.text }]}>जनConnect</Text>
          <Text style={[styles.tagline, { color: theme.colors.textMuted }]}>Connecting Communities</Text>
        </Animated.View>

        {/* Navigation Items */}
        <View style={styles.section}>
          <Text style={[styles.sectionTitle, { color: theme.colors.textMuted }]}>NAVIGATION</Text>
          {navigationItems.map((item, index) => (
            <AnimatedDrawerItem
              key={index}
              icon={item.icon}
              label={item.label}
              onPress={() => handleNavigation(item.route)}
              index={index}
              isVisible={isVisible}
            />
          ))}
        </View>

        {/* Utility Items */}
        <View style={styles.section}>
          <Text style={[styles.sectionTitle, { color: theme.colors.textMuted }]}>UTILITIES</Text>
          {utilityItems.map((item, index) => (
            <AnimatedDrawerItem
              key={index + navigationItems.length}
              icon={item.icon}
              label={item.label}
              onPress={() => handleNavigation(item.route)}
              index={index + navigationItems.length}
              isVisible={isVisible}
            />
          ))}
        </View>

        {/* Animated Dark Mode Toggle */}
        <View style={styles.section}>
          <Animated.View
            style={[
              styles.darkModeToggle,
              { backgroundColor: theme.colors.surface },
              useAnimatedStyle(() => ({
                transform: [{ translateX: withSpring(isVisible ? 0 : -50) }],
                opacity: withTiming(isVisible ? 1 : 0, { duration: 400, delay: 400 }),
              })),
            ]}
          >
            <View style={styles.darkModeLeft}>
              {isDark ? (
                <Moon size={iconSize} color={theme.colors.text} />
              ) : (
                <Sun size={iconSize} color={theme.colors.text} />
              )}
              <Text style={[styles.darkModeText, { color: theme.colors.text }]}>Dark Mode</Text>
            </View>
            <Switch
              value={isDark}
              onValueChange={toggleTheme}
              trackColor={{ false: theme.colors.border, true: theme.colors.primary }}
              thumbColor={isDark ? "#FFFFFF" : "#F3F4F6"}
            />
          </Animated.View>
        </View>
      </DrawerContentScrollView>

      {/* Animated Footer */}
      <Animated.View
        style={[
          styles.footer,
          { borderTopColor: theme.colors.border },
          useAnimatedStyle(() => ({
            transform: [{ translateY: withSpring(isVisible ? 0 : 50) }],
            opacity: withTiming(isVisible ? 1 : 0, { duration: 400, delay: 500 }),
          })),
        ]}
      >
        <TouchableOpacity style={[styles.logoutButton, { backgroundColor: theme.colors.surface }]} activeOpacity={0.7}>
          <LogOut size={iconSize} color={theme.colors.error} />
          <Text style={[styles.logoutText, { color: theme.colors.error }]}>Sign Out</Text>
        </TouchableOpacity>
      </Animated.View>
    </SafeAreaView>
  )
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  scrollView: {
    flexGrow: 1,
  },
  header: {
    padding: 20,
    borderBottomWidth: 1,
    alignItems: "center",
  },
  logo: {
    width: 60,
    height: 60,
    borderRadius: 30,
    marginBottom: 12,
  },
  appName: {
    fontSize: 20,
    fontWeight: "700",
    marginBottom: 4,
  },
  tagline: {
    fontSize: 14,
    textAlign: "center",
  },
  section: {
    paddingVertical: 16,
  },
  sectionTitle: {
    fontSize: 12,
    fontWeight: "600",
    marginHorizontal: 20,
    marginBottom: 12,
    letterSpacing: 0.5,
  },
  drawerItem: {
    flexDirection: "row",
    alignItems: "center",
    paddingVertical: 12,
    paddingHorizontal: 20,
    marginHorizontal: 8,
    borderRadius: 12,
  },
  drawerItemIcon: {
    marginRight: 16,
    width: 24,
    alignItems: "center",
  },
  drawerItemText: {
    fontSize: 16,
    fontWeight: "500",
    flex: 1,
  },
  darkModeToggle: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    paddingVertical: 12,
    paddingHorizontal: 20,
    marginHorizontal: 8,
    borderRadius: 12,
  },
  darkModeLeft: {
    flexDirection: "row",
    alignItems: "center",
  },
  darkModeText: {
    fontSize: 16,
    fontWeight: "500",
    marginLeft: 16,
  },
  footer: {
    borderTopWidth: 1,
    padding: 20,
  },
  logoutButton: {
    flexDirection: "row",
    alignItems: "center",
    paddingVertical: 12,
    paddingHorizontal: 16,
    borderRadius: 12,
  },
  logoutText: {
    fontSize: 16,
    fontWeight: "500",
    marginLeft: 12,
  },
})
