import React, { useCallback, useRef } from 'react';
import { createBottomTabNavigator } from '@react-navigation/bottom-tabs';
import { Animated, View, Image, StyleSheet, TouchableOpacity } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import HomeScreen from '../screens/Client/HomeScreen';
import MapScreen from '../screens/Client/MapScreen';
import MyRequestsScreen from '../screens/Client/MyRequestsScreen';
import ChatsListScreen from '../screens/Client/ChatsListScreen';
import ProfileScreen from '../screens/Client/ProfileScreen';
import FloatingTabBar from './FloatingTabBar';
import { useScrollY } from '../context/ScrollContext';

const Tab = createBottomTabNavigator();

const tabIcons = {
  'Inicio': require('../../assets/iconos/ic_inicio.png'),
  'Mapa': require('../../assets/iconos/ic_mapa.png'),
  'Mis Solicitudes': require('../../assets/iconos/ic_solicitud.png'),
  'Chats': require('../../assets/iconos/ic_chat.png'),
  'Perfil': require('../../assets/iconos/ic_perfil.png'),
};

const tabs = [
  { key: 'Inicio', label: 'Inicio', icon: require('../../assets/iconos/ic_inicio.png') },
  { key: 'Mapa', label: 'Mapa', icon: require('../../assets/iconos/ic_mapa.png') },
  { key: 'Mis Solicitudes', label: 'Solicitudes', icon: require('../../assets/iconos/ic_solicitud.png') },
  { key: 'Chats', label: 'Chats', icon: require('../../assets/iconos/ic_chat.png') },
  { key: 'Perfil', label: 'Perfil', icon: require('../../assets/iconos/ic_perfil.png') },
];

function HomeHeader() {
  const insets = useSafeAreaInsets();
  return (
    <View style={[homeHeaderStyles.container, { paddingTop: insets.top }]}>
      <Image
        source={require('../../assets/images/logo.png')}
        style={homeHeaderStyles.logo}
        resizeMode="contain"
      />
      <TouchableOpacity style={homeHeaderStyles.settingsButton}>
        <Ionicons name="settings-outline" size={22} color="#fff" />
      </TouchableOpacity>
    </View>
  );
}

const homeHeaderStyles = StyleSheet.create({
  container: {
    backgroundColor: '#C15938',
    paddingHorizontal: 20,
    paddingBottom: 12,
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  logo: {
    width: 50,
    height: 50,
  },
  settingsButton: {
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: 'rgba(255,255,255,0.25)',
    justifyContent: 'center',
    alignItems: 'center',
  },
});

function CustomTabBar({ state, navigation }: any) {
  const { scrollY } = useScrollY();
  const currentRoute = state.routes[state.index].name;

  const handleTabPress = useCallback((key: string) => {
    const route = state.routes.find((r: any) => r.name === key);
    if (route) {
      navigation.navigate(key);
    }
  }, [state.routes, navigation]);

  return (
    <FloatingTabBar
      tabs={tabs}
      activeTab={currentRoute}
      onTabPress={handleTabPress}
      scrollY={scrollY}
    />
  );
}

export default function ClientTabs({ onSwitchToProfessional }: { onSwitchToProfessional: () => void }) {
  return (
    <Tab.Navigator
      tabBar={(props) => <CustomTabBar {...props} />}
      screenOptions={{
        headerShown: false,
      }}
    >
      <Tab.Screen
        name="Inicio"
        component={HomeScreen}
        options={{
          header: () => <HomeHeader />,
        }}
      />
      <Tab.Screen
        name="Mapa"
        component={MapScreen}
        options={{
          headerShown: false,
        }}
      />
      <Tab.Screen
        name="Mis Solicitudes"
        component={MyRequestsScreen}
        options={{
          headerShown: false,
        }}
      />
      <Tab.Screen
        name="Chats"
        component={ChatsListScreen}
        options={{
          headerShown: false,
        }}
      />
      <Tab.Screen
        name="Perfil"
        component={ProfileScreen}
        options={{
          headerShown: false,
        }}
      />
    </Tab.Navigator>
  );
}
