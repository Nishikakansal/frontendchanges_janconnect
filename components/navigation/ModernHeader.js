import { View, Text, TouchableOpacity, StyleSheet, SafeAreaView, StatusBar, Image } from "react-native"
import { Menu, Bell, User, Settings } from "lucide-react-native"
import { useColorScheme } from "react-native"
import { DrawerActions } from "@react-navigation/native"
import { LinearGradient } from "expo-linear-gradient"
import { useState, useEffect } from "react"
import { getCurrentUser, getUserProfile } from "../../lib/supabase"

export default function ModernHeader({ title, navigation, showNotifications = true, showDrawer = false }) {
  const colorScheme = useColorScheme()
  const isDark = colorScheme === "dark"
  const [user, setUser] = useState(null)
  const [profile, setProfile] = useState(null)

  useEffect(() => {
    loadUserData()
  }, [])

  const loadUserData = async () => {
    try {
      const { user: currentUser } = await getCurrentUser()
      if (currentUser) {
        setUser(currentUser)
        const { data: profileData } = await getUserProfile(currentUser.id)
        setProfile(profileData)
      }
    } catch (error) {
      console.error('Error loading user data:', error)
    }
  }

  const openDrawer = () => {
    navigation.dispatch(DrawerActions.openDrawer())
  }

  const getUserInitials = () => {
    if (profile?.full_name) {
      return profile.full_name.split(' ').map(n => n[0]).join('').toUpperCase()
    }
    if (profile?.first_name) {
      return profile.first_name[0].toUpperCase()
    }
    if (user?.email) {
      return user.email[0].toUpperCase()
    }
    return 'U'
  }

  return (
    <>
      <StatusBar
        barStyle="light-content"
        backgroundColor="#1E40AF"
        translucent={false}
      />
      <SafeAreaView style={styles.safeArea}>
        <LinearGradient
          colors={['#1E40AF', '#3B82F6']}
          start={{ x: 0, y: 0 }}
          end={{ x: 1, y: 0 }}
          style={styles.header}
        >
          <View style={styles.headerContent}>
            {showDrawer && (
              <TouchableOpacity onPress={openDrawer} style={styles.menuButton} activeOpacity={0.7}>
                <Menu size={24} color="#FFFFFF" />
              </TouchableOpacity>
            )}

            <View style={styles.titleContainer}>
              <Text style={styles.title} numberOfLines={1}>
                {title}
              </Text>
            </View>

            <View style={styles.rightActions}>
              {showNotifications && (
                <TouchableOpacity style={styles.actionButton} activeOpacity={0.7}>
                  <Bell size={20} color="#FFFFFF" />
                  <View style={styles.notificationBadge}>
                    <Text style={styles.notificationBadgeText}>3</Text>
                  </View>
                </TouchableOpacity>
              )}

              <TouchableOpacity style={styles.userButton} activeOpacity={0.7}>
                <View style={styles.userAvatar}>
                  <Text style={styles.userAvatarText}>{getUserInitials()}</Text>
                </View>
              </TouchableOpacity>
            </View>
          </View>
        </LinearGradient>
      </SafeAreaView>
    </>
  )
}

const styles = StyleSheet.create({
  safeArea: {
    backgroundColor: "#1E40AF",
  },
  header: {
    paddingHorizontal: 16,
    paddingVertical: 12,
    elevation: 8,
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.15,
    shadowRadius: 8,
  },
  headerContent: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
  },
  menuButton: {
    padding: 8,
    borderRadius: 12,
    backgroundColor: "rgba(255, 255, 255, 0.1)",
  },
  titleContainer: {
    flex: 1,
    alignItems: "center",
    marginHorizontal: 16,
  },
  title: {
    fontSize: 18,
    fontWeight: "700",
    color: "#FFFFFF",
    textAlign: "center",
  },
  rightActions: {
    flexDirection: "row",
    alignItems: "center",
    gap: 8,
  },
  actionButton: {
    padding: 8,
    borderRadius: 12,
    backgroundColor: "rgba(255, 255, 255, 0.1)",
    position: "relative",
  },
  notificationBadge: {
    position: "absolute",
    top: 2,
    right: 2,
    backgroundColor: "#EF4444",
    borderRadius: 8,
    minWidth: 16,
    height: 16,
    alignItems: "center",
    justifyContent: "center",
    borderWidth: 2,
    borderColor: "#1E40AF",
  },
  notificationBadgeText: {
    color: "#FFFFFF",
    fontSize: 10,
    fontWeight: "700",
  },
  userButton: {
    padding: 4,
  },
  userAvatar: {
    width: 32,
    height: 32,
    borderRadius: 16,
    backgroundColor: "rgba(255, 255, 255, 0.2)",
    justifyContent: "center",
    alignItems: "center",
    borderWidth: 2,
    borderColor: "rgba(255, 255, 255, 0.3)",
  },
  userAvatarText: {
    color: "#FFFFFF",
    fontSize: 12,
    fontWeight: "700",
  },
})