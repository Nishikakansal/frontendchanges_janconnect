import { useState, useEffect } from 'react';
import { View, Text, StyleSheet, ScrollView, TouchableOpacity, TextInput, Alert, RefreshControl, Modal, Image } from 'react-native';
import { useRouter } from 'expo-router';
import { 
  FileText, DollarSign, Clock, CircleCheck as CheckCircle, TriangleAlert as AlertTriangle, 
  Search, Plus, Settings, LogOut, MapPin, Calendar, User, Building, Award, TrendingUp,
  Activity, X, Camera, Upload, Users
} from 'lucide-react-native';
import { LinearGradient } from "expo-linear-gradient";
import { BlurView } from "expo-blur";
import { 
  getCurrentUser, 
  getUserProfile, 
  getTenders, 
  getUserBids, 
  createBid, 
  signOut,
  getContractorTenders,
  createWorkProgress,
  getWorkProgressByTender,
  startWork
} from '../lib/supabase';
import * as ImagePicker from 'expo-image-picker';
import { uploadMultipleImages } from '../lib/cloudinary';
import ModernNavbar from '../components/navigation/ModernNavbar';

export default function TenderDashboard() {
  const router = useRouter();
  const [user, setUser] = useState(null);
  const [profile, setProfile] = useState(null);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [selectedFilter, setSelectedFilter] = useState('available');
  const [showBidForm, setShowBidForm] = useState(false);
  const [selectedTender, setSelectedTender] = useState(null);
  const [bidAmount, setBidAmount] = useState('');
  const [bidDetails, setBidDetails] = useState('');
  const [tenders, setTenders] = useState([]);
  const [userBids, setUserBids] = useState([]);
  const [contractorTenders, setContractorTenders] = useState([]);
  const [showWorkModal, setShowWorkModal] = useState(false);
  const [selectedTenderForWork, setSelectedTenderForWork] = useState(null);
  const [workData, setWorkData] = useState({
    title: '',
    description: '',
    progressPercentage: 100,
    images: []
  });
  const [submittingWork, setSubmittingWork] = useState(false);
  const [selectedImages, setSelectedImages] = useState([]);
  const [stats, setStats] = useState({
    availableTenders: 0,
    activeBids: 0,
    wonContracts: 0,
    activeProjects: 0,
    completedProjects: 0,
    totalEarnings: 0,
    completionRate: 0,
    avgBidValue: 0,
  });

  useEffect(() => {
    checkContractorAccess();
  }, []);

  useEffect(() => {
    if (user && profile) {
      loadDashboardData();
    }
  }, [user, profile, selectedFilter]);

  const checkContractorAccess = async () => {
    try {
      const { user: currentUser, error: userError } = await getCurrentUser();
      if (userError || !currentUser) {
        Alert.alert('Access Denied', 'Please sign in to access contractor dashboard');
        router.replace('/auth');
        return;
      }

      const { data: profileData, error: profileError } = await getUserProfile(currentUser.id);
      if (profileError || !profileData || profileData.user_type !== 'tender') {
        Alert.alert('Access Denied', 'You do not have contractor privileges');
        router.replace('/(tabs)');
        return;
      }

      setUser(currentUser);
      setProfile(profileData);
    } catch (error) {
      console.error('Error checking contractor access:', error);
      router.replace('/auth');
    }
  };

  const loadDashboardData = async () => {
    try {
      setLoading(true);
      
      const [tendersResult, bidsResult, contractorTendersResult] = await Promise.all([
        getTenders(),
        getUserBids(),
        getContractorTenders()
      ]);

      setTenders(tendersResult.data || []);
      if (bidsResult.data) setUserBids(bidsResult.data);
      setContractorTenders(contractorTendersResult.data || []);

      // Calculate stats
      const availableTenders = tendersResult.data?.filter(t => t.status === 'available').length || 0;
      const activeBids = bidsResult.data?.filter(b => b.status === 'submitted').length || 0;
      const wonContracts = bidsResult.data?.filter(b => b.status === 'accepted').length || 0;
      const activeProjects = contractorTendersResult.data?.filter(t => t.workflow_stage === 'work_in_progress').length || 0;
      const completedProjects = contractorTendersResult.data?.filter(t => t.workflow_stage === 'verified').length || 0;
      
      setStats({
        availableTenders,
        activeBids,
        wonContracts,
        activeProjects,
        completedProjects,
        totalEarnings: wonContracts * 15000, // Placeholder calculation
        completionRate: wonContracts > 0 ? Math.round((completedProjects / wonContracts) * 100) : 0,
        avgBidValue: bidsResult.data?.length > 0 ? 
          bidsResult.data.reduce((sum, bid) => sum + (bid.amount || 0), 0) / bidsResult.data.length : 0
      });

    } catch (error) {
      console.error('Error loading dashboard data:', error);
      Alert.alert('Error', 'Failed to load dashboard data');
    } finally {
      setLoading(false);
    }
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

  const filters = [
    { id: 'available', label: 'Available', count: stats.availableTenders },
    { id: 'bidded', label: 'My Bids', count: stats.activeBids },
    { id: 'won', label: 'Won', count: stats.wonContracts },
    { id: 'active', label: 'Active Projects', count: stats.activeProjects },
    { id: 'completed', label: 'Completed', count: stats.completedProjects },
  ];

  const getCategoryColor = (category) => {
    const colors = {
      roads: '#EF4444',
      utilities: '#F59E0B',
      maintenance: '#10B981',
      parks: '#8B5CF6',
      environment: '#06B6D4',
    };
    return colors[category] || '#6B7280';
  };

  const getPriorityColor = (priority) => {
    switch (priority) {
      case 'high': return '#EF4444';
      case 'medium': return '#F59E0B';
      case 'low': return '#10B981';
      default: return '#6B7280';
    }
  };

  const getStatusColor = (status) => {
    switch (status) {
      case 'available': return '#1E40AF';
      case 'bidded': return '#F59E0B';
      case 'won': return '#10B981';
      case 'completed': return '#6B7280';
      default: return '#6B7280';
    }
  };

  const getStatusIcon = (status) => {
    switch (status) {
      case 'available': return <FileText size={16} color="#1E40AF" />;
      case 'bidded': return <Clock size={16} color="#F59E0B" />;
      case 'won': return <CheckCircle size={16} color="#10B981" />;
      case 'completed': return <CheckCircle size={16} color="#6B7280" />;
      default: return <AlertTriangle size={16} color="#6B7280" />;
    }
  };

  const handleBid = (tender) => {
    setSelectedTender(tender);
    setShowBidForm(true);
    setBidAmount('');
    setBidDetails('');
  };

  const submitBid = async () => {
    if (!bidAmount || !bidDetails) {
      Alert.alert('Error', 'Please fill in all bid information');
      return;
    }

    try {
      const bidData = {
        tender_id: selectedTender.id,
        amount: parseFloat(bidAmount),
        details: bidDetails,
        timeline: '30 days', // Default timeline
        methodology: bidDetails,
        status: 'submitted'
      };

      const { error } = await createBid(bidData);
      if (error) throw error;

      Alert.alert(
        'Bid Submitted',
        `Your bid of $${bidAmount} has been submitted successfully!`,
        [
          {
            text: 'OK',
            onPress: () => {
              setShowBidForm(false);
              setSelectedTender(null);
              setBidAmount('');
              setBidDetails('');
              loadDashboardData(); // Refresh data
            },
          },
        ]
      );
    } catch (error) {
      console.error('Error submitting bid:', error);
      Alert.alert('Error', 'Failed to submit bid: ' + error.message);
    }
  };

  const handleStartWork = async (tender) => {
    try {
      const { error } = await startWork(tender.id);
      if (error) throw error;
      
      Alert.alert('Success', 'Work has been started. You can now submit progress updates.');
      await loadDashboardData();
    } catch (error) {
      console.error('Error starting work:', error);
      Alert.alert('Error', 'Failed to start work');
    }
  };

  const handleSubmitCompletion = (tender) => {
    setSelectedTenderForWork(tender);
    setWorkData({
      title: 'Work Completion Report',
      description: '',
      progressPercentage: 100,
      images: []
    });
    setSelectedImages([]);
    setShowWorkModal(true);
  };

  const pickImages = async () => {
    const result = await ImagePicker.launchImageLibraryAsync({
      mediaTypes: ImagePicker.MediaTypeOptions.Images,
      allowsMultipleSelection: true,
      aspect: [4, 3],
      quality: 0.8,
    });

    if (!result.canceled) {
      setSelectedImages([...selectedImages, ...result.assets]);
    }
  };

  const takePhoto = async () => {
    const result = await ImagePicker.launchCameraAsync({
      aspect: [4, 3],
      quality: 0.8,
    });

    if (!result.canceled) {
      setSelectedImages([...selectedImages, ...result.assets]);
    }
  };

  const removeImage = (index) => {
    setSelectedImages(selectedImages.filter((_, i) => i !== index));
  };

  const submitWorkCompletion = async () => {
    if (!workData.description) {
      Alert.alert('Error', 'Please provide completion details');
      return;
    }

    try {
      setSubmittingWork(true);

      // Upload images if any
      let imageUrls = [];
      if (selectedImages.length > 0) {
        const imageUris = selectedImages.map(img => img.uri);
        const uploadResult = await uploadMultipleImages(imageUris);
        
        if (uploadResult.successful.length > 0) {
          imageUrls = uploadResult.successful.map(result => result.url);
        }
      }

      // Create work progress entry
      const progressData = {
        tender_id: selectedTenderForWork.id,
        progress_type: 'completion',
        title: workData.title,
        description: workData.description,
        progress_percentage: 100,
        images: imageUrls,
        requires_verification: true,
        status: 'submitted'
      };

      const { error } = await createWorkProgress(progressData);
      if (error) throw error;

      Alert.alert(
        'Work Completion Submitted',
        'Your work completion has been submitted for department review. You will be notified once it is verified.',
        [
          {
            text: 'OK',
            onPress: () => {
              setShowWorkModal(false);
              setSelectedTenderForWork(null);
              loadDashboardData();
            }
          }
        ]
      );
    } catch (error) {
      console.error('Error submitting work completion:', error);
      Alert.alert('Error', 'Failed to submit work completion: ' + error.message);
    } finally {
      setSubmittingWork(false);
    }
  };

  const filteredTenders = tenders.filter(tender => {
    switch (selectedFilter) {
      case 'available': return tender.status === 'available';
      case 'bidded': return userBids.some(bid => bid.tender_id === tender.id && bid.status === 'submitted');
      case 'won': return contractorTenders.filter(t => t.my_bid?.[0]?.status === 'accepted');
      case 'active': return contractorTenders.filter(t => t.workflow_stage === 'work_in_progress');
      case 'completed': return contractorTenders.filter(t => t.workflow_stage === 'verified');
      default: return true;
    }
  });

  // Use appropriate data source based on filter
  const displayTenders = ['won', 'active', 'completed'].includes(selectedFilter) 
    ? filteredTenders 
    : tenders.filter(tender => {
        switch (selectedFilter) {
          case 'available': return tender.status === 'available';
          case 'bidded': return userBids.some(bid => bid.tender_id === tender.id);
          default: return true;
        }
      });

  const formatCurrency = (amount) => {
    return new Intl.NumberFormat('en-US', {
      style: 'currency',
      currency: 'USD',
      minimumFractionDigits: 0,
      maximumFractionDigits: 0,
    }).format(amount);
  };

  const formatDate = (dateString) => {
    return new Date(dateString).toLocaleDateString('en-US', {
      month: 'short',
      day: 'numeric',
      year: 'numeric'
    });
  };

  if (loading) {
    return (
      <View style={styles.loadingContainer}>
        <LinearGradient
          colors={['rgba(59, 130, 246, 0.1)', 'rgba(147, 197, 253, 0.05)']}
          style={styles.loadingGradient}
        />
        <Text style={styles.loadingText}>Loading contractor dashboard...</Text>
      </View>
    );
  }

  return (
    <View style={styles.container}>
      <ModernNavbar 
        title="Contractor Portal"
        showMenu={false}
        showNotifications={true}
        showProfile={true}
        rightActions={[
          {
            icon: <Search size={20} color="#FFFFFF" />,
            onPress: () => {}
          },
          {
            icon: <Settings size={20} color="#FFFFFF" />,
            onPress: () => {}
          },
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

      {/* Stats Overview */}
      <BlurView intensity={60} tint="light" style={styles.statsSection}>
        <Text style={styles.sectionTitle}>Business Overview</Text>
        <View style={styles.statsGrid}>
          <BlurView intensity={30} tint="light" style={styles.statCard}>
            <LinearGradient colors={['#1E40AF', '#1E3A8A']} style={styles.statIcon}>
              <FileText size={18} color="#FFFFFF" />
            </LinearGradient>
            <View style={styles.statContent}>
              <Text style={styles.statNumber}>{stats.availableTenders}</Text>
              <Text style={styles.statLabel}>Available Tenders</Text>
            </View>
          </BlurView>
          
          <BlurView intensity={30} tint="light" style={styles.statCard}>
            <LinearGradient colors={['#F59E0B', '#D97706']} style={styles.statIcon}>
              <Clock size={18} color="#FFFFFF" />
            </LinearGradient>
            <View style={styles.statContent}>
              <Text style={styles.statNumber}>{stats.activeBids}</Text>
              <Text style={styles.statLabel}>Active Bids</Text>
            </View>
          </BlurView>
          
          <BlurView intensity={30} tint="light" style={styles.statCard}>
            <LinearGradient colors={['#10B981', '#059669']} style={styles.statIcon}>
              <Award size={18} color="#FFFFFF" />
            </LinearGradient>
            <View style={styles.statContent}>
              <Text style={styles.statNumber}>{stats.wonContracts}</Text>
              <Text style={styles.statLabel}>Won Contracts</Text>
            </View>
          </BlurView>
          
          <BlurView intensity={30} tint="light" style={styles.statCard}>
            <LinearGradient colors={['#8B5CF6', '#7C3AED']} style={styles.statIcon}>
              <Activity size={18} color="#FFFFFF" />
            </LinearGradient>
            <View style={styles.statContent}>
              <Text style={styles.statNumber}>{stats.activeProjects}</Text>
              <Text style={styles.statLabel}>Active Projects</Text>
            </View>
          </BlurView>
          
          <BlurView intensity={30} tint="light" style={styles.statCard}>
            <LinearGradient colors={['#06B6D4', '#0891B2']} style={styles.statIcon}>
              <CheckCircle size={18} color="#FFFFFF" />
            </LinearGradient>
            <View style={styles.statContent}>
              <Text style={styles.statNumber}>{stats.completedProjects}</Text>
              <Text style={styles.statLabel}>Completed</Text>
            </View>
          </BlurView>
        </View>
      </BlurView>

      {/* Filters */}
      <BlurView intensity={60} tint="light" style={styles.filtersSection}>
        <Text style={styles.sectionTitle}>Tender Opportunities</Text>
        <ScrollView horizontal showsHorizontalScrollIndicator={false}>
          <View style={styles.filtersList}>
            {filters.map((filter) => (
              <TouchableOpacity
                key={filter.id}
                style={[
                  styles.filterChip,
                  selectedFilter === filter.id && styles.filterChipActive,
                ]}
                onPress={() => setSelectedFilter(filter.id)}
              >
                <Text
                  style={[
                    styles.filterChipText,
                    selectedFilter === filter.id && styles.filterChipTextActive,
                  ]}
                >
                  {filter.label}
                </Text>
                <View style={styles.filterChipBadge}>
                  <Text style={styles.filterChipBadgeText}>{filter.count}</Text>
                </View>
              </TouchableOpacity>
            ))}
          </View>
        </ScrollView>
      </BlurView>

      {/* Tenders List */}
      <BlurView intensity={60} tint="light" style={styles.tendersSection}>
        <View style={styles.tendersList}>
          {displayTenders.map((tender) => (
            <BlurView key={tender.id} intensity={40} tint="light" style={styles.tenderCard}>
              {/* Tender Header */}
              <View style={styles.tenderHeader}>
                <View style={styles.tenderStatus}>
                  {getStatusIcon(tender.status)}
                  <Text style={[styles.statusText, { color: getStatusColor(tender.status) }]}>
                    {tender.workflow_stage?.replace('_', ' ').toUpperCase() || tender.status.toUpperCase()}
                  </Text>
                </View>
                <View style={styles.tenderMeta}>
                  <View style={[styles.priorityBadge, { backgroundColor: getPriorityColor(tender.priority) }]}>
                    <Text style={styles.priorityText}>{tender.priority.toUpperCase()}</Text>
                  </View>
                  <View style={[styles.categoryBadge, { backgroundColor: getCategoryColor(tender.category) + '20' }]}>
                    <Text style={[styles.categoryText, { color: getCategoryColor(tender.category) }]}>
                      {tender.category}
                    </Text>
                  </View>
                </View>
              </View>

              {/* Tender Title and Description */}
              <Text style={styles.tenderTitle}>{tender.title}</Text>
              <Text style={styles.tenderDescription}>{tender.description}</Text>

              {/* Department Info */}
              {tender.department && (
                <View style={styles.departmentInfo}>
                  <Building size={14} color="#8B5CF6" />
                  <Text style={styles.departmentText}>
                    Posted by: {tender.department.name}
                  </Text>
                </View>
              )}

              {/* Source Issue Info */}
              {tender.source_issue && (
                <View style={styles.sourceIssueInfo}>
                  <AlertTriangle size={14} color="#F59E0B" />
                  <Text style={styles.sourceIssueText}>
                    Related to: {tender.source_issue.title}
                  </Text>
                </View>
              )}

              {/* Tender Details */}
              <View style={styles.tenderDetails}>
                <View style={styles.detailRow}>
                  <MapPin size={14} color="#6B7280" />
                  <Text style={styles.detailText}>
                    Location: {tender.source_issue?.location_name || tender.location || 'Not specified'}
                  </Text>
                </View>
                <View style={styles.detailRow}>
                  <DollarSign size={14} color="#10B981" />
                  <Text style={styles.detailText}>
                    Budget: {formatCurrency(tender.estimated_budget_min)} - {formatCurrency(tender.estimated_budget_max)}
                  </Text>
                </View>
                <View style={styles.detailRow}>
                  <Calendar size={14} color="#F59E0B" />
                  <Text style={styles.detailText}>Deadline: {formatDate(tender.deadline_date)}</Text>
                </View>
                <View style={styles.detailRow}>
                  <Users size={14} color="#8B5CF6" />
                  <Text style={styles.detailText}>
                    {tender.bids?.length || 0} total bids • Submission deadline: {formatDate(tender.submission_deadline)}
                  </Text>
                </View>
              </View>

              {/* Requirements */}
              {tender.requirements && tender.requirements.length > 0 && (
                <View style={styles.requirementsSection}>
                  <Text style={styles.requirementsTitle}>Requirements:</Text>
                  {tender.requirements.map((req, index) => (
                    <Text key={index} style={styles.requirement}>• {req}</Text>
                  ))}
                </View>
              )}

              {/* Tender Info */}
              <View style={styles.tenderInfo}>
                <Text style={styles.tenderInfoText}>
                  Posted {formatDate(tender.created_at)} • {tender.bids?.length || 0} bids
                </Text>
              </View>

              {/* My Bid Info */}
              {(userBids.find(bid => bid.tender_id === tender.id) || tender.my_bid?.[0]) && (
                <View style={styles.myBidInfo}>
                  <Text style={styles.myBidText}>
                    Your bid: {formatCurrency((userBids.find(bid => bid.tender_id === tender.id) || tender.my_bid?.[0])?.amount)}
                    {((userBids.find(bid => bid.tender_id === tender.id) || tender.my_bid?.[0])?.status === 'accepted') && ` • Awarded`}
                  </Text>
                </View>
              )}

              {/* Work Progress Info */}
              {tender.work_progress && tender.work_progress.length > 0 && (
                <View style={styles.workProgressInfo}>
                  <Text style={styles.workProgressTitle}>Latest Progress:</Text>
                  {tender.work_progress.slice(0, 1).map(progress => (
                    <Text key={progress.id} style={styles.workProgressText}>
                      {progress.progress_type} - {progress.progress_percentage}% • {progress.status}
                    </Text>
                  ))}
                </View>
              )}

              {/* Action Buttons */}
              <View style={styles.tenderActions}>
                {tender.status === 'available' && !userBids.find(bid => bid.tender_id === tender.id) && (
                  <TouchableOpacity
                    style={styles.bidButton}
                    onPress={() => handleBid(tender)}
                  >
                    <LinearGradient colors={['#1E40AF', '#1E3A8A']} style={styles.bidButtonGradient}>
                      <Plus size={16} color="#FFFFFF" />
                      <Text style={styles.bidButtonText}>Submit Bid</Text>
                    </LinearGradient>
                  </TouchableOpacity>
                )}

                {/* Start Work Button */}
                {tender.workflow_stage === 'awarded' && tender.awarded_contractor_id === user?.id && (
                  <TouchableOpacity
                    style={styles.startWorkButton}
                    onPress={() => handleStartWork(tender)}
                  >
                    <LinearGradient colors={['#F59E0B', '#D97706']} style={styles.startWorkButtonGradient}>
                      <Activity size={16} color="#FFFFFF" />
                      <Text style={styles.startWorkButtonText}>Start Work</Text>
                    </LinearGradient>
                  </TouchableOpacity>
                )}

                {/* Submit Completion Button */}
                {tender.workflow_stage === 'work_in_progress' && tender.awarded_contractor_id === user?.id && (
                  <TouchableOpacity
                    style={styles.completeWorkButton}
                    onPress={() => handleSubmitCompletion(tender)}
                  >
                    <LinearGradient colors={['#10B981', '#059669']} style={styles.completeWorkButtonGradient}>
                      <CheckCircle size={16} color="#FFFFFF" />
                      <Text style={styles.completeWorkButtonText}>Submit Completion</Text>
                    </LinearGradient>
                  </TouchableOpacity>
                )}

                <TouchableOpacity style={styles.detailsButton}>
                  <Text style={styles.detailsButtonText}>View Details</Text>
                </TouchableOpacity>
              </View>
            </BlurView>
          ))}
        </View>
      </BlurView>

      {/* Bid Form Modal */}
      {showBidForm && selectedTender && (
        <Modal visible={showBidForm} transparent animationType="slide">
          <View style={styles.modalOverlay}>
            <BlurView intensity={80} tint="light" style={styles.modalContent}>
            <Text style={styles.modalTitle}>Submit Bid</Text>
            <Text style={styles.modalSubtitle}>{selectedTender.title}</Text>

            <View style={styles.bidForm}>
              <View style={styles.inputGroup}>
                <Text style={styles.inputLabel}>Bid Amount ($)</Text>
                <TextInput
                  style={styles.input}
                  placeholder="Enter your bid amount"
                  value={bidAmount}
                  onChangeText={setBidAmount}
                  keyboardType="numeric"
                />
              </View>

              <View style={styles.inputGroup}>
                <Text style={styles.inputLabel}>Bid Details</Text>
                <TextInput
                  style={[styles.input, styles.textArea]}
                  placeholder="Describe your approach, timeline, materials, etc."
                  value={bidDetails}
                  onChangeText={setBidDetails}
                  multiline
                  numberOfLines={4}
                />
              </View>
            </View>

            <View style={styles.modalActions}>
              <TouchableOpacity
                style={styles.cancelButton}
                onPress={() => setShowBidForm(false)}
              >
                <Text style={styles.cancelButtonText}>Cancel</Text>
              </TouchableOpacity>
              <TouchableOpacity
                style={styles.submitButton}
                onPress={submitBid}
              >
                <LinearGradient colors={['#1E40AF', '#1E3A8A']} style={styles.submitButtonGradient}>
                  <Text style={styles.submitButtonText}>Submit Bid</Text>
                </LinearGradient>
              </TouchableOpacity>
            </View>
            </BlurView>
          </View>
        </Modal>
      )}

      {/* Work Completion Modal */}
      <Modal visible={showWorkModal} transparent animationType="slide">
        <View style={styles.modalOverlay}>
          <BlurView intensity={80} tint="light" style={styles.modalContent}>
            <View style={styles.modalHeader}>
              <Text style={styles.modalTitle}>Submit Work Completion</Text>
              <TouchableOpacity onPress={() => setShowWorkModal(false)}>
                <X size={24} color="#6B7280" />
              </TouchableOpacity>
            </View>

            <ScrollView style={styles.modalForm}>
              <View style={styles.inputGroup}>
                <Text style={styles.inputLabel}>Completion Title</Text>
                <TextInput
                  style={styles.input}
                  value={workData.title}
                  onChangeText={(text) => setWorkData({...workData, title: text})}
                  placeholder="Work Completion Report"
                />
              </View>

              <View style={styles.inputGroup}>
                <Text style={styles.inputLabel}>Completion Details *</Text>
                <TextInput
                  style={[styles.input, styles.textArea]}
                  value={workData.description}
                  onChangeText={(text) => setWorkData({...workData, description: text})}
                  placeholder="Describe the completed work, materials used, quality standards met, and any additional notes..."
                  multiline
                  numberOfLines={4}
                />
              </View>

              {/* Photo Upload */}
              <View style={styles.inputGroup}>
                <Text style={styles.inputLabel}>Completion Photos</Text>
                <Text style={styles.mediaHint}>Upload photos showing the completed work</Text>
                <View style={styles.mediaContainer}>
                  <TouchableOpacity style={styles.mediaButton} onPress={takePhoto}>
                    <Camera size={20} color="#1E40AF" />
                    <Text style={styles.mediaButtonText}>Take Photo</Text>
                  </TouchableOpacity>
                  <TouchableOpacity style={styles.mediaButton} onPress={pickImages}>
                    <Upload size={20} color="#1E40AF" />
                    <Text style={styles.mediaButtonText}>Upload Photos</Text>
                  </TouchableOpacity>
                </View>

                {selectedImages.length > 0 && (
                  <ScrollView horizontal style={styles.imagePreview} showsHorizontalScrollIndicator={false}>
                    {selectedImages.map((image, index) => (
                      <View key={index} style={styles.imageContainer}>
                        <Image source={{ uri: image.uri }} style={styles.previewImage} />
                        <TouchableOpacity
                          style={styles.removeImageButton}
                          onPress={() => removeImage(index)}
                        >
                          <X size={16} color="#FFFFFF" />
                        </TouchableOpacity>
                      </View>
                    ))}
                  </ScrollView>
                )}
              </View>
            </ScrollView>

            <View style={styles.modalActions}>
              <TouchableOpacity
                style={styles.cancelButton}
                onPress={() => setShowWorkModal(false)}
              >
                <Text style={styles.cancelButtonText}>Cancel</Text>
              </TouchableOpacity>
              <TouchableOpacity
                style={[styles.submitButton, submittingWork && styles.submitButtonDisabled]}
                onPress={submitWorkCompletion}
                disabled={submittingWork}
              >
                <LinearGradient colors={['#10B981', '#059669']} style={styles.submitButtonGradient}>
                  <CheckCircle size={16} color="#FFFFFF" />
                  <Text style={styles.submitButtonText}>
                    {submittingWork ? 'Submitting...' : 'Submit Completion'}
                  </Text>
                </LinearGradient>
              </TouchableOpacity>
            </View>
          </BlurView>
        </View>
      </Modal>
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
  },
  loadingText: {
    fontSize: 16,
    color: '#6B7280',
    fontWeight: '500',
  },
  statsSection: {
    margin: 20,
    borderRadius: 20,
    padding: 24,
    borderWidth: 1,
    borderColor: 'rgba(59, 130, 246, 0.1)',
    elevation: 6,
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 3 },
    shadowOpacity: 0.1,
    shadowRadius: 12,
    marginBottom: 8,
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
  statContent: {
    alignItems: 'center',
  },
  statHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: 8,
  },
  statNumber: {
    fontSize: 20,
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
  filtersSection: {
    marginHorizontal: 20,
    borderRadius: 20,
    padding: 20,
    borderWidth: 1,
    borderColor: 'rgba(59, 130, 246, 0.1)',
    elevation: 4,
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.08,
    shadowRadius: 8,
    marginBottom: 8,
  },
  filtersList: {
    flexDirection: 'row',
    gap: 8,
  },
  filterChip: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: 'rgba(255, 255, 255, 0.8)',
    paddingHorizontal: 12,
    paddingVertical: 8,
    borderRadius: 16,
    borderWidth: 1,
    borderColor: 'rgba(59, 130, 246, 0.2)',
    gap: 6,
  },
  filterChipActive: {
    backgroundColor: '#3B82F6',
    borderColor: '#1E40AF',
  },
  filterChipText: {
    fontSize: 13,
    fontWeight: '500',
    color: '#6B7280',
  },
  filterChipTextActive: {
    color: '#FFFFFF',
  },
  filterChipBadge: {
    backgroundColor: 'rgba(107, 114, 128, 0.2)',
    paddingHorizontal: 6,
    paddingVertical: 2,
    borderRadius: 8,
    minWidth: 16,
    alignItems: 'center',
  },
  filterChipBadgeText: {
    fontSize: 10,
    fontWeight: '600',
    color: '#6B7280',
  },
  tendersSection: {
    marginHorizontal: 20,
    borderRadius: 20,
    padding: 24,
    borderWidth: 1,
    borderColor: 'rgba(59, 130, 246, 0.1)',
    elevation: 6,
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 3 },
    shadowOpacity: 0.1,
    shadowRadius: 12,
    marginBottom: 20,
  },
  tendersList: {
    gap: 20,
  },
  tenderCard: {
    padding: 20,
    borderRadius: 20,
    borderWidth: 1,
    borderColor: 'rgba(59, 130, 246, 0.1)',
    elevation: 4,
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.08,
    shadowRadius: 8,
  },
  tenderHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
    marginBottom: 12,
  },
  tenderStatus: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
  },
  statusText: {
    fontSize: 13,
    fontWeight: '600',
  },
  tenderMeta: {
    flexDirection: 'row',
    gap: 8,
  },
  priorityBadge: {
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 8,
  },
  priorityText: {
    color: '#FFFFFF',
    fontSize: 11,
    fontWeight: '700',
  },
  categoryBadge: {
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 8,
  },
  categoryText: {
    fontSize: 11,
    fontWeight: '600',
    textTransform: 'capitalize',
  },
  tenderTitle: {
    fontSize: 19,
    fontWeight: '700',
    color: '#111827',
    marginBottom: 8,
  },
  tenderDescription: {
    fontSize: 15,
    color: '#6B7280',
    lineHeight: 20,
    marginBottom: 16,
  },
  departmentInfo: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: 'rgba(139, 92, 246, 0.1)',
    paddingHorizontal: 12,
    paddingVertical: 8,
    borderRadius: 12,
    gap: 6,
    marginBottom: 8,
  },
  departmentText: {
    fontSize: 13,
    color: '#8B5CF6',
    fontWeight: '600',
  },
  sourceIssueInfo: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: 'rgba(245, 158, 11, 0.1)',
    paddingHorizontal: 12,
    paddingVertical: 8,
    borderRadius: 12,
    gap: 6,
    marginBottom: 12,
  },
  sourceIssueText: {
    fontSize: 13,
    color: '#D97706',
    fontWeight: '500',
  },
  tenderDetails: {
    gap: 8,
    marginBottom: 16,
  },
  detailRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  detailText: {
    fontSize: 15,
    color: '#374151',
  },
  requirementsSection: {
    marginBottom: 16,
  },
  requirementsTitle: {
    fontSize: 15,
    fontWeight: '600',
    color: '#111827',
    marginBottom: 8,
  },
  requirement: {
    fontSize: 13,
    color: '#6B7280',
    marginBottom: 4,
  },
  tenderInfo: {
    borderTopWidth: 1,
    borderTopColor: 'rgba(59, 130, 246, 0.1)',
    paddingTop: 12,
    marginBottom: 12,
  },
  tenderInfoText: {
    fontSize: 13,
    color: '#9CA3AF',
  },
  myBidInfo: {
    backgroundColor: 'rgba(59, 130, 246, 0.1)',
    paddingHorizontal: 12,
    paddingVertical: 8,
    borderRadius: 12,
    marginBottom: 16,
  },
  myBidText: {
    fontSize: 15,
    color: '#1E40AF',
    fontWeight: '600',
  },
  tenderActions: {
    flexDirection: 'row',
    gap: 8,
  },
  bidButton: {
    flex: 1,
    borderRadius: 12,
    overflow: 'hidden',
  },
  bidButtonGradient: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 12,
    gap: 6,
  },
  bidButtonText: {
    color: '#FFFFFF',
    fontSize: 15,
    fontWeight: '600',
  },
  startWorkButton: {
    flex: 1,
    borderRadius: 12,
    overflow: 'hidden',
  },
  startWorkButtonGradient: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 12,
    gap: 6,
  },
  startWorkButtonText: {
    color: '#FFFFFF',
    fontSize: 15,
    fontWeight: '600',
  },
  completeWorkButton: {
    flex: 1,
    borderRadius: 12,
    overflow: 'hidden',
  },
  completeWorkButtonGradient: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 12,
    gap: 6,
  },
  completeWorkButtonText: {
    color: '#FFFFFF',
    fontSize: 15,
    fontWeight: '600',
  },
  detailsButton: {
    backgroundColor: 'rgba(229, 231, 235, 0.8)',
    paddingVertical: 12,
    paddingHorizontal: 16,
    borderRadius: 12,
  },
  detailsButtonText: {
    color: '#374151',
    fontSize: 15,
    fontWeight: '600',
    textAlign: 'center',
  },
  workProgressInfo: {
    backgroundColor: 'rgba(59, 130, 246, 0.1)',
    paddingHorizontal: 12,
    paddingVertical: 8,
    borderRadius: 12,
    marginBottom: 16,
  },
  workProgressTitle: {
    fontSize: 13,
    fontWeight: '600',
    color: '#1E40AF',
    marginBottom: 4,
  },
  workProgressText: {
    fontSize: 13,
    color: '#1E40AF',
  },
  modalForm: {
    maxHeight: 400,
    paddingHorizontal: 20,
  },
  inputGroup: {
    marginBottom: 16,
  },
  inputLabel: {
    fontSize: 14,
    fontWeight: '600',
    color: '#111827',
    marginBottom: 6,
  },
  mediaHint: {
    fontSize: 12,
    color: '#6B7280',
    marginBottom: 12,
  },
  mediaContainer: {
    flexDirection: 'row',
    gap: 12,
    marginBottom: 16,
  },
  mediaButton: {
    flex: 1,
    backgroundColor: '#F0F9FF',
    borderWidth: 2,
    borderColor: '#1E40AF',
    borderStyle: 'dashed',
    borderRadius: 12,
    paddingVertical: 16,
    alignItems: 'center',
    gap: 6,
  },
  mediaButtonText: {
    fontSize: 12,
    fontWeight: '500',
    color: '#1E40AF',
  },
  imagePreview: {
    marginTop: 12,
  },
  imageContainer: {
    position: 'relative',
    marginRight: 12,
  },
  previewImage: {
    width: 80,
    height: 80,
    borderRadius: 8,
  },
  removeImageButton: {
    position: 'absolute',
    top: -8,
    right: -8,
    backgroundColor: '#EF4444',
    borderRadius: 12,
    width: 24,
    height: 24,
    justifyContent: 'center',
    alignItems: 'center',
  },
  modalOverlay: {
    flex: 1,
    backgroundColor: 'rgba(0, 0, 0, 0.5)',
    justifyContent: 'center',
    alignItems: 'center',
    padding: 20,
  },
  modalContent: {
    borderRadius: 24,
    padding: 24,
    width: '100%',
    maxWidth: 400,
    maxHeight: '90%',
    borderWidth: 1,
    borderColor: 'rgba(59, 130, 246, 0.2)',
  },
  modalHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 20,
  },
  modalTitle: {
    fontSize: 20,
    fontWeight: '700',
    color: '#111827',
  },
  modalSubtitle: {
    fontSize: 15,
    color: '#6B7280',
    marginBottom: 20,
  },
  bidForm: {
    gap: 16,
  },
  inputGroup: {
    marginBottom: 16,
  },
  inputLabel: {
    fontSize: 15,
    fontWeight: '600',
    color: '#111827',
    marginBottom: 8,
  },
  input: {
    backgroundColor: 'rgba(249, 250, 251, 0.8)',
    borderWidth: 1,
    borderRadius: 12,
  modalActions: {
    flexDirection: 'row',
    gap: 12,
    marginTop: 24,
  },
  cancelButton: {
    flex: 1,
    paddingVertical: 12,
    borderRadius: 12,
    alignItems: 'center',
    backgroundColor: 'rgba(229, 231, 235, 0.8)',
  },
  cancelButtonText: {
    color: '#374151',
    fontSize: 15,
    fontWeight: '600',
  },
  submitButton: {
    flex: 1,
    borderRadius: 12,
    overflow: 'hidden',
  },
  submitButtonGradient: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 12,
    gap: 6,
  },
  submitButtonDisabled: {
    opacity: 0.6,
  },
  submitButtonText: {
    color: '#FFFFFF',
    fontSize: 15,
    fontWeight: '600',
  },
});
