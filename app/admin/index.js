import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  ScrollView,
  StyleSheet,
  TouchableOpacity,
  ActivityIndicator,
  Alert,
} from 'react-native';
import { useRouter } from 'expo-router';
import {
  MessageSquare,
  Building,
  LogOut,
  Shield,
  Activity,
  TrendingUp,
  FileText,
  Settings,
  Users,
  ListIcon,
  BarChart3,
} from 'lucide-react-native';
import { LinearGradient } from "expo-linear-gradient";
import { BlurView } from "expo-blur";
import {
  getIssues,
  getCurrentUser,
  getUserProfile,
  signOut,
} from '../../lib/supabase';
import ModernNavbar from '../../components/navigation/ModernNavbar';

export default function AdminHome() {
  const router = useRouter();
  const [user, setUser] = useState(null);
  const [profile, setProfile] = useState(null);
  const [loading, setLoading] = useState(true);
  const [issueCounts, setIssueCounts] = useState({
    total: 0,
    pending: 0,
    inProgress: 0,
    resolved: 0,
  });

  useEffect(() => {
    checkAdminAccess();
  }, []);

  const checkAdminAccess = async () => {
    try {
      const { user: currentUser, error: userError } = await getCurrentUser();
      if (userError || !currentUser) {
        Alert.alert('Access Denied', 'Please sign in to access admin panel');
        router.replace('/auth');
        return;
      }

      const { data: profileData, error: profileError } = await getUserProfile(
        currentUser.id
      );
      if (profileError || !profileData || profileData.user_type !== 'admin') {
        Alert.alert('Access Denied', 'You do not have admin privileges');
        router.replace('/(tabs)');
        return;
      }

      setUser(currentUser);
      setProfile(profileData);
      await loadDashboardData();
    } catch (error) {
      console.error('Error checking admin access:', error);
      router.replace('/auth');
    }
  };

  const loadDashboardData = async () => {
    try {
      setLoading(true);
      const { data } = await getIssues();
      const counts = { total: 0, pending: 0, inProgress: 0, resolved: 0 };
      if (data) {
        counts.total = data.length;
        counts.pending = data.filter((i) => i.status === 'pending').length;
        counts.inProgress = data.filter(
          (i) => i.status === 'in-progress'
        ).length;
        counts.resolved = data.filter((i) => i.status === 'resolved').length;
      }
      setIssueCounts(counts);
      setLoading(false);
    } catch (error) {
      console.error('Error loading dashboard data:', error);
      setLoading(false);
    }
  };

  const handleLogout = async () => {
    Alert.alert('Logout', 'Are you sure you want to logout?', [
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
        },
      },
    ]);
  };

  const adminMenuItems = [
    {
      id: 'dashboard',
      title: 'Enhanced Dashboard',
      description: 'Comprehensive admin overview',
      icon: BarChart3,
      color: '#1E40AF',
      route: '/admin/dashboard',
    },
    {
      id: 'issues',
      title: 'Issue Management',
      description: 'View and manage all reported issues',
      icon: ListIcon,
      color: '#EF4444',
      route: '/admin/issues',
    },
    {
      id: 'users',
      title: 'User Management',
      description: 'Manage users and permissions',
      icon: Users,
      color: '#10B981',
      route: '/admin/users',
    },
    {
      id: 'analytics',
      title: 'Analytics & Reports',
      description: 'Data insights and performance metrics',
      icon: TrendingUp,
      color: '#8B5CF6',
      route: '/admin/analytics',
    },
    {
      id: 'feedback',
      title: 'Feedback Management',
      description: 'Handle user feedback and responses',
      icon: MessageSquare,
      color: '#F59E0B',
      route: '/admin/feedback-management',
    },
    {
      id: 'contacts',
      title: 'Municipal Contacts',
      description: 'Manage official contact information',
      icon: Building,
      color: '#06B6D4',
      route: '/admin/municipal-contacts',
    },
    {
      id: 'settings',
      title: 'System Settings',
      description: 'Configure system preferences',
      icon: Settings,
      color: '#6B7280',
      route: '/admin/settings',
    },
  ];

  if (loading) {
    return (
      <View style={styles.loadingContainer}>
        <LinearGradient
          colors={['rgba(59, 130, 246, 0.1)', 'rgba(147, 197, 253, 0.05)']}
          style={styles.loadingGradient}
        />
        <ActivityIndicator color="#1E40AF" size="large" />
        <Text style={styles.loadingText}>Loading admin panel...</Text>
      </View>
    );
  }

  return (
    <View style={styles.container}>
      <ModernNavbar 
        title="Admin Control Panel"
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
        contentContainerStyle={{ paddingBottom: 24 }}
      >

      {/* Quick Stats */}
      <BlurView intensity={60} tint="light" style={styles.statsSection}>
        <Text style={styles.sectionTitle}>Quick Overview</Text>
        <View style={styles.statsGrid}>
          <BlurView intensity={30} tint="light" style={styles.statCard}>
            <LinearGradient colors={['#EF4444', '#DC2626']} style={styles.statIcon}>
              <Activity size={20} color="#FFFFFF" />
            </LinearGradient>
            <Text style={styles.statNumber}>{issueCounts.total}</Text>
            <Text style={styles.statLabel}>Total Issues</Text>
          </BlurView>
          <BlurView intensity={30} tint="light" style={styles.statCard}>
            <LinearGradient colors={['#F59E0B', '#D97706']} style={styles.statIcon}>
              <Activity size={20} color="#FFFFFF" />
            </LinearGradient>
            <Text style={styles.statNumber}>{issueCounts.pending}</Text>
            <Text style={styles.statLabel}>Pending</Text>
          </BlurView>
          <BlurView intensity={30} tint="light" style={styles.statCard}>
            <LinearGradient colors={['#1E40AF', '#1E3A8A']} style={styles.statIcon}>
              <Activity size={20} color="#FFFFFF" />
            </LinearGradient>
            <Text style={styles.statNumber}>{issueCounts.inProgress}</Text>
            <Text style={styles.statLabel}>In Progress</Text>
          </BlurView>
          <BlurView intensity={30} tint="light" style={styles.statCard}>
            <LinearGradient colors={['#10B981', '#059669']} style={styles.statIcon}>
              <Activity size={20} color="#FFFFFF" />
            </LinearGradient>
            <Text style={styles.statNumber}>{issueCounts.resolved}</Text>
            <Text style={styles.statLabel}>Resolved</Text>
          </BlurView>
        </View>
      </BlurView>

      {/* Admin Menu */}
      <BlurView intensity={60} tint="light" style={styles.menuSection}>
        <Text style={styles.sectionTitle}>Administration Tools</Text>
        <View style={styles.menuGrid}>
          {adminMenuItems.map((item) => {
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
  menuArrow: {
    marginLeft: 12,
  },
  arrowText: {
    fontSize: 28,
    color: '#9CA3AF',
    fontWeight: '300',
  },
});
