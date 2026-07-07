import React from 'react';
import { NavigationContainer } from '@react-navigation/native';
import { createNativeStackNavigator } from '@react-navigation/native-stack';
import { ActivityIndicator, View, StyleSheet } from 'react-native';

import { useAuth } from '../context/AuthContext';
import { useMode } from '../context/ModeContext';
import { ScrollProvider } from '../context/ScrollContext';

import LoginScreen from '../screens/Auth/LoginScreen';
import RegisterScreen from '../screens/Auth/RegisterScreen';
import ProfessionalOnboarding from '../screens/Professional/ProfessionalOnboarding';

import ClientTabs from './ClientTabs';
import ProfessionalTabs from './ProfessionalTabs';
import ProfessionalProfileScreen from '../screens/Client/ProfessionalProfileScreen';
import ChatScreen from '../screens/Client/ChatScreen';

const Stack = createNativeStackNavigator();

export default function RootNavigator() {
  const { user, loading } = useAuth();
  const { activeMode, canSwitchToProfessional } = useMode();

  if (loading) {
    return (
      <NavigationContainer>
        <View style={styles.loadingContainer}>
          <ActivityIndicator size="large" color="#C15938" />
        </View>
      </NavigationContainer>
    );
  }

  if (!user) {
    return (
      <NavigationContainer>
        <Stack.Navigator
          screenOptions={{
            headerShown: false,
          }}
        >
          <Stack.Screen name="Login" component={LoginScreen} />
          <Stack.Screen name="Register" component={RegisterScreen} />
        </Stack.Navigator>
      </NavigationContainer>
    );
  }

  const handleSwitchToProfessional = () => {
    if (canSwitchToProfessional) {
      // El cambio de modo se maneja en ProfileScreen
    }
  };

  return (
    <NavigationContainer>
      <Stack.Navigator
        screenOptions={{
          headerShown: false,
        }}
      >
        {activeMode === 'client' ? (
          <>
            <Stack.Screen name="ClientTabs">
              {(props) => (
                <ScrollProvider>
                  <ClientTabs {...props} onSwitchToProfessional={handleSwitchToProfessional} />
                </ScrollProvider>
              )}
            </Stack.Screen>
            <Stack.Screen
              name="ProfessionalOnboarding"
              component={ProfessionalOnboarding}
              options={{
                headerShown: true,
                title: 'Perfil Profesional',
                headerStyle: { backgroundColor: '#C15938' },
                headerTintColor: '#fff',
              }}
            />
            <Stack.Screen
              name="ProfessionalProfile"
              component={ProfessionalProfileScreen}
              options={{
                headerShown: true,
                title: 'Perfil del profesional',
                headerStyle: { backgroundColor: '#C15938' },
                headerTintColor: '#fff',
              }}
            />
            <Stack.Screen
              name="ChatScreen"
              component={ChatScreen}
              options={{
                headerShown: false,
              }}
            />
          </>
        ) : (
          <>
            <Stack.Screen name="ProfessionalTabs" component={ProfessionalTabs} />
            <Stack.Screen
              name="ProfessionalOnboarding"
              component={ProfessionalOnboarding}
              options={{
                headerShown: true,
                title: 'Perfil Profesional',
                headerStyle: { backgroundColor: '#6B4423' },
                headerTintColor: '#fff',
              }}
            />
          </>
        )}
      </Stack.Navigator>
    </NavigationContainer>
  );
}

const styles = StyleSheet.create({
  loadingContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: '#fff',
  },
});