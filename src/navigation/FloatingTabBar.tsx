import React, { useEffect, useRef, useState } from 'react';
import { View, Text, StyleSheet, Image, TouchableOpacity, Animated, Dimensions } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

const { width: SCREEN_WIDTH } = Dimensions.get('window');

interface Tab {
  key: string;
  label: string;
  icon: any;
}

interface FloatingTabBarProps {
  tabs: Tab[];
  activeTab: string;
  onTabPress: (key: string) => void;
  scrollY?: Animated.Value;
}

export default function FloatingTabBar({ tabs, activeTab, onTabPress, scrollY }: FloatingTabBarProps) {
  const insets = useSafeAreaInsets();
  const lastScrollY = useRef(0);
  const [isVisible, setIsVisible] = useState(true);
  const translateY = useRef(new Animated.Value(0)).current;

  useEffect(() => {
    if (!scrollY) return;

    const listenerId = scrollY.addListener(({ value }) => {
      const diff = value - lastScrollY.current;
      
      if (diff > 10 && value > 50) {
        if (isVisible) {
          setIsVisible(false);
          Animated.spring(translateY, {
            toValue: 100,
            useNativeDriver: true,
            tension: 65,
            friction: 11,
          }).start();
        }
      } else if (diff < -10) {
        if (!isVisible) {
          setIsVisible(true);
          Animated.spring(translateY, {
            toValue: 0,
            useNativeDriver: true,
            tension: 65,
            friction: 11,
          }).start();
        }
      }
      
      lastScrollY.current = value;
    });

    return () => {
      scrollY.removeListener(listenerId);
    };
  }, [scrollY, isVisible, translateY]);

  return (
    <Animated.View
      style={[
        styles.container,
        {
          bottom: insets.bottom + 12,
          transform: [{ translateY }],
        },
      ]}
    >
      <View style={styles.tabBarInner}>
        {tabs.map((tab) => {
          const isActive = activeTab === tab.key;
          return (
            <TouchableOpacity
              key={tab.key}
              style={styles.tabItem}
              onPress={() => onTabPress(tab.key)}
              activeOpacity={0.7}
            >
              <Image
                source={tab.icon}
                style={[styles.icon, isActive && styles.iconActive]}
                resizeMode="contain"
              />
              <Text style={[styles.label, isActive && styles.labelActive]}>
                {tab.label}
              </Text>
            </TouchableOpacity>
          );
        })}
      </View>
    </Animated.View>
  );
}

const styles = StyleSheet.create({
  container: {
    position: 'absolute',
    alignSelf: 'center',
    backgroundColor: '#fff',
    borderRadius: 28,
    paddingHorizontal: 12,
    paddingVertical: 10,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.15,
    shadowRadius: 12,
    elevation: 8,
  },
  tabBarInner: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 2,
  },
  tabItem: {
    alignItems: 'center',
    justifyContent: 'center',
    width: 56,
    height: 44,
    borderRadius: 20,
    gap: 2,
  },
  icon: {
    width: 22,
    height: 22,
    opacity: 0.4,
    tintColor: '#333',
  },
  iconActive: {
    opacity: 1,
    tintColor: '#C15938',
  },
  label: {
    fontSize: 10,
    color: '#999',
    fontWeight: '500',
  },
  labelActive: {
    color: '#C15938',
    fontWeight: '700',
  },
});
