import { View, Text, TouchableOpacity, StyleSheet, SafeAreaView, StatusBar } from "react-native"
import { Menu, Bell } from "lucide-react-native"
import { useColorScheme } from "react-native"
import { DrawerActions } from "@react-navigation/native"

export default function CustomHeader({ title, navigation, showNotifications = true }) {
  const colorScheme = useColorScheme()
  const isDark = colorScheme === "dark"

  const openDrawer = () => {
    navigation.dispatch(DrawerActions.openDrawer())
  }

  return (
    <>
      <StatusBar
        barStyle={isDark ? "light-content" : "light-content"}
        backgroundColor={isDark ? "#1F2937" : "#1E40AF"}
      />
      <SafeAreaView style={[styles.safeArea, isDark && styles.safeAreaDark]}>
        <View style={[styles.header, isDark && styles.headerDark]}>
          <TouchableOpacity onPress={openDrawer} style={styles.menuButton} activeOpacity={0.7}>
            <Menu size={24} color="#FFFFFF" />
          </TouchableOpacity>

          <View style={styles.titleContainer}>
            <Text style={styles.title} numberOfLines={1}>
              {title}
            </Text>
          </View>

          {showNotifications && (
            <TouchableOpacity style={styles.notificationButton} activeOpacity={0.7}>
              <Bell size={24} color="#FFFFFF" />
              <View style={styles.notificationBadge}>
                <Text style={styles.notificationBadgeText}>3</Text>
              </View>
            </TouchableOpacity>
          )}
        </View>
      </SafeAreaView>
    </>
  )
}

const styles = StyleSheet.create({
  safeArea: {
    backgroundColor: "#1E40AF",
  },
  safeAreaDark: {
    backgroundColor: "#1F2937",
  },
  header: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    paddingHorizontal: 16,
    paddingVertical: 12,
    backgroundColor: "#1E40AF",
    elevation: 4,
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
  },
  headerDark: {
    backgroundColor: "#1F2937",
  },
  menuButton: {
    padding: 8,
    borderRadius: 8,
  },
  titleContainer: {
    flex: 1,
    alignItems: "center",
    marginHorizontal: 16,
  },
  title: {
    fontSize: 18,
    fontWeight: "600",
    color: "#FFFFFF",
    textAlign: "center",
  },
  notificationButton: {
    padding: 8,
    borderRadius: 8,
    position: "relative",
  },
  notificationBadge: {
    position: "absolute",
    top: 4,
    right: 4,
    backgroundColor: "#EF4444",
    borderRadius: 10,
    minWidth: 20,
    height: 20,
    alignItems: "center",
    justifyContent: "center",
    borderWidth: 2,
    borderColor: "#1E40AF",
  },
  notificationBadgeText: {
    color: "#FFFFFF",
    fontSize: 12,
    fontWeight: "600",
  },
})