import { View, Text, TouchableOpacity, StyleSheet, SafeAreaView, StatusBar, Image } from "react-native"
import { Menu, Bell, User, Settings, LogOut } from "lucide-react-native"
import { LinearGradient } from "expo-linear-gradient"
import { BlurView } from "expo-blur"
import { useState, useEffect } from "react"
import { getCurrentUser, getUserProfile, signOut } from "../../lib/supabase"
import { useRouter } from "expo-router"

export default function ModernNavbar({ 
  title, 
  showMenu = false, 
  onMenuPress, 
  showNotifications = true, 
  showProfile = true,
  rightActions = []
}) {
  const router = useRouter()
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

  const handleLogout = async () => {
    try {
      await signOut()
      router.replace('/auth')
    } catch (error) {
      console.error('Logout error:', error)
    }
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
          colors={['#1E40AF', '#3B82F6', '#60A5FA']}
          start={{ x: 0, y: 0 }}
          end={{ x: 1, y: 0 }}
          style={styles.navbar}
        >
          <BlurView intensity={20} tint="dark" style={styles.navbarContent}>
            <View style={styles.leftSection}>
              {showMenu && (
                <TouchableOpacity 
                  style={styles.menuButton} 
                  onPress={onMenuPress}
                  activeOpacity={0.7}
                >
                  <Menu size={24} color="#FFFFFF" />
                </TouchableOpacity>
              )}
              
              <View style={styles.titleContainer}>
                <Text style={styles.title} numberOfLines={1}>
                  {title}
                </Text>
              </View>
            </View>

            <View style={styles.rightSection}>
              {rightActions.map((action, index) => (
                <TouchableOpacity
                  key={index}
                  style={styles.actionButton}
                  onPress={action.onPress}
                  activeOpacity={0.7}
                >
                  {action.icon}
                </TouchableOpacity>
              ))}

              {showNotifications && (
                <TouchableOpacity style={styles.actionButton} activeOpacity={0.7}>
                  <Bell size={20} color="#FFFFFF" />
                  <View style={styles.notificationBadge}>
                    <Text style={styles.notificationBadgeText}>3</Text>
                  </View>
                </TouchableOpacity>
              )}

              {showProfile && (
                <TouchableOpacity 
                  style={styles.profileButton} 
                  onPress={() => router.push('/(tabs)/profile')}
                  activeOpacity={0.7}
                >
                  <View style={styles.userAvatar}>
                    {profile?.avatar_url ? (
                      <Image source={{ uri: profile.avatar_url }} style={styles.avatarImage} />
                    ) : (
                      <Text style={styles.userAvatarText}>{getUserInitials()}</Text>
                    )}
                  </View>
                </TouchableOpacity>
              )}
            </View>
          </BlurView>
        </LinearGradient>
      </SafeAreaView>
    </>
  )
}

const styles = StyleSheet.create({
  safeArea: {
    backgroundColor: "#1E40AF",
  },
  navbar: {
    paddingHorizontal: 16,
    paddingVertical: 12,
    elevation: 8,
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.15,
    shadowRadius: 8,
  },
  navbarContent: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    borderRadius: 16,
    paddingHorizontal: 16,
    paddingVertical: 8,
  },
  leftSection: {
    flexDirection: "row",
    alignItems: "center",
    flex: 1,
  },
  menuButton: {
    padding: 8,
    borderRadius: 12,
    backgroundColor: "rgba(255, 255, 255, 0.1)",
    marginRight: 12,
  },
  titleContainer: {
    flex: 1,
  },
  title: {
    fontSize: 18,
    fontWeight: "700",
    color: "#FFFFFF",
  },
  rightSection: {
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
  profileButton: {
    padding: 4,
  },
  userAvatar: {
    width: 36,
    height: 36,
    borderRadius: 18,
    backgroundColor: "rgba(255, 255, 255, 0.2)",
    justifyContent: "center",
    alignItems: "center",
    borderWidth: 2,
    borderColor: "rgba(255, 255, 255, 0.3)",
  },
  avatarImage: {
    width: 32,
    height: 32,
    borderRadius: 16,
  },
  userAvatarText: {
    color: "#FFFFFF",
    fontSize: 14,
    fontWeight: "700",
  },
})