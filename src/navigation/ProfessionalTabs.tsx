import React from 'react';
import { createBottomTabNavigator } from '@react-navigation/bottom-tabs';
import { Text, View, StyleSheet } from 'react-native';

import IncomingRequestsScreen from '../screens/Professional/IncomingRequestsScreen';
import ProfessionalProfileScreen from '../screens/Professional/ProfessionalProfileScreen';
import EarningsScreen from '../screens/Professional/EarningsScreen';
import ChatsListScreen from '../screens/Client/ChatsListScreen';
import ProfileScreen from '../screens/Client/ProfileScreen';

const Tab = createBottomTabNavigator();

function TabIcon({ label, focused }: { label: string; focused: boolean }) {
  return (
    <View style={styles.tabIcon}>
      <Text style={[styles.tabText, focused && styles.tabTextFocused]}>
        {label}
      </Text>
    </View>
  );
}

export default function ProfessionalTabs() {
  return (
    <Tab.Navigator
      screenOptions={({ route }) => ({
        tabBarIcon: ({ focused }) => (
          <TabIcon label={route.name} focused={focused} />
        ),
        tabBarActiveTintColor: '#D4AF37',
        tabBarInactiveTintColor: '#999',
        tabBarStyle: styles.tabBar,
        headerStyle: styles.header,
        headerTintColor: '#fff',
        headerTitleStyle: styles.headerTitle,
      })}
    >
      <Tab.Screen
        name="Solicitudes"
        component={IncomingRequestsScreen}
        options={{
          tabBarLabel: 'Solicitudes',
          headerTitle: 'Solicitudes entrantes',
        }}
      />
      <Tab.Screen
        name="Mi Perfil"
        component={ProfessionalProfileScreen}
        options={{
          tabBarLabel: 'Mi Perfil',
          headerTitle: 'Mi perfil público',
        }}
      />
      <Tab.Screen
        name="Ingresos"
        component={EarningsScreen}
        options={{
          tabBarLabel: 'Ingresos',
          headerTitle: 'Mis ingresos',
        }}
      />
      <Tab.Screen
        name="Chats"
        component={ChatsListScreen}
        options={{
          tabBarLabel: 'Chats',
          headerTitle: 'Mis chats',
        }}
      />
      <Tab.Screen
        name="Perfil"
        component={ProfileScreen}
        options={{
          tabBarLabel: 'Perfil',
          headerTitle: 'Mi perfil',
        }}
      />
    </Tab.Navigator>
  );
}

const styles = StyleSheet.create({
  tabBar: {
    backgroundColor: '#fff',
    borderTopWidth: 1,
    borderTopColor: '#eee',
    paddingTop: 8,
    height: 60,
  },
  tabIcon: {
    alignItems: 'center',
    justifyContent: 'center',
  },
  tabText: {
    fontSize: 11,
    color: '#999',
    marginTop: 4,
  },
  tabTextFocused: {
    color: '#D4AF37',
    fontWeight: '600',
  },
  header: {
    backgroundColor: '#6B4423',
  },
  headerTitle: {
    fontWeight: 'bold',
  },
});