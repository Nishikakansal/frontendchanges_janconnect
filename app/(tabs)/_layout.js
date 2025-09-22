// app/(tabs)/_layout.js
import { Tabs } from "expo-router"
import { Platform } from "react-native"
import { Home, MapPin, MessageSquare } from "lucide-react-native"
import { useTranslation } from "react-i18next"
import ModernNavbar from "../../components/navigation/ModernNavbar"
import ModernTabBar from "../../components/ui/ModernTabBar"

export default function TabLayout() {
  const { t } = useTranslation()

  return (
    <Tabs
      tabBar={(props) => <ModernTabBar {...props} />}
      screenOptions={{
        headerShown: true,
        header: ({ route, options, navigation }) => (
          <ModernNavbar
            title={options.headerTitle || options.title || route.name}
            showMenu={false}
            showNotifications={true}
            showProfile={true}
          />
        ),
      }}
    >
      <Tabs.Screen
        name="index"
        options={{
          title: t("navigation.home"),
          headerTitle: "Dashboard",
        }}
      />
      <Tabs.Screen
        name="community"
        options={{
          title: t("navigation.community"),
          headerTitle: "Community",
        }}
      />
      <Tabs.Screen
        name="report"
        options={{
          title: t("navigation.report"),
          headerTitle: "Report Issue",
        }}
      />
      
      {/* Hidden tabs - accessible via navigation but not shown in tab bar */}
      <Tabs.Screen
        name="heatmap"
        options={{
          title: t("navigation.heatmap"),
          headerTitle: "Issue Map",
          href: null, // Hide from tab bar
        }}
      />
      <Tabs.Screen
        name="leaderboard"
        options={{
          title: t("navigation.leaderboard"),
          headerTitle: "Leaderboard",
          href: null, // Hide from tab bar
        }}
      />
      <Tabs.Screen
        name="contact"
        options={{
          title: "Contact",
          headerTitle: "Contact Support",
          href: null, // Hide from tab bar
        }}
      />
      <Tabs.Screen
        name="feedback"
        options={{
          title: "Feedback",
          headerTitle: "Feedback",
          href: null, // Hide from tab bar
        }}
      />
      <Tabs.Screen
        name="profile"
        options={{
          title: "Profile",
          headerTitle: "My Profile",
          href: null, // Hide from tab bar
        }}
      />
    </Tabs>
  )
}