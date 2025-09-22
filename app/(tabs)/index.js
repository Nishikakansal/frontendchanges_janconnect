import { useState, useEffect } from "react"
import { View, Text, StyleSheet, TouchableOpacity, Dimensions, RefreshControl, Alert, Image } from "react-native"
import { LinearGradient } from "expo-linear-gradient"
import {
  Bell,
  MapPin,
  Users,
  TrendingUp,
  CircleCheck as CheckCircle,
  Trophy,
  MessageSquare,
  Star,
  Activity,
  Zap,
  Target,
  Award,
  ChevronLeft,
  ChevronRight,
} from "lucide-react-native"
import {
  getCurrentUser,
  getUserProfile,
  getIssues,
  getPosts,
  getTenders,
  getUserBids,
  getUserNotifications,
  getLeaderboard,
} from "../../lib/supabase"
import { useTranslation } from "react-i18next"
import { useRouter } from "expo-router"
import { ThemedView, ThemedText, ThemedScrollView, ThemedSafeArea } from "../../components/ui/ThemedComponents"
import { ModernCard, CardContent } from "../../components/ui/ModernCard"
import ModernBadge from "../../components/ui/ModernBadge"
import Animated, {
  useSharedValue,
  useAnimatedStyle,
  withSpring,
  withTiming,
  interpolate,
} from "react-native-reanimated"
import { useTheme } from "../../contexts/ThemeContext"

const { width } = Dimensions.get("window")

