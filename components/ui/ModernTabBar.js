import { View, Text, TouchableOpacity, StyleSheet, Platform } from "react-native"
import { Home, MessageSquare, MapPin } from "lucide-react-native"
import { LinearGradient } from "expo-linear-gradient"
import { BlurView } from "expo-blur"

export default function ModernTabBar({ state, descriptors, navigation }) {
  const focusedOptions = descriptors[state.routes[state.index].key].options

  if (focusedOptions.tabBarVisible === false) {
    return null
  }

  const getTabIcon = (routeName, focused) => {
    const iconProps = {
      size: 24,
      color: focused ? "#3B82F6" : "#9CA3AF"
    }

    switch (routeName) {
      case 'index':
        return <Home {...iconProps} />
      case 'community':
        return <MessageSquare {...iconProps} />
      case 'report':
        return <MapPin {...iconProps} />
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

  return (
    <View style={styles.container}>
      <BlurView intensity={80} tint="light" style={styles.blurContainer}>
        <LinearGradient
          colors={['rgba(255, 255, 255, 0.9)', 'rgba(248, 250, 252, 0.9)']}
          style={styles.tabBar}
        >
          {state.routes.map((route, index) => {
            const { options } = descriptors[route.key]
            const label = options.tabBarLabel !== undefined
              ? options.tabBarLabel
              : options.title !== undefined
              ? options.title
              : getTabLabel(route.name)

            const isFocused = state.index === index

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
                  isFocused && styles.tabIconContainerFocused
                ]}>
                  {getTabIcon(route.name, isFocused)}
                </View>
                <Text style={[
                  styles.tabLabel,
                  isFocused && styles.tabLabelFocused
                ]}>
                  {label}
                </Text>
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
    borderTopLeftRadius: 24,
    borderTopRightRadius: 24,
    overflow: 'hidden',
  },
  tabBar: {
    flexDirection: 'row',
    paddingTop: 12,
    paddingBottom: Platform.OS === 'ios' ? 28 : 12,
    paddingHorizontal: 20,
    borderTopWidth: 1,
    borderTopColor: 'rgba(59, 130, 246, 0.1)',
  },
  tabButton: {
    flex: 1,
    alignItems: 'center',
    paddingVertical: 8,
  },
  tabIconContainer: {
    width: 48,
    height: 48,
    borderRadius: 24,
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: 4,
    backgroundColor: 'transparent',
  },
  tabIconContainerFocused: {
    backgroundColor: 'rgba(59, 130, 246, 0.1)',
    transform: [{ scale: 1.1 }],
  },
  tabLabel: {
    fontSize: 12,
    fontWeight: '500',
    color: '#9CA3AF',
  },
  tabLabelFocused: {
    color: '#3B82F6',
    fontWeight: '700',
  },
})