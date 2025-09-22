import { useState, useEffect } from 'react';
import { View, Text, StyleSheet, ScrollView, TouchableOpacity, Alert, RefreshControl } from 'react-native';
import { useRouter } from 'expo-router';
import { Shield, MapPin, Users, TrendingUp, Clock, CircleCheck as CheckCircle, TriangleAlert as AlertTriangle, Building, FileText, LogOut, Settings, Activity, ChartBar as BarChart3, UserCheck } from 'lucide-react-native';
import { LinearGradient } from "expo-linear-gradient";
import { BlurView } from "expo-blur";
import { 
  getCurrentUser, 
  getUserProfile, 
  getAreaSuperAdminDashboard,
  signOut 
} from '../../lib/supabase';
import ModernNavbar from '../../components/navigation/ModernNavbar';

export default function AreaSuperAdminHome() {
  const router = useRouter();
  const [user, setUser] = useState(null);
  const [profile, setProfile] = useState(null);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [dashboardData, setDashboardData] = useState({
    issues: [],
    departments: [],
    areaId: null
  });
  const [stats, setStats] = useState({
    totalIssues: 0,
    pendingReview: 0,
    assignedToDepartments: 0,
    resolved: 0,
    avgResolutionTime: '0 days'
  });

  useEffect(() => {
    checkSuperAdminAccess();
  }, []);

  const checkSuperAdminAccess = async () => {
    try {
      const { user: currentUser, error: userError } = await getCurrentUser();
      if (userError || !currentUser) {
        Alert.alert('Access Denied', 'Please sign in to access area super admin panel');
        router.replace('/auth');
        return;
      }

      const { data: profileData, error: profileError } = await getUserProfile(currentUser.id);
      if (profileError || !profileData || profileData.user_type !== 'area_super_admin') {
        Alert.alert('Access Denied', 'You do not have area super admin privileges');
        router.replace('/(tabs)');
        return;
      }

      setUser(currentUser);
      setProfile(profileData);
      await loadDashboardData();
    } catch (error) {
      console.error('Error checking super admin access:', error);
      router.replace('/auth');
    }
  };

  const loadDashboardData = async () => {
    try {
      setLoading(true);
      
      const { data, error } = await getAreaSuperAdminDashboard();
      if (error) throw error;

      setDashboardData(data);

      // Calculate stats
      const issues = data.issues || [];
      const totalIssues = issues.length;
      const pendingReview = issues.filter(i => i.workflow_stage === 'area_review').length;
      const assignedToDepartments = issues.filter(i => i.workflow_stage === 'department_assigned').length;
      const resolved = issues.filter(i => i.status === 'resolved').length;

      setStats({
        totalIssues,
        pendingReview,
        assignedToDepartments,
        resolved,
        avgResolutionTime: calculateAvgResolutionTime(issues)
      });

    } catch (error) {
      console.error('Error loading dashboard data:', error);
      Alert.alert('Error', 'Failed to load dashboard data');
    } finally {
      setLoading(false);
    }
  };

  const calculateAvgResolutionTime = (issues) => {
    const resolvedIssues = issues.filter(i => i.status === 'resolved' && i.resolved_at);
    if (resolvedIssues.length === 0) return '0 days';

    const totalDays = resolvedIssues.reduce((sum, issue) => {
      const created = new Date(issue.created_at);
      const resolved = new Date(issue.resolved_at);
      return sum + Math.ceil((resolved - created) / (1000 * 60 * 60 * 24));
    }, 0);

    return `${Math.round(totalDays / resolvedIssues.length)} days`;
  };

  const onRefresh = async () => {
    setRefreshing(true);
    await loadDashboardData();
    setRefreshing(false);
  };

  const handleLogout = async () => {
    Alert.alert(
      'Logout',
      'Are you sure you want to logout?',
      [
        { text: 'Cancel', style: 'cancel' },
        {
          text: 'Logout',
          style: 'destructive',
          onPress: async () => {
            try {
              await signOut();
              router.replace('/auth');
            } catch (error) {
              Alert.alert('Error', 'Failed to logout');
            }
          }
        }
      ]
    );
  };

  const menuItems = [
    {
      id: 'dashboard',
      title: 'Enhanced Dashboard',
      description: 'Comprehensive area overview and analytics',
      icon: BarChart3,
      color: '#1E40AF',
      route: '/area-super-admin/dashboard',
    },
    {
      id: 'issues',
      title: 'Issue Management',
      description: 'Review and assign issues to departments',
      icon: AlertTriangle,
      color: '#EF4444',
      route: '/area-super-admin/issues',
      badge: stats.pendingReview
    },
    {
      id: 'departments',
      title: 'Department Management',
      description: 'Manage departments and their admins',
      icon: Building,
      color: '#8B5CF6',
      route: '/area-super-admin/departments',
    },
    {
      id: 'assignments',
      title: 'Assignment Tracking',
      description: 'Track issue assignments and progress',
      icon: UserCheck,
      color: '#10B981',
      route: '/area-super-admin/assignments',
    },
    {
      id: 'analytics',
      title: 'Area Analytics',
      description: 'Performance metrics and insights',
      icon: TrendingUp,
      color: '#F59E0B',
      route: '/area-super-admin/analytics',
    },
    {
      id: 'settings',
      title: 'Area Settings',
      description: 'Configure area preferences',
      icon: Settings,
      color: '#6B7280',
      route: '/area-super-admin/settings',
    },
  ];

  if (loading) {
    return (
      <View style={styles.loadingContainer}>
        <LinearGradient
          colors={['rgba(59, 130, 246, 0.1)', 'rgba(147, 197, 253, 0.05)']}
          style={styles.loadingGradient}
        />
        <Activity size={32} color="#1E40AF" />
        <Text style={styles.loadingText}>Loading area super admin panel...</Text>
      </View>
    );
  }

  return (
    <View style={styles.container}>
      <ModernNavbar 
        title="Area Control Panel"
        showMenu={false}
        showNotifications={true}
        showProfile={true}
        rightActions={[
          {
            icon: <LogOut size={20} color="#FFFFFF" />,
            onPress: handleLogout
          }
        ]}
      />
      <LinearGradient
        colors={['rgba(59, 130, 246, 0.08)', 'rgba(147, 197, 253, 0.03)', 'rgba(255, 255, 255, 0.9)']}
        style={styles.backgroundGradient}
      />
      
      <ScrollView 
        style={styles.scrollView}
        refreshControl={<RefreshControl refreshing={refreshing} onRefresh={onRefresh} />}
      >

      {/* Quick Stats */}
      <BlurView intensity={60} tint="light" style={styles.statsSection}>
        <Text style={styles.sectionTitle}>Area Overview</Text>
        <View style={styles.statsGrid}>
          <BlurView intensity={30} tint="light" style={styles.statCard}>
            <LinearGradient colors={['#EF4444', '#DC2626']} style={styles.statIcon}>
              <AlertTriangle size={20} color="#FFFFFF" />
            </LinearGradient>
            <Text style={styles.statNumber}>{stats.totalIssues}</Text>
            <Text style={styles.statLabel}>Total Issues</Text>
          </BlurView>
          <BlurView intensity={30} tint="light" style={styles.statCard}>
            <LinearGradient colors={['#F59E0B', '#D97706']} style={styles.statIcon}>
              <Clock size={20} color="#FFFFFF" />
            </LinearGradient>
            <Text style={styles.statNumber}>{stats.pendingReview}</Text>
            <Text style={styles.statLabel}>Pending Review</Text>
          </BlurView>
          <BlurView intensity={30} tint="light" style={styles.statCard}>
            <LinearGradient colors={['#8B5CF6', '#7C3AED']} style={styles.statIcon}>
              <Building size={20} color="#FFFFFF" />
            </LinearGradient>
            <Text style={styles.statNumber}>{stats.assignedToDepartments}</Text>
            <Text style={styles.statLabel}>Assigned</Text>
          </BlurView>
          <BlurView intensity={30} tint="light" style={styles.statCard}>
            <LinearGradient colors={['#10B981', '#059669']} style={styles.statIcon}>
              <CheckCircle size={20} color="#FFFFFF" />
            </LinearGradient>
            <Text style={styles.statNumber}>{stats.resolved}</Text>
            <Text style={styles.statLabel}>Resolved</Text>
          </BlurView>
        </View>
      </BlurView>

      {/* Performance Metrics */}
      <BlurView intensity={60} tint="light" style={styles.performanceSection}>
        <Text style={styles.sectionTitle}>Performance Metrics</Text>
        <View style={styles.performanceGrid}>
          <BlurView intensity={30} tint="light" style={styles.performanceCard}>
            <LinearGradient colors={['#10B981', '#059669']} style={styles.performanceIcon}>
              <TrendingUp size={18} color="#FFFFFF" />
            </LinearGradient>
            <Text style={styles.performanceValue}>{stats.avgResolutionTime}</Text>
            <Text style={styles.performanceLabel}>Avg Resolution Time</Text>
          </BlurView>
          <BlurView intensity={30} tint="light" style={styles.performanceCard}>
            <LinearGradient colors={['#8B5CF6', '#7C3AED']} style={styles.performanceIcon}>
              <Users size={18} color="#FFFFFF" />
            </LinearGradient>
            <Text style={styles.performanceValue}>{dashboardData.departments.length}</Text>
            <Text style={styles.performanceLabel}>Active Departments</Text>
          </BlurView>
        </View>
      </BlurView>

      {/* Admin Menu */}
      <BlurView intensity={60} tint="light" style={styles.menuSection}>
        <Text style={styles.sectionTitle}>Administration Tools</Text>
        <View style={styles.menuGrid}>
          {menuItems.map((item) => {
            const IconComponent = item.icon;
            return (
              <BlurView
                key={item.id}
                intensity={30}
                tint="light"
                style={styles.menuItem}
              >
                <TouchableOpacity
                  style={styles.menuItemContent}
                  onPress={() => router.push(item.route)}
                  activeOpacity={0.7}
                >
                  <LinearGradient
                    colors={[item.color, item.color + 'CC']}
                    style={styles.menuIcon}
                  >
                    <IconComponent size={24} color="#FFFFFF" />
                  </LinearGradient>
                  <View style={styles.menuContent}>
                    <Text style={styles.menuTitle}>{item.title}</Text>
                    <Text style={styles.menuDescription}>{item.description}</Text>
                  </View>
                  {item.badge > 0 && (
                    <View style={styles.menuBadge}>
                      <Text style={styles.menuBadgeText}>{item.badge}</Text>
                    </View>
                  )}
                  <View style={styles.menuArrow}>
                    <Text style={styles.arrowText}>›</Text>
                  </View>
                </TouchableOpacity>
              </BlurView>
            );
          })}
        </View>
      </BlurView>
      </ScrollView>
    </View>
  );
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
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: '#F8FAFC',
    gap: 12,
  },
  loadingText: {
    fontSize: 16,
    color: '#6B7280',
    fontWeight: '500',
  },
  statsSection: {
    margin: 20,
    borderRadius: 20,
    padding: 20,
    borderWidth: 1,
    borderColor: 'rgba(59, 130, 246, 0.1)',
    elevation: 6,
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 3 },
    shadowOpacity: 0.1,
    shadowRadius: 12,
  },
  sectionTitle: {
    fontSize: 18,
    fontWeight: '700',
    color: '#111827',
    marginBottom: 16,
  },
  statsGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 12,
  },
  statCard: {
    flex: 1,
    minWidth: '45%',
    padding: 18,
    borderRadius: 16,
    alignItems: 'center',
    borderWidth: 1,
    borderColor: 'rgba(59, 130, 246, 0.1)',
    elevation: 3,
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.08,
    shadowRadius: 8,
  },
  statIcon: {
    width: 40,
    height: 40,
    borderRadius: 20,
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: 12,
    elevation: 3,
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.15,
    shadowRadius: 4,
  },
  statNumber: {
    fontSize: 22,
    fontWeight: '700',
    color: '#111827',
    marginBottom: 4,
  },
  statLabel: {
    fontSize: 13,
    color: '#6B7280',
    fontWeight: '500',
    textAlign: 'center',
  },
  performanceSection: {
    marginHorizontal: 20,
    marginBottom: 20,
    borderRadius: 20,
    padding: 20,
    borderWidth: 1,
    borderColor: 'rgba(59, 130, 246, 0.1)',
    elevation: 6,
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 3 },
    shadowOpacity: 0.1,
    shadowRadius: 12,
  },
  performanceGrid: {
    flexDirection: 'row',
    gap: 12,
  },
  performanceCard: {
    flex: 1,
    padding: 18,
    borderRadius: 16,
    alignItems: 'center',
    borderWidth: 1,
    borderColor: 'rgba(59, 130, 246, 0.1)',
    elevation: 3,
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.08,
    shadowRadius: 8,
  },
  performanceIcon: {
    width: 36,
    height: 36,
    borderRadius: 18,
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: 10,
    elevation: 2,
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.1,
    shadowRadius: 2,
  },
  performanceValue: {
    fontSize: 16,
    fontWeight: '700',
    color: '#111827',
    marginBottom: 4,
  },
  performanceLabel: {
    fontSize: 13,
    color: '#6B7280',
    fontWeight: '500',
    textAlign: 'center',
  },
  menuSection: {
    marginHorizontal: 20,
    marginBottom: 20,
    borderRadius: 20,
    padding: 20,
    borderWidth: 1,
    borderColor: 'rgba(59, 130, 246, 0.1)',
    elevation: 6,
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 3 },
    shadowOpacity: 0.1,
    shadowRadius: 12,
  },
  menuGrid: {
    gap: 4,
  },
  menuItem: {
    borderRadius: 16,
    marginBottom: 8,
    borderWidth: 1,
    borderColor: 'rgba(59, 130, 246, 0.1)',
    elevation: 2,
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.06,
    shadowRadius: 6,
  },
  menuItemContent: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: 18,
    paddingHorizontal: 18,
  },
  menuIcon: {
    width: 52,
    height: 52,
    borderRadius: 16,
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: 16,
    elevation: 3,
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.15,
    shadowRadius: 4,
  },
  menuContent: {
    flex: 1,
  },
  menuTitle: {
    fontSize: 17,
    fontWeight: '600',
    color: '#111827',
    marginBottom: 2,
  },
  menuDescription: {
    fontSize: 15,
    color: '#6B7280',
  },
  menuBadge: {
    backgroundColor: '#EF4444',
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 12,
    marginRight: 8,
  },
  menuBadgeText: {
    color: '#FFFFFF',
    fontSize: 12,
    fontWeight: '700',
  },
  menuArrow: {
    marginLeft: 12,
  },
  arrowText: {
    fontSize: 28,
    color: '#9CA3AF',
    fontWeight: '300',
  },
});