export default function HomeScreen() {
  const { t } = useTranslation()
  const router = useRouter()
  const { theme, isDark } = useTheme()
  const [user, setUser] = useState(null)
  const [profile, setProfile] = useState(null)
  const [loading, setLoading] = useState(true)
  const [refreshing, setRefreshing] = useState(false)
  const [notifications, setNotifications] = useState([])
  const [currentImageIndex, setCurrentImageIndex] = useState(0)
  const [stats, setStats] = useState({
    totalIssues: 0,
    resolvedIssues: 0,
    pendingIssues: 0,
    myIssues: 0,
    communityPosts: 0,
    activeTenders: 0,
    myBids: 0,
    points: 0,
    rank: "-",
    responseTime: "0 days",
  })
  const [recentActivity, setRecentActivity] = useState([])

  const fadeAnim = useSharedValue(0)
  const slideAnim = useSharedValue(50)

  // Photo carousel data
  const carouselImages = [
    {
      id: 1,
      url: "https://images.unsplash.com/photo-1477959858617-67f85cf4f1df?w=400&h=200&fit=crop&crop=center",
      title: "Smart City Initiative",
      desc: "Building tomorrow",
    },
    {
      id: 2,
      url: "https://images.unsplash.com/photo-1519389950473-47ba0277781c?w=400&h=200&fit=crop&crop=center",
      title: "Community Progress",
      desc: "Together we grow",
    },
    {
      id: 3,
      url: "https://images.unsplash.com/photo-1516321318423-f06f85e504b3?w=400&h=200&fit=crop&crop=center",
      title: "Infrastructure Growth",
      desc: "Modern solutions",
    },
    {
      id: 4,
      url: "https://images.unsplash.com/photo-1486406146926-c627a92ad1ab?w=400&h=200&fit=crop&crop=center",
      title: "Urban Development",
      desc: "Future ready",
    },
  ]

  useEffect(() => {
    loadData()
    fadeAnim.value = withTiming(1, { duration: 800 })
    slideAnim.value = withSpring(0, { damping: 15, stiffness: 100 })

    const interval = setInterval(() => {
      setCurrentImageIndex((prev) => (prev + 1) % carouselImages.length)
    }, 4000)
    return () => clearInterval(interval)
  }, [])

  const animatedHeaderStyle = useAnimatedStyle(() => ({
    opacity: fadeAnim.value,
    transform: [{ translateY: slideAnim.value }],
  }))

  const animatedCardStyle = useAnimatedStyle(() => ({
    opacity: interpolate(fadeAnim.value, [0, 1], [0, 1]),
    transform: [
      {
        scale: interpolate(fadeAnim.value, [0, 1], [0.9, 1]),
      },
    ],
  }))

  const loadData = async () => {
    try {
      setLoading(true)

      const { user: currentUser, error: userError } = await getCurrentUser()
      if (userError) throw userError
      if (!currentUser) throw new Error("User not signed in")
      setUser(currentUser)

      const { data: profileData, error: profileError } = await getUserProfile(currentUser.id)
      if (profileError) throw profileError
      setProfile(profileData)

      await Promise.all([
        loadIssuesData(currentUser.id),
        loadCommunityData(),
        loadTendersData(currentUser.id, profileData?.user_type),
        loadNotifications(currentUser.id),
        loadLeaderboardStats(currentUser.id),
      ])
    } catch (error) {
      console.error("Error loading data:", error)
      Alert.alert("Error", "Failed to load dashboard data")
    } finally {
      setLoading(false)
    }
  }

  const loadLeaderboardStats = async (userId) => {
    try {
      const { data: leaderboardData, error } = await getLeaderboard("month")
      if (error) throw error

      const sorted = (leaderboardData || []).sort((a, b) => (b.total_score ?? 0) - (a.total_score ?? 0))
      const currentUserStats = sorted.find((u) => u.id === userId) || {}
      const rank = sorted.findIndex((u) => u.id === userId) + 1 || "-"
      const points = currentUserStats.total_score || 0
      const myIssues = currentUserStats.issues_reported || 0

      setStats((prev) => ({ ...prev, points, rank, myIssues }))
    } catch (error) {
      console.error("Error loading leaderboard stats:", error)
    }
  }

  const loadIssuesData = async (userId) => {
    try {
      const { data: allIssues, error } = await getIssues()
      if (error) throw error

      const totalIssues = allIssues?.length || 0
      const resolvedIssues = allIssues?.filter((i) => i.status === "resolved").length || 0
      const pendingIssues = allIssues?.filter((i) => i.status === "pending").length || 0

      const resolvedWithDates = allIssues?.filter((i) => i.status === "resolved" && i.resolved_at && i.created_at) || []
      let avgResponseTime = "0 days"
      if (resolvedWithDates.length > 0) {
        const totalDays = resolvedWithDates.reduce((sum, issue) => {
          const created = new Date(issue.created_at)
          const resolved = new Date(issue.resolved_at)
          return sum + Math.ceil((resolved - created) / (1000 * 60 * 60 * 24))
        }, 0)
        avgResponseTime = `${Math.round(totalDays / resolvedWithDates.length)} days`
      }

      setStats((prev) => ({
        ...prev,
        totalIssues,
        resolvedIssues,
        pendingIssues,
        responseTime: avgResponseTime,
      }))

      const recentIssues =
        allIssues?.slice(0, 5).map((issue) => ({
          id: issue.id,
          type: "issue",
          title: issue.title,
          status: issue.status,
          time: getTimeAgo(issue.created_at),
          icon: getIssueIcon(issue.category),
          color: getStatusColor(issue.status),
        })) || []
      setRecentActivity((prev) => [...prev, ...recentIssues])
    } catch (error) {
      console.error("Error loading issues data:", error)
    }
  }

  const loadCommunityData = async () => {
    try {
      const { data: posts, error } = await getPosts()
      if (error) throw error
      setStats((prev) => ({ ...prev, communityPosts: posts?.length || 0 }))

      const recentPosts =
        posts?.slice(0, 3).map((post) => ({
          id: post.id,
          type: "post",
          title: post.content.substring(0, 50) + "...",
          status: "active",
          time: getTimeAgo(post.created_at),
          icon: "💬",
          color: "#7C3AED",
        })) || []
      setRecentActivity((prev) => [...prev, ...recentPosts])
    } catch (error) {
      console.error("Error loading community data:", error)
    }
  }

  const loadTendersData = async (userId, userType) => {
    try {
      const { data: tenders, error } = await getTenders()
      if (error) throw error

      setStats((prev) => ({ ...prev, activeTenders: tenders?.filter((t) => t.status === "available").length || 0 }))

      if (userType === "tender") {
        const { data: bids, error: bidsError } = await getUserBids()
        if (!bidsError) {
          const activeBids = bids?.filter((b) => b.status === "submitted").length || 0
          const wonBids = bids?.filter((b) => b.status === "accepted").length || 0
          setStats((prev) => ({
            ...prev,
            myBids: activeBids,
            wonContracts: wonBids,
          }))
        }
      }
    } catch (error) {
      console.error("Error loading tenders data:", error)
    }
  }

  const loadNotifications = async (userId) => {
    try {
      const { data, error } = await getUserNotifications()
      if (error) throw error
      setNotifications(data || [])
    } catch (error) {
      console.error("Error loading notifications:", error)
    }
  }

  const getTimeAgo = (dateString) => {
    const now = new Date()
    const date = new Date(dateString)
    const diffInHours = Math.floor((now - date) / (1000 * 60 * 60))
    if (diffInHours < 1) return "now"
    if (diffInHours < 24) return `${diffInHours}h`
    const diffInDays = Math.floor(diffInHours / 24)
    if (diffInDays < 7) return `${diffInDays}d`
    return `${Math.floor(diffInDays / 7)}w`
  }

  const getIssueIcon = (category) => {
    const icons = { roads: "🛣️", utilities: "⚡", environment: "🌱", safety: "🚨", parks: "🌳", other: "📋" }
    return icons[category] || "📋"
  }

  const getStatusColor = (status) => {
    const colors = {
      pending: "#F59E0B",
      acknowledged: "#3B82F6",
      in_progress: "#8B5CF6",
      resolved: "#10B981",
      closed: "#6B7280",
      rejected: "#EF4444",
    }
    return colors[status] || "#6B7280"
  }

  const getStatusVariant = (status) => {
    switch (status) {
      case "resolved":
        return "success"
      case "pending":
        return "warning"
      case "rejected":
        return "error"
      case "active":
        return "info"
      default:
        return "default"
    }
  }

  const unreadNotifications = notifications.filter((n) => !n.is_read).length

  const nextImage = () => {
    setCurrentImageIndex((prev) => (prev + 1) % carouselImages.length)
  }

  const prevImage = () => {
    setCurrentImageIndex((prev) => (prev - 1 + carouselImages.length) % carouselImages.length)
  }

  const onRefresh = async () => {
    setRefreshing(true)
    await loadData()
    setRefreshing(false)
  }

  if (loading) {
    return (
      <ThemedView style={styles.loadingContainer}>
        <View style={[styles.loadingSpinner, { backgroundColor: theme.colors.card }]}>
          <Activity size={24} color={theme.colors.primary} />
        </View>
        <ThemedText style={styles.loadingText}>Loading...</ThemedText>
      </ThemedView>
    )
  }

  return (
    <ThemedSafeArea>
      <ThemedScrollView
        style={styles.scrollView}
        showsVerticalScrollIndicator={false}
        refreshControl={<RefreshControl refreshing={refreshing} onRefresh={onRefresh} />}
      >
        <Animated.View style={[animatedHeaderStyle]}>
          <ThemedView style={[styles.header, { backgroundColor: theme.colors.card }]} card>
            <View style={styles.headerTop}>
              <View>
                <ThemedText style={styles.greeting} size="xl" weight="bold">
                  {getGreeting()}, {profile?.full_name?.split(" ")[0] || "User"}!
                </ThemedText>
                <ModernBadge variant="info" size="sm" animated={true} style={styles.userBadge}>
                  {getUserTypeDisplay(profile?.user_type)}
                </ModernBadge>
              </View>
              <TouchableOpacity style={[styles.notificationBtn, { backgroundColor: theme.colors.surface }]}>
                <Bell size={18} color={theme.colors.text} />
                {unreadNotifications > 0 && (
                  <ModernBadge variant="error" size="sm" style={styles.notificationDot} pulse={true}>
                    {unreadNotifications}
                  </ModernBadge>
                )}
              </TouchableOpacity>
            </View>
          </ThemedView>
        </Animated.View>

        <Animated.View style={[styles.carouselSection, animatedCardStyle]}>
          <ModernCard style={styles.carousel} shadow="lg" borderRadius="lg" animated={true}>
            <Image source={{ uri: carouselImages[currentImageIndex].url }} style={styles.carouselImage} />
            <LinearGradient colors={["rgba(0,0,0,0.1)", "rgba(0,0,0,0.6)"]} style={styles.carouselOverlay}>
              <View style={styles.carouselContent}>
                <ThemedText style={styles.carouselTitle} size="lg" weight="bold">
                  {carouselImages[currentImageIndex].title}
                </ThemedText>
                <ThemedText style={styles.carouselDesc} variant="muted">
                  {carouselImages[currentImageIndex].desc}
                </ThemedText>
              </View>
              <View style={styles.carouselControls}>
                <TouchableOpacity
                  onPress={prevImage}
                  style={[styles.carouselBtn, { backgroundColor: theme.colors.primary }]}
                >
                  <ChevronLeft size={16} color="#FFFFFF" />
                </TouchableOpacity>
                <TouchableOpacity
                  onPress={nextImage}
                  style={[styles.carouselBtn, { backgroundColor: theme.colors.primary }]}
                >
                  <ChevronRight size={16} color="#FFFFFF" />
                </TouchableOpacity>
              </View>
            </LinearGradient>
            <View style={styles.carouselDots}>
              {carouselImages.map((_, index) => (
                <View
                  key={index}
                  style={[
                    styles.dot,
                    { backgroundColor: index === currentImageIndex ? theme.colors.primary : theme.colors.border },
                    index === currentImageIndex && styles.activeDot,
                  ]}
                />
              ))}
            </View>
          </ModernCard>
        </Animated.View>

        <Animated.View style={[styles.statsSection, animatedCardStyle]}>
          <View style={styles.statsRow}>
            <ModernCard style={styles.statCard} shadow="md" animated={true}>
              <View style={[styles.statIcon, { backgroundColor: theme.colors.warning }]}>
                <MapPin size={14} color="#FFFFFF" />
              </View>
              <ThemedText style={styles.statNumber} weight="bold">
                {stats.myIssues}
              </ThemedText>
              <ThemedText style={styles.statLabel} variant="muted" size="xs">
                Issues
              </ThemedText>
            </ModernCard>

            <ModernCard style={styles.statCard} shadow="md" animated={true}>
              <View style={[styles.statIcon, { backgroundColor: theme.colors.success }]}>
                <CheckCircle size={14} color="#FFFFFF" />
              </View>
              <ThemedText style={styles.statNumber} weight="bold">
                {stats.resolvedIssues}
              </ThemedText>
              <ThemedText style={styles.statLabel} variant="muted" size="xs">
                Resolved
              </ThemedText>
            </ModernCard>

            <ModernCard style={styles.statCard} shadow="md" animated={true}>
              <View style={[styles.statIcon, { backgroundColor: theme.colors.primary }]}>
                <Trophy size={14} color="#FFFFFF" />
              </View>
              <ThemedText style={styles.statNumber} weight="bold">
                #{stats.rank}
              </ThemedText>
              <ThemedText style={styles.statLabel} variant="muted" size="xs">
                Rank
              </ThemedText>
            </ModernCard>

            <ModernCard style={styles.statCard} shadow="md" animated={true}>
              <View style={[styles.statIcon, { backgroundColor: "#8B5CF6" }]}>
                <Star size={14} color="#FFFFFF" />
              </View>
              <ThemedText style={styles.statNumber} weight="bold">
                {stats.points}
              </ThemedText>
              <ThemedText style={styles.statLabel} variant="muted" size="xs">
                Points
              </ThemedText>
            </ModernCard>
          </View>
        </Animated.View>

        <View style={styles.impactSection}>
          <ThemedText style={styles.sectionTitle} size="lg" weight="bold">
            Community Impact
          </ThemedText>
          <View style={styles.impactGrid}>
            <ModernCard style={styles.impactCard} shadow="sm" animated={true}>
              <CardContent>
                <View style={styles.impactHeader}>
                  <TrendingUp size={16} color={theme.colors.success} />
                  <ThemedText style={styles.impactValue} weight="bold">
                    {stats.totalIssues}
                  </ThemedText>
                </View>
                <ThemedText style={styles.impactLabel} size="sm" weight="semibold">
                  Total Issues
                </ThemedText>
                <ThemedText style={styles.impactSub} variant="muted" size="xs">
                  Community wide
                </ThemedText>
              </CardContent>
            </ModernCard>

            <ModernCard style={styles.impactCard} shadow="sm" animated={true}>
              <CardContent>
                <View style={styles.impactHeader}>
                  <Zap size={16} color={theme.colors.error} />
                  <ThemedText style={styles.impactValue} weight="bold">
                    {stats.totalIssues > 0 ? Math.round((stats.resolvedIssues / stats.totalIssues) * 100) : 0}%
                  </ThemedText>
                </View>
                <ThemedText style={styles.impactLabel} size="sm" weight="semibold">
                  Resolution Rate
                </ThemedText>
                <ThemedText style={styles.impactSub} variant="muted" size="xs">
                  This month
                </ThemedText>
              </CardContent>
            </ModernCard>

            <ModernCard style={styles.impactCard} shadow="sm" animated={true}>
              <CardContent>
                <View style={styles.impactHeader}>
                  <Activity size={16} color={theme.colors.warning} />
                  <ThemedText style={styles.impactValue} weight="bold">
                    {stats.responseTime}
                  </ThemedText>
                </View>
                <ThemedText style={styles.impactLabel} size="sm" weight="semibold">
                  Avg Response
                </ThemedText>
                <ThemedText style={styles.impactSub} variant="muted" size="xs">
                  Time to resolve
                </ThemedText>
              </CardContent>
            </ModernCard>
          </View>
        </View>

        <View style={styles.activitySection}>
          <View style={styles.sectionHeader}>
            <ThemedText style={styles.sectionTitle} size="lg" weight="bold">
              Recent Activity
            </ThemedText>
            <TouchableOpacity onPress={() => router.push("/user-reports")}>
              <ThemedText style={[styles.seeAllBtn, { color: theme.colors.primary }]} size="sm" weight="semibold">
                See all
              </ThemedText>
            </TouchableOpacity>
          </View>

          <View style={styles.activityList}>
            {recentActivity.slice(0, 4).map((activity, index) => (
              <ModernCard
                key={`${activity.type}-${activity.id}-${index}`}
                style={styles.activityItem}
                shadow="sm"
                animated={true}
              >
                <TouchableOpacity style={styles.activityContent}>
                  <View style={[styles.activityIcon, { backgroundColor: theme.colors.surface }]}>
                    <Text style={styles.activityEmoji}>{activity.icon}</Text>
                  </View>
                  <View style={styles.activityText}>
                    <ThemedText style={styles.activityTitle} size="sm" weight="semibold" numberOfLines={1}>
                      {activity.title}
                    </ThemedText>
                    <ThemedText style={styles.activityTime} variant="muted" size="xs">
                      {activity.time}
                    </ThemedText>
                  </View>
                  <ModernBadge variant={getStatusVariant(activity.status)} size="sm" style={styles.activityStatus}>
                    {activity.status}
                  </ModernBadge>
                </TouchableOpacity>
              </ModernCard>
            ))}
          </View>
        </View>

        <View style={styles.actionsSection}>
          <ThemedText style={styles.sectionTitle} size="lg" weight="bold">
            Quick Actions
          </ThemedText>
          <View style={styles.actionsGrid}>
            {[
              { icon: MapPin, label: "Report", color: theme.colors.error },
              { icon: TrendingUp, label: "Analytics", color: theme.colors.warning },
              { icon: Users, label: "Community", color: theme.colors.success },
              { icon: MessageSquare, label: "Messages", color: theme.colors.primary },
            ].map((action, index) => {
              const IconComponent = action.icon
              return (
                <ModernCard key={index} style={styles.actionCard} shadow="md" animated={true}>
                  <TouchableOpacity style={styles.actionContent}>
                    <View style={[styles.actionIcon, { backgroundColor: action.color }]}>
                      <IconComponent size={16} color="#FFFFFF" />
                    </View>
                    <ThemedText style={styles.actionLabel} size="xs" weight="semibold">
                      {action.label}
                    </ThemedText>
                  </TouchableOpacity>
                </ModernCard>
              )
            })}
          </View>
        </View>

        {profile?.user_type === "tender" && (
          <View style={styles.contractorSection}>
            <ThemedText style={styles.sectionTitle} size="lg" weight="bold">
              Contractor Hub
            </ThemedText>
            <View style={styles.contractorCards}>
              <ModernCard style={styles.contractorCard} shadow="lg" animated={true}>
                <CardContent style={styles.contractorContent}>
                  <View style={[styles.contractorIcon, { backgroundColor: theme.colors.primary }]}>
                    <Target size={18} color="#FFFFFF" />
                  </View>
                  <ThemedText style={styles.contractorNumber} size="xl" weight="bold">
                    {stats.activeTenders}
                  </ThemedText>
                  <ThemedText style={styles.contractorLabel} variant="muted" size="sm">
                    Active Tenders
                  </ThemedText>
                </CardContent>
              </ModernCard>

              <ModernCard style={styles.contractorCard} shadow="lg" animated={true}>
                <CardContent style={styles.contractorContent}>
                  <View style={[styles.contractorIcon, { backgroundColor: theme.colors.success }]}>
                    <Award size={18} color="#FFFFFF" />
                  </View>
                  <ThemedText style={styles.contractorNumber} size="xl" weight="bold">
                    {stats.myBids}
                  </ThemedText>
                  <ThemedText style={styles.contractorLabel} variant="muted" size="sm">
                    My Bids
                  </ThemedText>
                </CardContent>
              </ModernCard>
            </View>
          </View>
        )}

        <View style={{ height: 30 }} />
      </ThemedScrollView>
    </ThemedSafeArea>
  )
}

