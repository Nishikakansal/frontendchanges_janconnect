"use client"

import React from "react"
import { View, Text, TouchableOpacity, StyleSheet, SafeAreaView, Image, Switch } from "react-native"
import { DrawerContentScrollView } from "@react-navigation/drawer"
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
import { useColorScheme } from "react-native"

interface DrawerItemProps {
  icon: React.ReactNode
  label: string
  onPress: () => void
  isDark?: boolean
}

const DrawerItem: React.FC<DrawerItemProps> = ({ icon, label, onPress, isDark }) => (
  <TouchableOpacity style={[styles.drawerItem, isDark && styles.drawerItemDark]} onPress={onPress} activeOpacity={0.7}>
    <View style={styles.drawerItemIcon}>{icon}</View>
    <Text style={[styles.drawerItemText, isDark && styles.drawerItemTextDark]}>{label}</Text>
  </TouchableOpacity>
)

export default function DrawerContent(props: any) {
  const router = useRouter()
  const colorScheme = useColorScheme()
  const isDark = colorScheme === "dark"
  const [darkMode, setDarkMode] = React.useState(isDark)

  const iconColor = isDark ? "#FFFFFF" : "#374151"
  const iconSize = 22

  const navigationItems = [
    {
      icon: <Home size={iconSize} color={iconColor} />,
      label: "Home",
      route: "/(tabs)/",
    },
    {
      icon: <MapPin size={iconSize} color={iconColor} />,
      label: "Report Issue",
      route: "/(tabs)/report",
    },
    {
      icon: <MapPin size={iconSize} color={iconColor} />,
      label: "Issue Map",
      route: "/(tabs)/heatmap",
    },
    {
      icon: <Trophy size={iconSize} color={iconColor} />,
      label: "Leaderboard",
      route: "/(tabs)/leaderboard",
    },
    {
      icon: <MessageSquare size={iconSize} color={iconColor} />,
      label: "Community",
      route: "/(tabs)/community",
    },
    {
      icon: <User size={iconSize} color={iconColor} />,
      label: "Profile",
      route: "/(tabs)/profile",
    },
  ]

  const utilityItems = [
    {
      icon: <Bell size={iconSize} color={iconColor} />,
      label: "Notifications",
      route: "/notifications",
    },
    {
      icon: <Settings size={iconSize} color={iconColor} />,
      label: "Settings",
      route: "/settings",
    },
    {
      icon: <HelpCircle size={iconSize} color={iconColor} />,
      label: "Help & Support",
      route: "/(tabs)/contact",
    },
  ]

  const toggleDarkMode = () => {
    setDarkMode(!darkMode)
    // Here you would implement your dark mode logic
  }

  return (
    <SafeAreaView style={[styles.container, isDark && styles.containerDark]}>
      <DrawerContentScrollView {...props} contentContainerStyle={styles.scrollView}>
        {/* Header Section */}
        <View style={[styles.header, isDark && styles.headerDark]}>
          <Image source={require("../../jan-connect-main/assets/images/icon.png")} style={styles.logo} />
          <Text style={[styles.appName, isDark && styles.appNameDark]}>जनConnect</Text>
          <Text style={[styles.tagline, isDark && styles.taglineDark]}>Connecting Communities</Text>
        </View>

        {/* Navigation Items */}
        <View style={styles.section}>
          <Text style={[styles.sectionTitle, isDark && styles.sectionTitleDark]}>NAVIGATION</Text>
          {navigationItems.map((item, index) => (
            <DrawerItem
              key={index}
              icon={item.icon}
              label={item.label}
              onPress={() => {
                router.push(item.route as any)
                props.navigation.closeDrawer()
              }}
              isDark={isDark}
            />
          ))}
        </View>

        {/* Utility Items */}
        <View style={styles.section}>
          <Text style={[styles.sectionTitle, isDark && styles.sectionTitleDark]}>UTILITIES</Text>
          {utilityItems.map((item, index) => (
            <DrawerItem
              key={index}
              icon={item.icon}
              label={item.label}
              onPress={() => {
                router.push(item.route as any)
                props.navigation.closeDrawer()
              }}
              isDark={isDark}
            />
          ))}
        </View>

        {/* Dark Mode Toggle */}
        <View style={styles.section}>
          <View style={[styles.darkModeToggle, isDark && styles.darkModeToggleDark]}>
            <View style={styles.darkModeLeft}>
              {darkMode ? <Moon size={iconSize} color={iconColor} /> : <Sun size={iconSize} color={iconColor} />}
              <Text style={[styles.darkModeText, isDark && styles.darkModeTextDark]}>Dark Mode</Text>
            </View>
            <Switch
              value={darkMode}
              onValueChange={toggleDarkMode}
              trackColor={{ false: "#E5E7EB", true: "#3B82F6" }}
              thumbColor={darkMode ? "#FFFFFF" : "#F3F4F6"}
            />
          </View>
        </View>
      </DrawerContentScrollView>

      {/* Footer */}
      <View style={[styles.footer, isDark && styles.footerDark]}>
        <TouchableOpacity style={[styles.logoutButton, isDark && styles.logoutButtonDark]} activeOpacity={0.7}>
          <LogOut size={iconSize} color="#EF4444" />
          <Text style={styles.logoutText}>Sign Out</Text>
        </TouchableOpacity>
      </View>
    </SafeAreaView>
  )
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: "#FFFFFF",
  },
  containerDark: {
    backgroundColor: "#111827",
  },
  scrollView: {
    flexGrow: 1,
  },
  header: {
    padding: 20,
    borderBottomWidth: 1,
    borderBottomColor: "#E5E7EB",
    alignItems: "center",
    backgroundColor: "#F9FAFB",
  },
  headerDark: {
    borderBottomColor: "#374151",
    backgroundColor: "#1F2937",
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
    color: "#111827",
    marginBottom: 4,
  },
  appNameDark: {
    color: "#FFFFFF",
  },
  tagline: {
    fontSize: 14,
    color: "#6B7280",
    textAlign: "center",
  },
  taglineDark: {
    color: "#9CA3AF",
  },
  section: {
    paddingVertical: 16,
  },
  sectionTitle: {
    fontSize: 12,
    fontWeight: "600",
    color: "#6B7280",
    marginHorizontal: 20,
    marginBottom: 12,
    letterSpacing: 0.5,
  },
  sectionTitleDark: {
    color: "#9CA3AF",
  },
  drawerItem: {
    flexDirection: "row",
    alignItems: "center",
    paddingVertical: 12,
    paddingHorizontal: 20,
    marginHorizontal: 8,
    borderRadius: 12,
    backgroundColor: "transparent",
  },
  drawerItemDark: {
    backgroundColor: "transparent",
  },
  drawerItemIcon: {
    marginRight: 16,
    width: 24,
    alignItems: "center",
  },
  drawerItemText: {
    fontSize: 16,
    fontWeight: "500",
    color: "#374151",
    flex: 1,
  },
  drawerItemTextDark: {
    color: "#F3F4F6",
  },
  darkModeToggle: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    paddingVertical: 12,
    paddingHorizontal: 20,
    marginHorizontal: 8,
    borderRadius: 12,
    backgroundColor: "#F9FAFB",
  },
  darkModeToggleDark: {
    backgroundColor: "#1F2937",
  },
  darkModeLeft: {
    flexDirection: "row",
    alignItems: "center",
  },
  darkModeText: {
    fontSize: 16,
    fontWeight: "500",
    color: "#374151",
    marginLeft: 16,
  },
  darkModeTextDark: {
    color: "#F3F4F6",
  },
  footer: {
    borderTopWidth: 1,
    borderTopColor: "#E5E7EB",
    padding: 20,
  },
  footerDark: {
    borderTopColor: "#374151",
  },
  logoutButton: {
    flexDirection: "row",
    alignItems: "center",
    paddingVertical: 12,
    paddingHorizontal: 16,
    borderRadius: 12,
    backgroundColor: "#FEF2F2",
  },
  logoutButtonDark: {
    backgroundColor: "#1F2937",
  },
  logoutText: {
    fontSize: 16,
    fontWeight: "500",
    color: "#EF4444",
    marginLeft: 12,
  },
})
