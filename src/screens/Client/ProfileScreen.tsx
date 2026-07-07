import React, { useState, useCallback } from 'react';
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  Alert,
  ScrollView,
  Image,
  TextInput,
  Modal,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useAuth } from '../../context/AuthContext';
import { useMode } from '../../context/ModeContext';
import { useScrollY } from '../../context/ScrollContext';

const CATEGORIES = [
  { id: '1', name: 'Electricista' },
  { id: '2', name: 'Eventos' },
  { id: '3', name: 'Músicos' },
  { id: '4', name: 'Programador' },
  { id: '5', name: 'Tortas' },
  { id: '6', name: 'Decoración' },
  { id: '7', name: 'Postres' },
  { id: '8', name: 'Limpieza' },
];

export default function ProfileScreen({ navigation }: any) {
  const insets = useSafeAreaInsets();
  const { user, signOutUser } = useAuth();
  const { activeMode, setActiveMode, canSwitchToProfessional } = useMode();
  const { scrollY } = useScrollY();
  const [switching, setSwitching] = useState(false);
  const [workerModalVisible, setWorkerModalVisible] = useState(false);
  const [workerForm, setWorkerForm] = useState({
    businessName: '',
    category: '',
    description: '',
    address: '',
    phone: '',
    experience: '',
  });

  const handleSignOut = () => {
    Alert.alert(
      'Cerrar sesión',
      '¿Estás seguro de que deseas salir?',
      [
        { text: 'Cancelar', style: 'cancel' },
        {
          text: 'Salir',
          style: 'destructive',
          onPress: async () => {
            await signOutUser();
          },
        },
      ]
    );
  };

  const handleSwitchMode = async () => {
    if (activeMode === 'client' && canSwitchToProfessional) {
      setSwitching(true);
      await setActiveMode('professional');
      setSwitching(false);
    } else if (activeMode === 'professional') {
      setSwitching(true);
      await setActiveMode('client');
      setSwitching(false);
    } else {
      setWorkerModalVisible(true);
    }
  };

  const handleSubmitWorker = () => {
    if (!workerForm.businessName || !workerForm.category || !workerForm.description) {
      Alert.alert('Error', 'Por favor completa los campos obligatorios');
      return;
    }
    
    Alert.alert(
      'Solicitud enviada',
      'Tu solicitud para ser trabajador ha sido enviada. Te contactaremos pronto.',
      [{ text: 'OK' }]
    );
    setWorkerModalVisible(false);
    setWorkerForm({
      businessName: '',
      category: '',
      description: '',
      address: '',
      phone: '',
      experience: '',
    });
  };

  const handleScroll = useCallback((event: any) => {
    scrollY.setValue(event.nativeEvent.contentOffset.y);
  }, [scrollY]);

  const userInfo = {
    name: user?.name || 'Usuario',
    email: user?.email || '',
    phone: user?.phone || '907 377 938',
    address: user?.address || 'Lima, Perú',
    role: activeMode === 'client' ? 'Cliente' : 'Profesional',
  };

  return (
    <ScrollView
      style={styles.container}
      onScroll={handleScroll}
      scrollEventThrottle={16}
      showsVerticalScrollIndicator={false}
      contentContainerStyle={{ paddingTop: 60 }}
    >
      {/* Profile Card */}
      <View style={styles.profileCard}>
        <View style={styles.profileCardContent}>
          <View style={styles.avatarContainer}>
            <View style={styles.avatar}>
              <Text style={styles.avatarText}>
                {userInfo.name.charAt(0).toUpperCase()}
              </Text>
            </View>
            <TouchableOpacity style={styles.cameraButton}>
              <Ionicons name="camera" size={16} color="#C15938" />
            </TouchableOpacity>
          </View>
          <View style={styles.profileInfo}>
            <Text style={styles.profileName}>{userInfo.name}</Text>
            <View style={styles.roleBadge}>
              <Ionicons name="construct-outline" size={14} color="#fff" />
              <Text style={styles.roleBadgeText}>{userInfo.role}</Text>
            </View>
          </View>
        </View>
        <View style={styles.dotsContainer}>
          {[...Array(20)].map((_, i) => (
            <View key={i} style={styles.dot} />
          ))}
        </View>
      </View>

      {/* Personal Information */}
      <View style={styles.section}>
        <Text style={styles.sectionTitle}>Información personal</Text>
        
        <TouchableOpacity style={styles.infoItem}>
          <View style={[styles.infoIcon, { backgroundColor: '#FFE5E5' }]}>
            <Ionicons name="call-outline" size={20} color="#C15938" />
          </View>
          <View style={styles.infoContent}>
            <Text style={styles.infoLabel}>Teléfono</Text>
            <Text style={styles.infoValue}>{userInfo.phone}</Text>
          </View>
          <Ionicons name="chevron-forward" size={18} color="#ccc" />
        </TouchableOpacity>

        <TouchableOpacity style={styles.infoItem}>
          <View style={[styles.infoIcon, { backgroundColor: '#FFE5E5' }]}>
            <Ionicons name="mail-outline" size={20} color="#C15938" />
          </View>
          <View style={styles.infoContent}>
            <Text style={styles.infoLabel}>Correo electrónico</Text>
            <Text style={styles.infoValue}>{userInfo.email}</Text>
          </View>
          <Ionicons name="chevron-forward" size={18} color="#ccc" />
        </TouchableOpacity>

        <TouchableOpacity style={styles.infoItem}>
          <View style={[styles.infoIcon, { backgroundColor: '#FFE5E5' }]}>
            <Ionicons name="location-outline" size={20} color="#C15938" />
          </View>
          <View style={styles.infoContent}>
            <Text style={styles.infoLabel}>Dirección</Text>
            <Text style={styles.infoValue}>{userInfo.address}</Text>
          </View>
          <Ionicons name="chevron-forward" size={18} color="#ccc" />
        </TouchableOpacity>

        <TouchableOpacity style={styles.infoItem}>
          <View style={[styles.infoIcon, { backgroundColor: '#FFE5E5' }]}>
            <Ionicons name="briefcase-outline" size={20} color="#C15938" />
          </View>
          <View style={styles.infoContent}>
            <Text style={styles.infoLabel}>Rol</Text>
            <Text style={styles.infoValue}>{userInfo.role}</Text>
          </View>
          <Ionicons name="chevron-forward" size={18} color="#ccc" />
        </TouchableOpacity>
      </View>

      {/* Edit Button */}
      <TouchableOpacity style={styles.editButton}>
        <Ionicons name="create-outline" size={20} color="#C15938" />
        <Text style={styles.editButtonText}>Editar información</Text>
      </TouchableOpacity>

      {/* Quick Actions */}
      <View style={styles.section}>
        <Text style={styles.sectionTitle}>Acciones rápidas</Text>
        
        <TouchableOpacity style={styles.actionItem}>
          <View style={[styles.actionIcon, { backgroundColor: '#E8F5E9' }]}>
            <Ionicons name="heart-outline" size={20} color="#4CAF50" />
          </View>
          <Text style={styles.actionText}>Mis favoritos</Text>
          <Ionicons name="chevron-forward" size={18} color="#ccc" />
        </TouchableOpacity>

        <TouchableOpacity style={styles.actionItem}>
          <View style={[styles.actionIcon, { backgroundColor: '#E3F2FD' }]}>
            <Ionicons name="star-outline" size={20} color="#2196F3" />
          </View>
          <Text style={styles.actionText}>Mis reseñas</Text>
          <Ionicons name="chevron-forward" size={18} color="#ccc" />
        </TouchableOpacity>

        <TouchableOpacity style={styles.actionItem}>
          <View style={[styles.actionIcon, { backgroundColor: '#FFF3E0' }]}>
            <Ionicons name="card-outline" size={20} color="#FF9800" />
          </View>
          <Text style={styles.actionText}>Métodos de pago</Text>
          <Ionicons name="chevron-forward" size={18} color="#ccc" />
        </TouchableOpacity>

        <TouchableOpacity style={styles.actionItem}>
          <View style={[styles.actionIcon, { backgroundColor: '#F3E5F5' }]}>
            <Ionicons name="notifications-outline" size={20} color="#9C27B0" />
          </View>
          <Text style={styles.actionText}>Notificaciones</Text>
          <Ionicons name="chevron-forward" size={18} color="#ccc" />
        </TouchableOpacity>
      </View>

      {/* Mode Switch / Register as Worker */}
      <View style={styles.section}>
        <TouchableOpacity
          style={canSwitchToProfessional ? styles.switchButton : styles.workerButton}
          onPress={handleSwitchMode}
          disabled={switching}
        >
          {canSwitchToProfessional ? (
            <>
              <Ionicons name="swap-horizontal-outline" size={20} color="#fff" />
              <Text style={styles.switchButtonText}>
                {switching ? 'Cambiando...' : activeMode === 'client' ? 'Cambiar a Modo Profesional' : 'Cambiar a Modo Cliente'}
              </Text>
            </>
          ) : (
            <>
              <Ionicons name="briefcase-outline" size={20} color="#fff" />
              <Text style={styles.switchButtonText}>Regístrate como trabajador</Text>
            </>
          )}
        </TouchableOpacity>
      </View>

      {/* Help Section */}
      <View style={styles.section}>
        <Text style={styles.sectionTitle}>Ayuda</Text>
        
        <TouchableOpacity style={styles.helpItem}>
          <Ionicons name="help-circle-outline" size={20} color="#666" />
          <Text style={styles.helpText}>Centro de ayuda</Text>
          <Ionicons name="chevron-forward" size={18} color="#ccc" />
        </TouchableOpacity>

        <TouchableOpacity style={styles.helpItem}>
          <Ionicons name="document-text-outline" size={20} color="#666" />
          <Text style={styles.helpText}>Términos y condiciones</Text>
          <Ionicons name="chevron-forward" size={18} color="#ccc" />
        </TouchableOpacity>

        <TouchableOpacity style={styles.helpItem}>
          <Ionicons name="shield-checkmark-outline" size={20} color="#666" />
          <Text style={styles.helpText}>Política de privacidad</Text>
          <Ionicons name="chevron-forward" size={18} color="#ccc" />
        </TouchableOpacity>
      </View>

      {/* Logout */}
      <TouchableOpacity style={styles.logoutButton} onPress={handleSignOut}>
        <Ionicons name="log-out-outline" size={20} color="#C15938" />
        <Text style={styles.logoutText}>Cerrar sesión</Text>
      </TouchableOpacity>

      <Text style={styles.version}>Ayni.pe v1.0.0</Text>
      <View style={{ height: 20 }} />

      {/* Worker Registration Modal */}
      <Modal
        visible={workerModalVisible}
        animationType="slide"
        transparent={true}
        onRequestClose={() => setWorkerModalVisible(false)}
      >
        <View style={styles.modalOverlay}>
          <View style={styles.modalContent}>
            <View style={styles.modalHeader}>
              <Text style={styles.modalTitle}>Regístrate como trabajador</Text>
              <TouchableOpacity
                style={styles.closeButton}
                onPress={() => setWorkerModalVisible(false)}
              >
                <Ionicons name="close" size={24} color="#333" />
              </TouchableOpacity>
            </View>

            <ScrollView showsVerticalScrollIndicator={false} style={styles.modalScrollView}>
              <View style={styles.modalBody}>
                <View style={styles.modalInfoBanner}>
                  <Ionicons name="information-circle-outline" size={20} color="#C15938" />
                  <Text style={styles.modalInfoText}>
                    Completa el formulario para ofrecer tus servicios en Ayni.pe
                  </Text>
                </View>

                <View style={styles.inputGroup}>
                  <Text style={styles.inputLabel}>Nombre del negocio *</Text>
                  <TextInput
                    style={styles.textInput}
                    placeholder="Ej: D' Gloria (Tortas y postres)"
                    placeholderTextColor="#999"
                    value={workerForm.businessName}
                    onChangeText={(text) => setWorkerForm({...workerForm, businessName: text})}
                  />
                </View>

                <View style={styles.inputGroup}>
                  <Text style={styles.inputLabel}>Categoría *</Text>
                  <ScrollView horizontal showsHorizontalScrollIndicator={false} style={styles.categoriesScroll}>
                    {CATEGORIES.map((cat) => (
                      <TouchableOpacity
                        key={cat.id}
                        style={[
                          styles.categoryChip,
                          workerForm.category === cat.name && styles.categoryChipActive
                        ]}
                        onPress={() => setWorkerForm({...workerForm, category: cat.name})}
                      >
                        <Text style={[
                          styles.categoryChipText,
                          workerForm.category === cat.name && styles.categoryChipTextActive
                        ]}>
                          {cat.name}
                        </Text>
                      </TouchableOpacity>
                    ))}
                  </ScrollView>
                </View>

                <View style={styles.inputGroup}>
                  <Text style={styles.inputLabel}>Descripción del servicio *</Text>
                  <TextInput
                    style={[styles.textInput, styles.textArea]}
                    placeholder="Describe qué ofreces, experiencia, etc."
                    placeholderTextColor="#999"
                    multiline
                    numberOfLines={4}
                    value={workerForm.description}
                    onChangeText={(text) => setWorkerForm({...workerForm, description: text})}
                  />
                </View>

                <View style={styles.inputGroup}>
                  <Text style={styles.inputLabel}>Dirección</Text>
                  <TextInput
                    style={styles.textInput}
                    placeholder="Tu dirección o zona de cobertura"
                    placeholderTextColor="#999"
                    value={workerForm.address}
                    onChangeText={(text) => setWorkerForm({...workerForm, address: text})}
                  />
                </View>

                <View style={styles.inputGroup}>
                  <Text style={styles.inputLabel}>Teléfono de contacto</Text>
                  <TextInput
                    style={styles.textInput}
                    placeholder="9XX XXX XXX"
                    placeholderTextColor="#999"
                    keyboardType="phone-pad"
                    value={workerForm.phone}
                    onChangeText={(text) => setWorkerForm({...workerForm, phone: text})}
                  />
                </View>

                <View style={styles.inputGroup}>
                  <Text style={styles.inputLabel}>Años de experiencia</Text>
                  <TextInput
                    style={styles.textInput}
                    placeholder="Ej: 5 años"
                    placeholderTextColor="#999"
                    value={workerForm.experience}
                    onChangeText={(text) => setWorkerForm({...workerForm, experience: text})}
                  />
                </View>

                <TouchableOpacity style={styles.submitButton} onPress={handleSubmitWorker}>
                  <Ionicons name="send-outline" size={20} color="#fff" />
                  <Text style={styles.submitButtonText}>Enviar solicitud</Text>
                </TouchableOpacity>
              </View>
            </ScrollView>
          </View>
        </View>
      </Modal>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#FAF7F2',
  },
  profileCard: {
    marginHorizontal: 20,
    backgroundColor: '#C15938',
    borderRadius: 20,
    padding: 24,
    overflow: 'hidden',
  },
  profileCardContent: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  avatarContainer: {
    position: 'relative',
    marginRight: 16,
  },
  avatar: {
    width: 90,
    height: 90,
    borderRadius: 45,
    backgroundColor: '#fff',
    justifyContent: 'center',
    alignItems: 'center',
    borderWidth: 4,
    borderColor: 'rgba(255,255,255,0.3)',
  },
  avatarText: {
    fontSize: 36,
    color: '#999',
    fontWeight: 'bold',
  },
  cameraButton: {
    position: 'absolute',
    bottom: 0,
    right: 0,
    width: 32,
    height: 32,
    borderRadius: 16,
    backgroundColor: '#fff',
    justifyContent: 'center',
    alignItems: 'center',
    borderWidth: 2,
    borderColor: '#C15938',
  },
  profileInfo: {
    flex: 1,
  },
  profileName: {
    fontSize: 22,
    fontWeight: 'bold',
    color: '#fff',
    marginBottom: 8,
  },
  roleBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: 'rgba(255,255,255,0.2)',
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 16,
    alignSelf: 'flex-start',
    gap: 6,
  },
  roleBadgeText: {
    fontSize: 13,
    color: '#fff',
    fontWeight: '500',
  },
  dotsContainer: {
    position: 'absolute',
    top: 10,
    right: 10,
    flexDirection: 'row',
    flexWrap: 'wrap',
    width: 80,
    opacity: 0.3,
  },
  dot: {
    width: 6,
    height: 6,
    borderRadius: 3,
    backgroundColor: '#fff',
    margin: 3,
  },
  section: {
    marginTop: 24,
    paddingHorizontal: 20,
  },
  sectionTitle: {
    fontSize: 16,
    fontWeight: '600',
    color: '#333',
    marginBottom: 12,
  },
  infoItem: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#fff',
    borderRadius: 14,
    padding: 14,
    marginBottom: 10,
    borderWidth: 1,
    borderColor: '#E8E0D5',
  },
  infoIcon: {
    width: 40,
    height: 40,
    borderRadius: 12,
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: 12,
  },
  infoContent: {
    flex: 1,
  },
  infoLabel: {
    fontSize: 12,
    color: '#999',
    marginBottom: 2,
  },
  infoValue: {
    fontSize: 14,
    fontWeight: '600',
    color: '#333',
  },
  editButton: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    marginHorizontal: 20,
    marginTop: 20,
    paddingVertical: 14,
    backgroundColor: '#fff',
    borderRadius: 14,
    borderWidth: 1,
    borderColor: '#C15938',
    gap: 8,
  },
  editButtonText: {
    fontSize: 16,
    fontWeight: '600',
    color: '#C15938',
  },
  actionItem: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#fff',
    borderRadius: 14,
    padding: 14,
    marginBottom: 10,
    borderWidth: 1,
    borderColor: '#E8E0D5',
  },
  actionIcon: {
    width: 40,
    height: 40,
    borderRadius: 12,
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: 12,
  },
  actionText: {
    flex: 1,
    fontSize: 14,
    fontWeight: '500',
    color: '#333',
  },
  switchButton: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: '#C15938',
    paddingVertical: 14,
    borderRadius: 14,
    gap: 8,
  },
  workerButton: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: '#6B4423',
    paddingVertical: 14,
    borderRadius: 14,
    gap: 8,
  },
  switchButtonText: {
    fontSize: 16,
    fontWeight: '600',
    color: '#fff',
  },
  helpItem: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#fff',
    borderRadius: 14,
    padding: 14,
    marginBottom: 10,
    borderWidth: 1,
    borderColor: '#E8E0D5',
    gap: 12,
  },
  helpText: {
    flex: 1,
    fontSize: 14,
    color: '#333',
  },
  logoutButton: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    marginHorizontal: 20,
    marginTop: 20,
    paddingVertical: 14,
    backgroundColor: '#fff',
    borderRadius: 14,
    borderWidth: 1,
    borderColor: '#E8E0D5',
    gap: 8,
  },
  logoutText: {
    fontSize: 16,
    fontWeight: '600',
    color: '#C15938',
  },
  version: {
    textAlign: 'center',
    fontSize: 12,
    color: '#999',
    marginTop: 20,
  },
  // Modal styles
  modalOverlay: {
    flex: 1,
    backgroundColor: 'rgba(0,0,0,0.5)',
    justifyContent: 'flex-end',
  },
  modalContent: {
    backgroundColor: '#fff',
    borderTopLeftRadius: 24,
    borderTopRightRadius: 24,
    maxHeight: '90%',
  },
  modalScrollView: {
    flexGrow: 0,
  },
  modalHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: 20,
    paddingTop: 20,
    paddingBottom: 12,
    borderBottomWidth: 1,
    borderBottomColor: '#E8E0D5',
  },
  modalTitle: {
    fontSize: 18,
    fontWeight: 'bold',
    color: '#333',
    flex: 1,
  },
  closeButton: {
    width: 32,
    height: 32,
    borderRadius: 16,
    backgroundColor: '#F5F5F5',
    justifyContent: 'center',
    alignItems: 'center',
  },
  modalBody: {
    padding: 20,
  },
  modalInfoBanner: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#FFF5EE',
    padding: 12,
    borderRadius: 12,
    marginBottom: 20,
    gap: 8,
  },
  modalInfoText: {
    flex: 1,
    fontSize: 13,
    color: '#666',
  },
  inputGroup: {
    marginBottom: 16,
  },
  inputLabel: {
    fontSize: 14,
    fontWeight: '600',
    color: '#333',
    marginBottom: 8,
  },
  textInput: {
    backgroundColor: '#F5F5F5',
    borderRadius: 12,
    paddingHorizontal: 16,
    paddingVertical: 12,
    fontSize: 14,
    color: '#333',
  },
  textArea: {
    height: 100,
    textAlignVertical: 'top',
  },
  categoriesScroll: {
    marginBottom: 8,
  },
  categoryChip: {
    paddingHorizontal: 16,
    paddingVertical: 8,
    borderRadius: 20,
    backgroundColor: '#F5F5F5',
    marginRight: 8,
    borderWidth: 1,
    borderColor: '#E8E0D5',
  },
  categoryChipActive: {
    backgroundColor: '#C15938',
    borderColor: '#C15938',
  },
  categoryChipText: {
    fontSize: 13,
    color: '#666',
    fontWeight: '500',
  },
  categoryChipTextActive: {
    color: '#fff',
  },
  submitButton: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: '#C15938',
    paddingVertical: 14,
    borderRadius: 12,
    marginTop: 10,
    gap: 8,
  },
  submitButtonText: {
    fontSize: 16,
    fontWeight: 'bold',
    color: '#fff',
  },
});