const getGreeting = () => {
  const hour = new Date().getHours()
  if (hour < 12) return "Morning"
  if (hour < 17) return "Afternoon"
  return "Evening"
}

const getUserTypeDisplay = (userType) => {
  switch (userType) {
    case "admin":
      return "Admin"
    case "area_super_admin":
      return "Area Admin"
    case "department_admin":
      return "Dept Admin"
    case "tender":
      return "Contractor"
    default:
      return "Citizen"
  }
}

const styles = StyleSheet.create({
  scrollView: {
    flex: 1,
  },
  loadingContainer: {
    flex: 1,
    justifyContent: "center",
    alignItems: "center",
  },
  loadingSpinner: {
    width: 48,
    height: 48,
    borderRadius: 24,
    justifyContent: "center",
    alignItems: "center",
    marginBottom: 12,
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 8,
    elevation: 3,
  },
  loadingText: {
    fontSize: 14,
    fontWeight: "500",
  },
  header: {
    paddingTop: 50,
    paddingHorizontal: 20,
    paddingBottom: 16,
  },
  headerTop: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "flex-start",
  },
  greeting: {
    marginBottom: 8,
  },
  userBadge: {
    alignSelf: "flex-start",
  },
  notificationBtn: {
    position: "relative",
    padding: 12,
    borderRadius: 12,
  },
  notificationDot: {
    position: "absolute",
    top: -2,
    right: -2,
  },
  carouselSection: {
    paddingHorizontal: 20,
    paddingVertical: 16,
  },
  carousel: {
    height: 200,
    borderRadius: 16,
    overflow: "hidden",
  },
  carouselImage: {
    width: "100%",
    height: "100%",
    resizeMode: "cover",
  },
  carouselOverlay: {
    position: "absolute",
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
    justifyContent: "space-between",
    padding: 20,
  },
  carouselContent: {
    flex: 1,
    justifyContent: "center",
  },
  carouselTitle: {
    color: "#FFFFFF",
    marginBottom: 4,
  },
  carouselDesc: {
    color: "rgba(255,255,255,0.9)",
  },
  carouselControls: {
    flexDirection: "row",
    justifyContent: "space-between",
    marginTop: 20,
  },
  carouselBtn: {
    padding: 8,
    borderRadius: 8,
  },
  carouselDots: {
    position: "absolute",
    bottom: 12,
    left: 20,
    flexDirection: "row",
    gap: 6,
  },
  dot: {
    width: 6,
    height: 6,
    borderRadius: 3,
  },
  activeDot: {
    width: 20,
  },
  statsSection: {
    paddingHorizontal: 20,
    paddingBottom: 20,
  },
  statsRow: {
    flexDirection: "row",
    gap: 12,
  },
  statCard: {
    flex: 1,
    padding: 16,
    alignItems: "center",
  },
  statIcon: {
    width: 32,
    height: 32,
    borderRadius: 16,
    justifyContent: "center",
    alignItems: "center",
    marginBottom: 8,
  },
  statNumber: {
    marginBottom: 2,
  },
  statLabel: {
    textAlign: "center",
  },
  impactSection: {
    paddingHorizontal: 20,
    paddingBottom: 20,
  },
  sectionTitle: {
    marginBottom: 16,
  },
  impactGrid: {
    flexDirection: "row",
    gap: 12,
  },
  impactCard: {
    flex: 1,
  },
  impactHeader: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    marginBottom: 8,
  },
  impactValue: {
    fontSize: 16,
  },
  impactLabel: {
    marginBottom: 4,
  },
  impactSub: {
    fontSize: 10,
  },
  activitySection: {
    paddingHorizontal: 20,
    paddingBottom: 20,
  },
  sectionHeader: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    marginBottom: 16,
  },
  seeAllBtn: {
    fontSize: 12,
  },
  activityList: {
    gap: 12,
  },
  activityItem: {
    padding: 0,
  },
  activityContent: {
    flexDirection: "row",
    alignItems: "center",
    padding: 16,
  },
  activityIcon: {
    width: 36,
    height: 36,
    borderRadius: 18,
    justifyContent: "center",
    alignItems: "center",
    marginRight: 12,
  },
  activityEmoji: {
    fontSize: 16,
  },
  activityText: {
    flex: 1,
  },
  activityTitle: {
    marginBottom: 2,
  },
  activityTime: {
    fontSize: 11,
  },
  activityStatus: {
    marginLeft: 8,
  },
  actionsSection: {
    paddingHorizontal: 20,
    paddingBottom: 20,
  },
  actionsGrid: {
    flexDirection: "row",
    gap: 12,
  },
  actionCard: {
    flex: 1,
    padding: 0,
  },
  actionContent: {
    padding: 16,
    alignItems: "center",
  },
  actionIcon: {
    width: 36,
    height: 36,
    borderRadius: 18,
    justifyContent: "center",
    alignItems: "center",
    marginBottom: 8,
  },
  actionLabel: {
    textAlign: "center",
  },
  contractorSection: {
    paddingHorizontal: 20,
    paddingBottom: 20,
  },
  contractorCards: {
    flexDirection: "row",
    gap: 12,
  },
  contractorCard: {
    flex: 1,
  },
  contractorContent: {
    alignItems: "center",
    padding: 20,
  },
  contractorIcon: {
    width: 40,
    height: 40,
    borderRadius: 20,
    justifyContent: "center",
    alignItems: "center",
    marginBottom: 12,
  },
  contractorNumber: {
    marginBottom: 4,
  },
  contractorLabel: {
    textAlign: "center",
  },
})