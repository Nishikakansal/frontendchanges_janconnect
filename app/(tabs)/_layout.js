// app/(tabs)/_layout.js
import { Tabs } from "expo-router"
import { Platform } from "react-native"
import { Home, MapPin, User, Trophy, MessageSquare, Phone, MessageCircle } from "lucide-react-native"
import { useTranslation } from "react-i18next"
import { useNavigation } from "@react-navigation/native"
import CustomHeader from "../../components/navigation/CustomHeader"
export default function TabLayout() {
  const { t } = useTranslation()
  const navigation = useNavigation()

  return (
    <Tabs
      screenOptions={{
        headerShown: true,
        header: ({ route, options }) => (
          <CustomHeader title={options.headerTitle || options.title || route.name} navigation={navigation} />
        ),
        tabBarActiveTintColor: "#3B82F6",
        tabBarInactiveTintColor: "#6B7280",
        tabBarStyle: {
          backgroundColor: "#FFFFFF",
          borderTopWidth: 1,
          borderTopColor: "#E5E7EB",
          paddingBottom: Platform.OS === "ios" ? 20 : 8,
          height: Platform.OS === "ios" ? 88 : 68,
          elevation: 12,
          shadowColor: "#000",
          shadowOffset: { width: 0, height: -4 },
          shadowOpacity: 0.15,
          shadowRadius: 8,
          borderTopLeftRadius: 20,
          borderTopRightRadius: 20,
        },
        tabBarLabelStyle: {
          fontSize: 12,
          fontWeight: "600",
          marginTop: Platform.OS === "ios" ? -2 : 2,
        },
        tabBarItemStyle: {
          paddingVertical: 4,
        },
      }}
    >
      <Tabs.Screen
        name="index"
        options={{
          title: t("navigation.home"),
          headerTitle: "Dashboard",
          tabBarIcon: ({ size, color }) => <Home size={size} color={color} />,
        }}
      />
      <Tabs.Screen
        name="report"
        options={{
          title: t("navigation.report"),
          headerTitle: "Report Issue",
          tabBarIcon: ({ size, color }) => <MapPin size={size} color={color} />,
        }}
      />
      <Tabs.Screen
        name="heatmap"
        options={{
          title: t("navigation.heatmap"),
          headerTitle: "Issue Map",
          tabBarIcon: ({ size, color }) => <MapPin size={size} color={color} />,
        }}
      />
      <Tabs.Screen
        name="leaderboard"
        options={{
          title: t("navigation.leaderboard"),
          headerTitle: "Leaderboard",
          tabBarIcon: ({ size, color }) => <Trophy size={size} color={color} />,
        }}
      />
      <Tabs.Screen
        name="community"
        options={{
          title: t("navigation.community"),
          headerTitle: "Community",
          tabBarIcon: ({ size, color }) => <MessageSquare size={size} color={color} />,
        }}
      />
      <Tabs.Screen
        name="contact"
        options={{
          title: "Contact",
          headerTitle: "Contact Support",
          tabBarIcon: ({ size, color }) => <Phone size={size} color={color} />,
        }}
      />
      <Tabs.Screen
        name="feedback"
        options={{
          title: "Feedback",
          headerTitle: "Feedback",
          tabBarIcon: ({ size, color }) => <MessageCircle size={size} color={color} />,
        }}
      />
      <Tabs.Screen
        name="profile"
        options={{
          title: "Profile",
          headerTitle: "My Profile",
          tabBarIcon: ({ size, color }) => <User size={size} color={color} />,
        }}
      />
    </Tabs>
  )
}