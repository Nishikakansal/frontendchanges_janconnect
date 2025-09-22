import { View, Text, TouchableOpacity, StyleSheet, Platform } from "react-native"
import { Home, MessageSquare, MapPin, Plus } from "lucide-react-native"
import { LinearGradient } from "expo-linear-gradient"
import { BlurView } from "expo-blur"
import { useRouter } from "expo-router"

export default function ModernTabBar({ state, descriptors, navigation }) {
  const router = useRouter()
  const focusedOptions = descriptors[state.routes[state.index].key].options

  if (focusedOptions.tabBarVisible === false) {
    return null
  }

  const getTabIcon = (routeName, focused) => {
    const iconProps = {
      size: 22,
      color: focused ? "#FFFFFF" : "rgba(255, 255, 255, 0.6)"
    }

    switch (routeName) {
      case 'index':
        return <Home {...iconProps} />
      case 'community':
        return <MessageSquare {...iconProps} />
      case 'report':
        return <Plus {...iconProps} />
      default:
        return <Home {...iconProps} />
    }
  }

  const getTabLabel = (routeName) => {
    switch (routeName) {
      case 'index':
        return 'Home'
      case 'community':
        return 'Community'
      case 'report':
        return 'Report'
      default:
        return routeName
    }
  }

  // Only show main tabs (home, community, report)
  const mainTabs = ['index', 'community', 'report']
  const filteredRoutes = state.routes.filter(route => mainTabs.includes(route.name))
  return (
    <View style={styles.container}>
      <BlurView intensity={100} tint="dark" style={styles.blurContainer}>
        <LinearGradient
          colors={['#1E40AF', '#3B82F6']}
          start={{ x: 0, y: 0 }}
          end={{ x: 1, y: 0 }}
          style={styles.tabBar}
        >
          {filteredRoutes.map((route, index) => {
            const { options } = descriptors[route.key]
            const label = options.tabBarLabel !== undefined
              ? options.tabBarLabel
              : options.title !== undefined
              ? options.title
              : getTabLabel(route.name)

            const isFocused = state.routes[state.index].name === route.name

            const onPress = () => {
              const event = navigation.emit({
                type: 'tabPress',
                target: route.key,
                canPreventDefault: true,
              })

              if (!isFocused && !event.defaultPrevented) {
                navigation.navigate(route.name, route.params)
              }
            }

            const onLongPress = () => {
              navigation.emit({
                type: 'tabLongPress',
                target: route.key,
              })
            }

            return (
              <TouchableOpacity
                key={route.key}
                accessibilityRole="button"
                accessibilityState={isFocused ? { selected: true } : {}}
                accessibilityLabel={options.tabBarAccessibilityLabel}
                testID={options.tabBarTestID}
                onPress={onPress}
                onLongPress={onLongPress}
                style={styles.tabButton}
                activeOpacity={0.7}
              >
                <View style={[
                  styles.tabIconContainer,
                  isFocused && styles.tabIconContainerFocused,
                  route.name === 'report' && styles.reportButton
                ]}>
                  {getTabIcon(route.name, isFocused)}
                </View>
                {route.name !== 'report' && (
                  <Text style={[
                    styles.tabLabel,
                    isFocused && styles.tabLabelFocused
                  ]}>
                    {label}
                  </Text>
                )}
              </TouchableOpacity>
            )
          })}
        </LinearGradient>
      </BlurView>
    </View>
  )
}

const styles = StyleSheet.create({
  container: {
    position: 'absolute',
    bottom: 0,
    left: 0,
    right: 0,
  },
  blurContainer: {
    borderTopLeftRadius: 28,
    borderTopRightRadius: 28,
    overflow: 'hidden',
    marginHorizontal: 16,
    marginBottom: Platform.OS === 'ios' ? 20 : 16,
  },
  tabBar: {
    flexDirection: 'row',
    paddingTop: 16,
    paddingBottom: Platform.OS === 'ios' ? 24 : 16,
    paddingHorizontal: 20,
    elevation: 12,
    shadowColor: "#1E40AF",
    shadowOffset: { width: 0, height: -4 },
    shadowOpacity: 0.3,
    shadowRadius: 12,
  },
  tabButton: {
    flex: 1,
    alignItems: 'center',
    paddingVertical: 6,
  },
  tabIconContainer: {
    width: 44,
    height: 44,
    borderRadius: 22,
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: 6,
    backgroundColor: 'rgba(255, 255, 255, 0.1)',
  },
  tabIconContainerFocused: {
    backgroundColor: 'rgba(255, 255, 255, 0.2)',
    transform: [{ scale: 1.05 }],
  },
  reportButton: {
    backgroundColor: '#10B981',
    width: 52,
    height: 52,
    borderRadius: 26,
    elevation: 8,
    shadowColor: "#10B981",
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.3,
    shadowRadius: 8,
  },
  tabLabel: {
    fontSize: 12,
    fontSize: 11,
    color: 'rgba(255, 255, 255, 0.6)',
    fontWeight: '500',
  },
  tabLabelFocused: {
    color: '#FFFFFF',
    fontWeight: '600',
  },
})