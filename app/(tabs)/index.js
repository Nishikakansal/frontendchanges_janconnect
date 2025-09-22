import { useState, useEffect } from "react"
import { View, Text, StyleSheet, TouchableOpacity, Dimensions, RefreshControl, Alert, Image, ScrollView } from "react-native"
import { LinearGradient } from "expo-linear-gradient"
import { BlurView } from "expo-blur"
import {
  MapPin,
  Users,
  TrendingUp,
  CircleCheck as CheckCircle,
  Trophy,
  MessageSquare,
  Star,
  Activity,
  Menu,
  Settings,
  BarChart3,
  FileText,
  Eye,
  Camera,
  Heart,
  Share2,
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
import ModernSidebar from "../../components/ui/ModernSidebar"
import { BlurView } from "expo-blur"
import { ModernCard, CardContent } from "../../components/ui/ModernCard"
import ModernBadge from "../../components/ui/ModernBadge"
import Animated, {
  useSharedValue,
  useAnimatedStyle,
  withSpring,
  withTiming,
  interpolate,
} from "react-native-reanimated"

const { width } = Dimensions.get("window")
  const { t } = useTranslation()
  const router = useRouter()
  const [user, setUser] = useState(null)
  const [profile, setProfile] = useState(null)
  const [loading, setLoading] = useState(true)
  const [refreshing, setRefreshing] = useState(false)
  const [showSidebar, setShowSidebar] = useState(false)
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
  const [featuredPosts, setFeaturedPosts] = useState([])

  const fadeAnim = useSharedValue(0)
  const slideAnim = useSharedValue(50)

  // Photo carousel data
  const carouselImages = [
    {
      id: 1,
      url: "https://images.pexels.com/photos/1105766/pexels-photo-1105766.jpeg?auto=compress&cs=tinysrgb&w=400&h=200&fit=crop",
      title: "Smart City Initiative",
      desc: "Building tomorrow",
    },
    {
      id: 2,
      url: "https://images.pexels.com/photos/1105766/pexels-photo-1105766.jpeg?auto=compress&cs=tinysrgb&w=400&h=200&fit=crop",
      title: "Community Progress",
      desc: "Together we grow",
    },
    {
      id: 3,
      url: "https://images.pexels.com/photos/1105766/pexels-photo-1105766.jpeg?auto=compress&cs=tinysrgb&w=400&h=200&fit=crop",
      title: "Infrastructure Growth",
      desc: "Modern solutions",
    },
    {
      id: 4,
      url: "https://images.pexels.com/photos/1105766/pexels-photo-1105766.jpeg?auto=compress&cs=tinysrgb&w=400&h=200&fit=crop",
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
        loadFeaturedContent(),
      ])
    } catch (error) {
      console.error("Error loading data:", error)
    } finally {
      setLoading(false)
    }
  }

  const loadFeaturedContent = async () => {
    try {
      const { data: posts, error } = await getPosts()
      if (error) throw error
      
      // Create featured posts with enhanced data
      const featured = (posts || []).slice(0, 3).map(post => ({
        id: post.id,
        title: post.content?.substring(0, 60) + "..." || "Community Update",
        author: post.profiles?.full_name || "Community Member",
        time: getTimeAgo(post.created_at),
        likes: Math.floor(Math.random() * 50) + 10,
        comments: Math.floor(Math.random() * 20) + 5,
        image: `https://images.pexels.com/photos/${1000000 + Math.floor(Math.random() * 1000000)}/pexels-photo-${1000000 + Math.floor(Math.random() * 1000000)}.jpeg?auto=compress&cs=tinysrgb&w=300&h=200&fit=crop`,
        category: post.category || "general"
      }))
      
      setFeaturedPosts(featured)
    } catch (error) {
      console.error("Error loading featured content:", error)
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
      <View style={styles.loadingContainer}>
        <LinearGradient
          colors={['rgba(59, 130, 246, 0.1)', 'rgba(147, 197, 253, 0.05)']}
          style={styles.loadingGradient}
        />
        <View style={styles.loadingSpinner}>
          <Activity size={24} color="#3B82F6" />
        </View>
        <Text style={styles.loadingText}>Loading...</Text>
      </View>
    )
  }

  return (
    <View style={styles.container}>
      <LinearGradient
        colors={['rgba(59, 130, 246, 0.08)', 'rgba(147, 197, 253, 0.03)', 'rgba(255, 255, 255, 0.9)']}
        style={styles.backgroundGradient}
      />
      
      <ScrollView
        style={styles.scrollView}
        showsVerticalScrollIndicator={false}
        refreshControl={<RefreshControl refreshing={refreshing} onRefresh={onRefresh} />}
      >
        {/* Welcome Section */}
        <Animated.View style={[styles.welcomeSection, animatedHeaderStyle]}>
          <BlurView intensity={60} tint="light" style={styles.welcomeCard}>
            <LinearGradient
              colors={['rgba(255, 255, 255, 0.95)', 'rgba(248, 250, 252, 0.9)']}
              style={styles.welcomeContent}
            >
              <View style={styles.welcomeHeader}>
                <View>
                  <Text style={styles.greeting}>
                    {getGreeting()}, {profile?.full_name?.split(" ")[0] || "User"}!
                  </Text>
                  <ModernBadge variant="info" size="sm" animated={true} style={styles.userBadge}>
                    {getUserTypeDisplay(profile?.user_type)}
                  </ModernBadge>
                </View>
                <TouchableOpacity 
                  style={styles.menuButton}
                  onPress={() => setShowSidebar(true)}
                >
                  <Menu size={20} color="#3B82F6" />
                </TouchableOpacity>
              </View>
            </LinearGradient>
          </BlurView>
        </Animated.View>

        {/* Quick Actions */}
        <Animated.View style={[styles.quickActionsSection, animatedCardStyle]}>
          <Text style={styles.sectionTitle}>Quick Actions</Text>
          <View style={styles.quickActionsGrid}>
            {[
              { icon: MapPin, label: "Report Issue", color: "#EF4444", route: "/(tabs)/report", gradient: ['#EF4444', '#DC2626'] },
              { icon: BarChart3, label: "Issue Map", color: "#8B5CF6", route: "/(tabs)/heatmap", gradient: ['#8B5CF6', '#7C3AED'] },
              { icon: Trophy, label: "Leaderboard", color: "#F59E0B", route: "/(tabs)/leaderboard", gradient: ['#F59E0B', '#D97706'] },
              { icon: FileText, label: "My Reports", color: "#10B981", route: "/user-reports", gradient: ['#10B981', '#059669'] },
            ].map((action, index) => {
              const IconComponent = action.icon
              return (
                <TouchableOpacity
                  key={index}
                  style={styles.quickActionCard}
                  onPress={() => router.push(action.route)}
                  activeOpacity={0.7}
                >
                  <BlurView intensity={60} tint="light" style={styles.quickActionBlur}>
                    <LinearGradient
                      colors={action.gradient}
                      style={styles.quickActionIcon}
                    >
                      <IconComponent size={20} color="#FFFFFF" />
                    </LinearGradient>
                    <Text style={styles.quickActionLabel}>{action.label}</Text>
                  </BlurView>
                </TouchableOpacity>
              )
            })}
          </View>
        </Animated.View>

        {/* Photo Carousel */}
        <Animated.View style={[styles.carouselSection, animatedCardStyle]}>
          <BlurView intensity={80} tint="light" style={styles.carouselBlur}>
            <View style={styles.carousel}>
              <Image source={{ uri: carouselImages[currentImageIndex].url }} style={styles.carouselImage} />
              <LinearGradient 
                colors={["rgba(0,0,0,0.1)", "rgba(30, 64, 175, 0.8)"]} 
                style={styles.carouselOverlay}
              >
                <View style={styles.carouselContent}>
                  <View style={styles.carouselCategory}>
                    <Text style={styles.carouselCategoryText}>
                      {carouselImages[currentImageIndex].category.toUpperCase()}
                    </Text>
                  </View>
                  <Text style={styles.carouselTitle}>
                    {carouselImages[currentImageIndex].title}
                  </Text>
                  <Text style={styles.carouselDesc}>
                    {carouselImages[currentImageIndex].desc}
                  </Text>
                </View>
                <View style={styles.carouselActions}>
                  <TouchableOpacity style={styles.carouselButton}>
                    <Text style={styles.carouselButtonText}>Learn More</Text>
                  </TouchableOpacity>
                </View>
              </LinearGradient>
              <View style={styles.carouselDots}>
                {carouselImages.map((_, index) => (
                  <View
                    key={index}
                    onPress={() => setCurrentImageIndex(index)}
                    style={[
                      styles.dot,
                      { 
                        backgroundColor: index === currentImageIndex ? "#FFFFFF" : "rgba(255,255,255,0.4)",
                        width: index === currentImageIndex ? 24 : 8
                      },
                      index === currentImageIndex && styles.activeDot,
                    ]}
                  />
                ))}
              </View>
            </View>
          </BlurView>
        </Animated.View>

        {/* Featured Community Posts */}
        <Animated.View style={[styles.featuredSection, animatedCardStyle]}>
          <View style={styles.sectionHeader}>
            <Text style={styles.sectionTitle}>Featured Posts</Text>
            <TouchableOpacity onPress={() => router.push("/(tabs)/community")}>
              <Text style={styles.seeAllBtn}>See all</Text>
            </TouchableOpacity>
          </View>
          <ScrollView horizontal showsHorizontalScrollIndicator={false} style={styles.featuredScroll}>
            <View style={styles.featuredList}>
              {featuredPosts.map((post, index) => (
                <BlurView key={post.id} intensity={60} tint="light" style={styles.featuredCard}>
                  <Image source={{ uri: post.image }} style={styles.featuredImage} />
                  <LinearGradient
                    colors={["rgba(0,0,0,0.1)", "rgba(0,0,0,0.7)"]}
                    style={styles.featuredOverlay}
                  >
                    <View style={styles.featuredContent}>
                      <Text style={styles.featuredTitle} numberOfLines={2}>
                        {post.title}
                      </Text>
                      <Text style={styles.featuredAuthor}>by {post.author}</Text>
                    </View>
                    <View style={styles.featuredStats}>
                      <View style={styles.featuredStat}>
                        <Heart size={12} color="#FFFFFF" />
                        <Text style={styles.featuredStatText}>{post.likes}</Text>
                      </View>
                      <View style={styles.featuredStat}>
                        <MessageSquare size={12} color="#FFFFFF" />
                        <Text style={styles.featuredStatText}>{post.comments}</Text>
                      </View>
                    </View>
                  </LinearGradient>
                </BlurView>
              ))}
            </View>
          </ScrollView>
        </Animated.View>
        {/* Stats Section */}
        <Animated.View style={[styles.statsSection, animatedCardStyle]}>
          <Text style={styles.sectionTitle}>Your Impact</Text>
          <View style={styles.statsRow}>
            {[
              { icon: MapPin, value: stats.myIssues, label: "Issues", color: "#EF4444" },
              { icon: CheckCircle, value: stats.resolvedIssues, label: "Resolved", color: "#10B981" },
              { icon: Trophy, value: `#${stats.rank}`, label: "Rank", color: "#3B82F6" },
              { icon: Star, value: stats.points, label: "Points", color: "#8B5CF6" },
            ].map((stat, index) => {
              const IconComponent = stat.icon
              return (
                <BlurView key={index} intensity={60} tint="light" style={styles.statCard}>
                  <LinearGradient
                    colors={[stat.color, stat.color + 'CC']}
                    style={styles.statIcon}
                  >
                    <IconComponent size={16} color="#FFFFFF" />
                  </LinearGradient>
                  <Text style={styles.statNumber}>{stat.value}</Text>
                  <Text style={styles.statLabel}>{stat.label}</Text>
                </BlurView>
              )
            })}
          </View>
        </Animated.View>

        {/* Community Impact */}
        <View style={styles.impactSection}>
          <Text style={styles.sectionTitle}>Community Impact</Text>
          <View style={styles.impactGrid}>
            {[
              { icon: TrendingUp, value: stats.totalIssues, label: "Total Issues", sub: "Community wide", color: "#10B981" },
              { icon: Activity, value: `${stats.totalIssues > 0 ? Math.round((stats.resolvedIssues / stats.totalIssues) * 100) : 0}%`, label: "Resolution Rate", sub: "This month", color: "#3B82F6" },
              { icon: Users, value: stats.responseTime, label: "Avg Response", sub: "Time to resolve", color: "#F59E0B" },
            ].map((impact, index) => {
              const IconComponent = impact.icon
              return (
                <BlurView key={index} intensity={60} tint="light" style={styles.impactCard}>
                  <View style={styles.impactHeader}>
                    <IconComponent size={18} color={impact.color} />
                    <Text style={styles.impactValue}>{impact.value}</Text>
                  </View>
                  <Text style={styles.impactLabel}>{impact.label}</Text>
                  <Text style={styles.impactSub}>{impact.sub}</Text>
                </BlurView>
              )
            })}
          </View>
        </View>

        {/* Recent Activity */}
        <View style={styles.activitySection}>
          <View style={styles.sectionHeader}>
            <Text style={styles.sectionTitle}>Recent Activity</Text>
            <TouchableOpacity onPress={() => router.push("/user-reports")}>
              <Text style={styles.seeAllBtn}>See all</Text>
            </TouchableOpacity>
          </View>

          <View style={styles.activityList}>
            {recentActivity.slice(0, 4).map((activity, index) => (
              <BlurView
                key={`${activity.type}-${activity.id}-${index}`}
                intensity={60}
                tint="light"
                style={styles.activityItem}
              >
                <View style={styles.activityContent}>
                  <View style={styles.activityIcon}>
                    <Text style={styles.activityEmoji}>{activity.icon}</Text>
                  </View>
                  <View style={styles.activityText}>
                    <Text style={styles.activityTitle} numberOfLines={1}>{activity.title}</Text>
                    <Text style={styles.activityTime}>{activity.time}</Text>
                  </View>
                  <ModernBadge variant={getStatusVariant(activity.status)} size="sm" style={styles.activityStatus}>
                    {activity.status}
                  </ModernBadge>
                </View>
              </BlurView>
            ))}
          </View>
        </View>

        {profile?.user_type === "tender" && (
          <View style={styles.contractorSection}>
            <Text style={styles.sectionTitle}>Contractor Hub</Text>
            <View style={styles.contractorCards}>
              <BlurView intensity={60} tint="light" style={styles.contractorCard}>
                <View style={styles.contractorContent}>
                  <LinearGradient
                    colors={["#3B82F6", "#1E40AF"]}
                    style={styles.contractorIcon}
                  >
                    <FileText size={18} color="#FFFFFF" />
                  </LinearGradient>
                  <Text style={styles.contractorNumber}>{stats.activeTenders}</Text>
                  <Text style={styles.contractorLabel}>Active Tenders</Text>
                </View>
              </BlurView>

              <BlurView intensity={60} tint="light" style={styles.contractorCard}>
                <View style={styles.contractorContent}>
                  <LinearGradient
                    colors={["#10B981", "#059669"]}
                    style={styles.contractorIcon}
                  >
                    <CheckCircle size={18} color="#FFFFFF" />
                  </LinearGradient>
                  <Text style={styles.contractorNumber}>{stats.myBids}</Text>
                  <Text style={styles.contractorLabel}>My Bids</Text>
                </View>
              </BlurView>
            </View>
          </View>
        )}

        <View style={{ height: 30 }} />
      </ScrollView>

      <ModernSidebar visible={showSidebar} onClose={() => setShowSidebar(false)} />
    </View>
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
  container: {
    flex: 1,
    backgroundColor: '#F8FAFC',
  },
  backgroundGradient: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
  },
  loadingGradient: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
  },
  scrollView: {
    flex: 1,
  },
  loadingContainer: {
    flex: 1,
    justifyContent: "center",
    alignItems: "center",
    backgroundColor: '#F8FAFC',
  },
  loadingSpinner: {
    width: 48,
    height: 48,
    borderRadius: 24,
    justifyContent: "center",
    alignItems: "center",
    marginBottom: 12,
    backgroundColor: '#FFFFFF',
    elevation: 4,
    shadowColor: "#3B82F6",
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.2,
    shadowRadius: 8,
  },
  loadingText: {
    fontSize: 14,
    fontWeight: "500",
    color: '#6B7280',
  },
  welcomeSection: {
    paddingHorizontal: 20,
    paddingTop: 20,
    paddingBottom: 16,
  },
  welcomeCard: {
    borderRadius: 24,
    overflow: 'hidden',
    elevation: 6,
    shadowColor: "#3B82F6",
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.15,
    shadowRadius: 12,
  },
  welcomeContent: {
    padding: 24,
    borderRadius: 24,
  },
  welcomeHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
  },
  greeting: {
    fontSize: 26,
    fontWeight: '700',
    color: '#111827',
    marginBottom: 8,
  },
  userBadge: {
    alignSelf: "flex-start",
  },
  menuButton: {
    width: 44,
    height: 44,
    borderRadius: 22,
    backgroundColor: 'rgba(59, 130, 246, 0.1)',
    justifyContent: 'center',
    alignItems: 'center',
    borderWidth: 1,
    borderColor: 'rgba(59, 130, 246, 0.2)',
  },
  quickActionsSection: {
    paddingHorizontal: 20,
    paddingBottom: 20,
  },
  quickActionsGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 12,
  },
  quickActionCard: {
    flex: 1,
    minWidth: '45%',
    borderRadius: 20,
    overflow: 'hidden',
    elevation: 4,
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 8,
  },
  quickActionBlur: {
    padding: 16,
    alignItems: 'center',
    borderRadius: 20,
    borderWidth: 1,
    borderColor: 'rgba(59, 130, 246, 0.1)',
  },
  quickActionIcon: {
    width: 52,
    height: 52,
    borderRadius: 26,
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: 12,
    elevation: 4,
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.2,
    shadowRadius: 4,
  },
  quickActionLabel: {
    fontSize: 13,
    fontWeight: '600',
    color: '#374151',
    textAlign: 'center',
  },
  carouselSection: {
    paddingHorizontal: 20,
    paddingVertical: 16,
  },
  carouselBlur: {
    borderRadius: 24,
    overflow: 'hidden',
    elevation: 8,
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 6 },
    shadowOpacity: 0.15,
    shadowRadius: 16,
  },
  carousel: {
    height: 220,
    borderRadius: 24,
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
    justifyContent: "flex-end",
    padding: 24,
  },
  carouselContent: {
    marginBottom: 16,
  },
  carouselCategory: {
    backgroundColor: 'rgba(255, 255, 255, 0.2)',
    paddingHorizontal: 12,
    paddingVertical: 4,
    borderRadius: 12,
    alignSelf: 'flex-start',
    marginBottom: 8,
  },
  carouselCategoryText: {
    fontSize: 10,
    fontWeight: '700',
    color: '#FFFFFF',
    letterSpacing: 1,
  },
  carouselTitle: {
    fontSize: 20,
    fontWeight: '700',
    color: "#FFFFFF",
    marginBottom: 6,
  },
  carouselDesc: {
    fontSize: 15,
    color: "rgba(255,255,255,0.9)",
    lineHeight: 20,
  },
  carouselActions: {
    marginTop: 12,
  },
  carouselButton: {
    backgroundColor: 'rgba(255, 255, 255, 0.2)',
    paddingHorizontal: 16,
    paddingVertical: 8,
    borderRadius: 16,
    alignSelf: 'flex-start',
  },
  carouselButtonText: {
    color: '#FFFFFF',
    fontSize: 12,
    fontWeight: '600',
  },
  carouselDots: {
    position: "absolute",
    bottom: 16,
    right: 24,
    flexDirection: "row",
    gap: 8,
  },
  dot: {
    height: 8,
    borderRadius: 4,
    transition: 'all 0.3s ease',
  },
  activeDot: {
    elevation: 2,
    shadowColor: "#FFFFFF",
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.3,
    shadowRadius: 2,
  },
  featuredSection: {
    paddingBottom: 20,
  },
  featuredScroll: {
    paddingLeft: 20,
  },
  featuredList: {
    flexDirection: 'row',
    gap: 16,
    paddingRight: 20,
  },
  featuredCard: {
    width: 200,
    height: 140,
    borderRadius: 16,
    overflow: 'hidden',
    elevation: 4,
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 8,
  },
  featuredImage: {
    width: '100%',
    height: '100%',
    resizeMode: 'cover',
  },
  featuredOverlay: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
    justifyContent: 'space-between',
    padding: 12,
  },
  featuredContent: {
    flex: 1,
    justifyContent: 'flex-end',
  },
  featuredTitle: {
    fontSize: 14,
    fontWeight: '700',
    color: '#FFFFFF',
    marginBottom: 4,
  },
  featuredAuthor: {
    fontSize: 11,
    color: 'rgba(255, 255, 255, 0.8)',
    marginBottom: 8,
  },
  featuredStats: {
    flexDirection: 'row',
    gap: 12,
  },
  featuredStat: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
  },
  featuredStatText: {
    fontSize: 11,
    color: '#FFFFFF',
    fontWeight: '500',
  },
  statsSection: {
    paddingHorizontal: 20,
    paddingBottom: 20,
  },
  sectionTitle: {
    fontSize: 18,
    fontWeight: '700',
    color: '#111827',
    marginBottom: 16,
  },
  sectionHeader: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    marginBottom: 16,
    paddingHorizontal: 20,
  },
  seeAllBtn: {
    fontSize: 14,
    color: '#3B82F6',
    fontWeight: '600',
  },
  statsRow: {
    flexDirection: "row",
    gap: 12,
  },
  statCard: {
    flex: 1,
    padding: 16,
    alignItems: "center",
    borderRadius: 20,
    borderWidth: 1,
    borderColor: 'rgba(59, 130, 246, 0.1)',
    elevation: 4,
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.08,
    shadowRadius: 8,
  },
  statIcon: {
    width: 36,
    height: 36,
    borderRadius: 18,
    justifyContent: "center",
    alignItems: "center",
    marginBottom: 10,
    elevation: 2,
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.1,
    shadowRadius: 2,
  },
  statNumber: {
    fontSize: 18,
    fontWeight: '700',
    color: '#111827',
    marginBottom: 4,
  },
  statLabel: {
    fontSize: 13,
    color: '#6B7280',
    fontWeight: '500',
    textAlign: "center",
  },
  impactSection: {
    paddingHorizontal: 20,
    paddingBottom: 20,
  },
  impactGrid: {
    flexDirection: "row",
    gap: 12,
  },
  impactCard: {
    flex: 1,
    padding: 18,
    borderRadius: 20,
    borderWidth: 1,
    borderColor: 'rgba(59, 130, 246, 0.1)',
    elevation: 4,
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.08,
    shadowRadius: 8,
  },
  impactHeader: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    marginBottom: 8,
  },
  impactValue: {
    fontSize: 18,
    fontWeight: '700',
    color: '#111827',
  },
  impactLabel: {
    fontSize: 15,
    fontWeight: '600',
    color: '#111827',
    marginBottom: 4,
  },
  impactSub: {
    fontSize: 11,
    color: '#9CA3AF',
  },
  activitySection: {
    paddingHorizontal: 20,
    paddingBottom: 20,
  },
  activityList: {
    gap: 12,
  },
  activityItem: {
    borderRadius: 18,
    borderWidth: 1,
    borderColor: 'rgba(59, 130, 246, 0.1)',
    elevation: 3,
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.06,
    shadowRadius: 6,
  },
  activityContent: {
    flexDirection: "row",
    alignItems: "center",
    padding: 18,
  },
  activityIcon: {
    width: 36,
    height: 36,
    borderRadius: 18,
    justifyContent: "center",
    alignItems: "center",
    marginRight: 12,
    backgroundColor: 'rgba(59, 130, 246, 0.1)',
  },
  activityEmoji: {
    fontSize: 16,
  },
  activityText: {
    flex: 1,
  },
  activityTitle: {
    fontSize: 15,
    fontWeight: '600',
    color: '#111827',
    marginBottom: 2,
  },
  activityTime: {
    fontSize: 12,
    color: '#9CA3AF',
  },
  activityStatus: {
    marginLeft: 8,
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
    borderRadius: 20,
    borderWidth: 1,
    borderColor: 'rgba(59, 130, 246, 0.1)',
    elevation: 4,
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.08,
    shadowRadius: 8,
  },
  contractorContent: {
    alignItems: "center",
    padding: 22,
  },
  contractorIcon: {
    width: 44,
    height: 44,
    borderRadius: 22,
    justifyContent: "center",
    alignItems: "center",
    marginBottom: 14,
    elevation: 3,
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.15,
    shadowRadius: 4,
  },
  contractorNumber: {
    fontSize: 22,
    fontWeight: '700',
    color: '#111827',
    marginBottom: 4,
  },
  contractorLabel: {
    fontSize: 13,
    color: '#6B7280',
    fontWeight: '500',
    textAlign: "center",
  },
})