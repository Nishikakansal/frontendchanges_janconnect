"use client"

import { useState } from "react"
import { View, Text, StyleSheet, ScrollView, TouchableOpacity, Linking, Alert } from "react-native"
import { Phone, Mail, MapPin, Clock, MessageSquare, ExternalLink, Users, Building } from "lucide-react-native"
import { useTheme } from "../../contexts/ThemeContext"

export default function ContactScreen() {
  const { theme, colors } = useTheme()
  const [selectedDepartment, setSelectedDepartment] = useState("general")

  const departments = [
    {
      id: "general",
      name: "General Inquiries",
      icon: MessageSquare,
      phone: "+91-1234567890",
      email: "info@janconnect.gov.in",
      hours: "9:00 AM - 6:00 PM",
      description: "General questions and information",
    },
    {
      id: "technical",
      name: "Technical Support",
      icon: Building,
      phone: "+91-1234567891",
      email: "tech@janconnect.gov.in",
      hours: "24/7",
      description: "App issues and technical problems",
    },
    {
      id: "emergency",
      name: "Emergency Services",
      icon: Phone,
      phone: "100",
      email: "emergency@janconnect.gov.in",
      hours: "24/7",
      description: "Urgent civic issues requiring immediate attention",
    },
    {
      id: "feedback",
      name: "Feedback & Complaints",
      icon: Users,
      phone: "+91-1234567892",
      email: "feedback@janconnect.gov.in",
      hours: "9:00 AM - 5:00 PM",
      description: "Service feedback and complaint resolution",
    },
  ]

  const quickActions = [
    {
      title: "Call Main Office",
      subtitle: "+91-1234567890",
      icon: Phone,
      action: () => Linking.openURL("tel:+911234567890"),
      color: "#10B981",
    },
    {
      title: "Send Email",
      subtitle: "info@janconnect.gov.in",
      icon: Mail,
      action: () => Linking.openURL("mailto:info@janconnect.gov.in"),
      color: "#3B82F6",
    },
    {
      title: "Visit Website",
      subtitle: "janconnect.gov.in",
      icon: ExternalLink,
      action: () => Linking.openURL("https://janconnect.gov.in"),
      color: "#8B5CF6",
    },
    {
      title: "Find Location",
      subtitle: "View on Maps",
      icon: MapPin,
      action: () => Linking.openURL("https://maps.google.com/?q=Government+Office"),
      color: "#EF4444",
    },
  ]

  const handleCall = (phone) => {
    Linking.openURL(`tel:${phone}`).catch(() => {
      Alert.alert("Error", "Unable to make phone call")
    })
  }

  const handleEmail = (email) => {
    Linking.openURL(`mailto:${email}`).catch(() => {
      Alert.alert("Error", "Unable to open email client")
    })
  }

  const selectedDept = departments.find((d) => d.id === selectedDepartment)
  const SelectedIcon = selectedDept?.icon || MessageSquare

  return (
    <ScrollView style={[styles.container, { backgroundColor: colors.background }]}>
      {/* Header */}
      <View style={[styles.header, { backgroundColor: colors.surface }]}>
        <Text style={[styles.title, { color: colors.text }]}>Contact Us</Text>
        <Text style={[styles.subtitle, { color: colors.textSecondary }]}>Get in touch with our team</Text>
      </View>

      {/* Quick Actions */}
      <View style={[styles.section, { backgroundColor: colors.surface }]}>
        <Text style={[styles.sectionTitle, { color: colors.text }]}>Quick Actions</Text>
        <View style={styles.quickActionsGrid}>
          {quickActions.map((action, index) => {
            const ActionIcon = action.icon
            return (
              <TouchableOpacity
                key={index}
                style={[styles.quickActionCard, { backgroundColor: colors.background }]}
                onPress={action.action}
              >
                <View style={[styles.quickActionIcon, { backgroundColor: action.color + "20" }]}>
                  <ActionIcon size={24} color={action.color} />
                </View>
                <Text style={[styles.quickActionTitle, { color: colors.text }]}>{action.title}</Text>
                <Text style={[styles.quickActionSubtitle, { color: colors.textSecondary }]}>{action.subtitle}</Text>
              </TouchableOpacity>
            )
          })}
        </View>
      </View>

      {/* Department Selection */}
      <View style={[styles.section, { backgroundColor: colors.surface }]}>
        <Text style={[styles.sectionTitle, { color: colors.text }]}>Departments</Text>
        <ScrollView horizontal showsHorizontalScrollIndicator={false} style={styles.departmentScroll}>
          <View style={styles.departmentsList}>
            {departments.map((dept) => {
              const DeptIcon = dept.icon
              return (
                <TouchableOpacity
                  key={dept.id}
                  style={[
                    styles.departmentChip,
                    { backgroundColor: colors.background },
                    selectedDepartment === dept.id && {
                      backgroundColor: colors.primary + "20",
                      borderColor: colors.primary,
                    },
                  ]}
                  onPress={() => setSelectedDepartment(dept.id)}
                >
                  <DeptIcon size={16} color={selectedDepartment === dept.id ? colors.primary : colors.textSecondary} />
                  <Text
                    style={[
                      styles.departmentChipText,
                      { color: colors.textSecondary },
                      selectedDepartment === dept.id && { color: colors.primary, fontWeight: "600" },
                    ]}
                  >
                    {dept.name}
                  </Text>
                </TouchableOpacity>
              )
            })}
          </View>
        </ScrollView>
      </View>

      {/* Selected Department Details */}
      {selectedDept && (
        <View style={[styles.section, { backgroundColor: colors.surface }]}>
          <View style={styles.departmentHeader}>
            <View style={[styles.departmentIconLarge, { backgroundColor: colors.primary + "20" }]}>
              <SelectedIcon size={32} color={colors.primary} />
            </View>
            <View style={styles.departmentInfo}>
              <Text style={[styles.departmentName, { color: colors.text }]}>{selectedDept.name}</Text>
              <Text style={[styles.departmentDescription, { color: colors.textSecondary }]}>
                {selectedDept.description}
              </Text>
            </View>
          </View>

          <View style={styles.contactDetails}>
            <TouchableOpacity
              style={[styles.contactItem, { backgroundColor: colors.background }]}
              onPress={() => handleCall(selectedDept.phone)}
            >
              <View style={[styles.contactIcon, { backgroundColor: "#10B981" + "20" }]}>
                <Phone size={20} color="#10B981" />
              </View>
              <View style={styles.contactInfo}>
                <Text style={[styles.contactLabel, { color: colors.textSecondary }]}>Phone</Text>
                <Text style={[styles.contactValue, { color: colors.text }]}>{selectedDept.phone}</Text>
              </View>
              <ExternalLink size={16} color={colors.textSecondary} />
            </TouchableOpacity>

            <TouchableOpacity
              style={[styles.contactItem, { backgroundColor: colors.background }]}
              onPress={() => handleEmail(selectedDept.email)}
            >
              <View style={[styles.contactIcon, { backgroundColor: "#3B82F6" + "20" }]}>
                <Mail size={20} color="#3B82F6" />
              </View>
              <View style={styles.contactInfo}>
                <Text style={[styles.contactLabel, { color: colors.textSecondary }]}>Email</Text>
                <Text style={[styles.contactValue, { color: colors.text }]}>{selectedDept.email}</Text>
              </View>
              <ExternalLink size={16} color={colors.textSecondary} />
            </TouchableOpacity>

            <View style={[styles.contactItem, { backgroundColor: colors.background }]}>
              <View style={[styles.contactIcon, { backgroundColor: "#F59E0B" + "20" }]}>
                <Clock size={20} color="#F59E0B" />
              </View>
              <View style={styles.contactInfo}>
                <Text style={[styles.contactLabel, { color: colors.textSecondary }]}>Hours</Text>
                <Text style={[styles.contactValue, { color: colors.text }]}>{selectedDept.hours}</Text>
              </View>
            </View>
          </View>
        </View>
      )}

      {/* Office Location */}
      <View style={[styles.section, { backgroundColor: colors.surface }]}>
        <Text style={[styles.sectionTitle, { color: colors.text }]}>Office Location</Text>
        <TouchableOpacity
          style={[styles.locationCard, { backgroundColor: colors.background }]}
          onPress={() => Linking.openURL("https://maps.google.com/?q=Government+Office")}
        >
          <View style={[styles.locationIcon, { backgroundColor: "#EF4444" + "20" }]}>
            <MapPin size={24} color="#EF4444" />
          </View>
          <View style={styles.locationInfo}>
            <Text style={[styles.locationTitle, { color: colors.text }]}>जनConnect Government Office</Text>
            <Text style={[styles.locationAddress, { color: colors.textSecondary }]}>
              123 Government Complex{"\n"}
              Sector 1, City Center{"\n"}
              New Delhi - 110001
            </Text>
            <View style={styles.locationActions}>
              <Text style={[styles.locationAction, { color: colors.primary }]}>View on Maps</Text>
              <ExternalLink size={14} color={colors.primary} />
            </View>
          </View>
        </TouchableOpacity>
      </View>

      {/* Help & FAQ */}
      <View style={[styles.section, { backgroundColor: colors.surface }]}>
        <Text style={[styles.sectionTitle, { color: colors.text }]}>Need Help?</Text>
        <View style={styles.helpOptions}>
          <TouchableOpacity style={[styles.helpOption, { backgroundColor: colors.background }]}>
            <MessageSquare size={20} color={colors.primary} />
            <Text style={[styles.helpOptionText, { color: colors.text }]}>Frequently Asked Questions</Text>
            <ExternalLink size={16} color={colors.textSecondary} />
          </TouchableOpacity>

          <TouchableOpacity style={[styles.helpOption, { backgroundColor: colors.background }]}>
            <Users size={20} color={colors.primary} />
            <Text style={[styles.helpOptionText, { color: colors.text }]}>Community Support</Text>
            <ExternalLink size={16} color={colors.textSecondary} />
          </TouchableOpacity>
        </View>
      </View>
    </ScrollView>
  )
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  header: {
    paddingHorizontal: 20,
    paddingTop: 60,
    paddingBottom: 20,
  },
  title: {
    fontSize: 24,
    fontWeight: "700",
    marginBottom: 4,
  },
  subtitle: {
    fontSize: 16,
  },
  section: {
    marginBottom: 8,
    paddingHorizontal: 20,
    paddingVertical: 20,
  },
  sectionTitle: {
    fontSize: 18,
    fontWeight: "700",
    marginBottom: 16,
  },
  quickActionsGrid: {
    flexDirection: "row",
    flexWrap: "wrap",
    gap: 12,
  },
  quickActionCard: {
    flex: 1,
    minWidth: "45%",
    padding: 16,
    borderRadius: 12,
    alignItems: "center",
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.05,
    shadowRadius: 8,
    elevation: 2,
  },
  quickActionIcon: {
    width: 48,
    height: 48,
    borderRadius: 24,
    justifyContent: "center",
    alignItems: "center",
    marginBottom: 12,
  },
  quickActionTitle: {
    fontSize: 14,
    fontWeight: "600",
    textAlign: "center",
    marginBottom: 4,
  },
  quickActionSubtitle: {
    fontSize: 12,
    textAlign: "center",
  },
  departmentScroll: {
    marginHorizontal: -20,
  },
  departmentsList: {
    flexDirection: "row",
    paddingHorizontal: 20,
    gap: 8,
  },
  departmentChip: {
    flexDirection: "row",
    alignItems: "center",
    paddingHorizontal: 12,
    paddingVertical: 8,
    borderRadius: 20,
    borderWidth: 1,
    borderColor: "transparent",
    gap: 6,
  },
  departmentChipText: {
    fontSize: 12,
    fontWeight: "500",
  },
  departmentHeader: {
    flexDirection: "row",
    alignItems: "center",
    marginBottom: 20,
    gap: 16,
  },
  departmentIconLarge: {
    width: 64,
    height: 64,
    borderRadius: 32,
    justifyContent: "center",
    alignItems: "center",
  },
  departmentInfo: {
    flex: 1,
  },
  departmentName: {
    fontSize: 18,
    fontWeight: "700",
    marginBottom: 4,
  },
  departmentDescription: {
    fontSize: 14,
    lineHeight: 20,
  },
  contactDetails: {
    gap: 12,
  },
  contactItem: {
    flexDirection: "row",
    alignItems: "center",
    padding: 16,
    borderRadius: 12,
    gap: 12,
  },
  contactIcon: {
    width: 40,
    height: 40,
    borderRadius: 20,
    justifyContent: "center",
    alignItems: "center",
  },
  contactInfo: {
    flex: 1,
  },
  contactLabel: {
    fontSize: 12,
    fontWeight: "500",
    marginBottom: 2,
  },
  contactValue: {
    fontSize: 14,
    fontWeight: "600",
  },
  locationCard: {
    flexDirection: "row",
    padding: 16,
    borderRadius: 12,
    gap: 16,
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.05,
    shadowRadius: 8,
    elevation: 2,
  },
  locationIcon: {
    width: 48,
    height: 48,
    borderRadius: 24,
    justifyContent: "center",
    alignItems: "center",
  },
  locationInfo: {
    flex: 1,
  },
  locationTitle: {
    fontSize: 16,
    fontWeight: "700",
    marginBottom: 8,
  },
  locationAddress: {
    fontSize: 14,
    lineHeight: 20,
    marginBottom: 12,
  },
  locationActions: {
    flexDirection: "row",
    alignItems: "center",
    gap: 6,
  },
  locationAction: {
    fontSize: 14,
    fontWeight: "600",
  },
  helpOptions: {
    gap: 12,
  },
  helpOption: {
    flexDirection: "row",
    alignItems: "center",
    padding: 16,
    borderRadius: 12,
    gap: 12,
  },
  helpOptionText: {
    flex: 1,
    fontSize: 14,
    fontWeight: "500",
  },
})
