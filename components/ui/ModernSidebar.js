import { View, Text, TouchableOpacity, StyleSheet, ScrollView, Animated } from "react-native"
import { Home, MessageSquare, MapPin, User, Settings, LogOut, X } from "lucide-react-native"
import { LinearGradient } from "expo-linear-gradient"
import { useRouter } from "expo-router"
import { useState, useEffect, useRef } from "react"
import { getCurrentUser, getUserProfile, signOut } from "../../lib/supabase"

export default function ModernSidebar({ visible, onClose }) {
  const router = useRouter()
  const [user, setUser] = useState(null)
  const [profile, setProfile] = useState(null)
  const slideAnim = useRef(new Animated.Value(-300)).current
  const overlayAnim = useRef(new Animated.Value(0)).current

  useEffect(() => {
    loadUserData()
  }, [])

  useEffect(() => {
    if (visible) {
      Animated.parallel([
        Animated.timing(slideAnim, {
          toValue: 0,
          duration: 300,
          useNativeDriver: true,
        }),
        Animated.timing(overlayAnim, {
          toValue: 1,
          duration: 300,
          useNativeDriver: true,
        }),
      ]).start()
    } else {
      Animated.parallel([
        Animated.timing(slideAnim, {
          toValue: -300,
          duration: 250,
          useNativeDriver: true,
        }),
        Animated.timing(overlayAnim, {
          toValue: 0,
          duration: 250,
          useNativeDriver: true,
        }),
      ]).start()
    }
  }, [visible])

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

  const menuItems = [
    { icon: Home, label: "Home", route: "/(tabs)", color: "#3B82F6" },
    { icon: MessageSquare, label: "Community", route: "/(tabs)/community", color: "#8B5CF6" },
    { icon: MapPin, label: "Report Issue", route: "/(tabs)/report", color: "#10B981" },
    { icon: User, label: "Profile", route: "/(tabs)/profile", color: "#F59E0B" },
    { icon: Settings, label: "Settings", route: "/settings", color: "#6B7280" },
  ]

  const handleNavigation = (route) => {
    router.push(route)
    onClose()
  }

  const handleLogout = async () => {
    try {
      await signOut()
      router.replace('/auth')
      onClose()
    } catch (error) {
      console.error('Logout error:', error)
    }
  }

  if (!visible) return null

  return (
    <View style={styles.container}>
      <Animated.View 
        style={[
          styles.overlay,
          {
            opacity: overlayAnim,
          }
        ]}
      >
        <TouchableOpacity 
          style={styles.overlayTouch} 
          onPress={onClose}
          activeOpacity={1}
        />
      </Animated.View>

      <Animated.View
        style={[
          styles.sidebar,
          {
            transform: [{ translateX: slideAnim }],
          }
        ]}
      >
        <LinearGradient
          colors={['rgba(59, 130, 246, 0.95)', 'rgba(30, 64, 175, 0.95)']}
          style={styles.sidebarGradient}
        >
          {/* Header */}
          <View style={styles.sidebarHeader}>
            <TouchableOpacity style={styles.closeButton} onPress={onClose}>
              <X size={24} color="#FFFFFF" />
            </TouchableOpacity>
            
            <View style={styles.userSection}>
              <View style={styles.userAvatar}>
                <Text style={styles.userAvatarText}>{getUserInitials()}</Text>
              </View>
              <Text style={styles.userName}>
                {profile?.full_name || profile?.first_name || 'User'}
              </Text>
              <Text style={styles.userEmail}>{user?.email}</Text>
            </View>
          </View>

          {/* Navigation */}
          <ScrollView style={styles.navigation} showsVerticalScrollIndicator={false}>
            {menuItems.map((item, index) => {
              const IconComponent = item.icon
              return (
                <TouchableOpacity
                  key={index}
                  style={styles.navItem}
                  onPress={() => handleNavigation(item.route)}
                  activeOpacity={0.7}
                >
                  <View style={[styles.navIcon, { backgroundColor: item.color + '20' }]}>
                    <IconComponent size={20} color={item.color} />
                  </View>
                  <Text style={styles.navLabel}>{item.label}</Text>
                </TouchableOpacity>
              )
            })}
          </ScrollView>

          {/* Footer */}
          <View style={styles.sidebarFooter}>
            <TouchableOpacity style={styles.logoutButton} onPress={handleLogout}>
              <LogOut size={20} color="#EF4444" />
              <Text style={styles.logoutText}>Sign Out</Text>
            </TouchableOpacity>
          </View>
        </LinearGradient>
      </Animated.View>
    </View>
  )
}

const styles = StyleSheet.create({
  container: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
    zIndex: 1000,
  },
  overlay: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
    backgroundColor: 'rgba(0, 0, 0, 0.5)',
  },
  overlayTouch: {
    flex: 1,
  },
  sidebar: {
    position: 'absolute',
    top: 0,
    left: 0,
    bottom: 0,
    width: 280,
  },
  sidebarGradient: {
    flex: 1,
    paddingTop: 50,
  },
  sidebarHeader: {
    paddingHorizontal: 20,
    paddingBottom: 30,
  },
  closeButton: {
    alignSelf: 'flex-end',
    padding: 8,
    borderRadius: 12,
    backgroundColor: 'rgba(255, 255, 255, 0.1)',
    marginBottom: 20,
  },
  userSection: {
    alignItems: 'center',
  },
  userAvatar: {
    width: 64,
    height: 64,
    borderRadius: 32,
    backgroundColor: 'rgba(255, 255, 255, 0.2)',
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: 12,
    borderWidth: 3,
    borderColor: 'rgba(255, 255, 255, 0.3)',
  },
  userAvatarText: {
    color: '#FFFFFF',
    fontSize: 24,
    fontWeight: '700',
  },
  userName: {
    color: '#FFFFFF',
    fontSize: 18,
    fontWeight: '700',
    marginBottom: 4,
  },
  userEmail: {
    color: 'rgba(255, 255, 255, 0.8)',
    fontSize: 14,
  },
  navigation: {
    flex: 1,
    paddingHorizontal: 20,
  },
  navItem: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: 16,
    paddingHorizontal: 16,
    borderRadius: 16,
    marginBottom: 8,
    backgroundColor: 'rgba(255, 255, 255, 0.1)',
  },
  navIcon: {
    width: 40,
    height: 40,
    borderRadius: 20,
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: 16,
  },
  navLabel: {
    color: '#FFFFFF',
    fontSize: 16,
    fontWeight: '600',
  },
  sidebarFooter: {
    paddingHorizontal: 20,
    paddingBottom: 30,
  },
  logoutButton: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: 12,
    paddingHorizontal: 16,
    borderRadius: 12,
    backgroundColor: 'rgba(239, 68, 68, 0.2)',
    gap: 12,
  },
  logoutText: {
    color: '#EF4444',
    fontSize: 16,
    fontWeight: '600',
  },
})