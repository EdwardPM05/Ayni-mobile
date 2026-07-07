import React, { useState, useCallback } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  Image,
  Alert,
  Modal,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useScrollY } from '../../context/ScrollContext';

const REQUESTS = [
  {
    id: '1',
    professional: 'Liz Evelyn Obregon Olivera',
    category: 'Decoradora Profesional',
    service: 'Decoración de quinceañera',
    date: '15 Jun 2026',
    status: 'completed',
    price: 'S/. 850',
    rating: 5,
    profileImage: require('../../../assets/images/liz_perfil.jpeg'),
  },
  {
    id: '2',
    professional: "D' Gloria",
    category: 'Tortas y Postres',
    service: 'Torta temática infantil',
    date: '28 May 2026',
    status: 'completed',
    price: 'S/. 180',
    rating: 5,
    profileImage: require('../../../assets/images/dgloria_perfil.jpeg'),
  },
  {
    id: '3',
    professional: 'TabulaRasa',
    category: 'Eventos y Música',
    service: 'Servicio de bar para fiesta',
    date: '10 Jul 2026',
    status: 'in_progress',
    price: 'S/. 500',
    rating: null,
    profileImage: require('../../../assets/images/tabula_perfil.jpeg'),
  },
  {
    id: '4',
    professional: 'El Sabor de lo Casero',
    category: 'Postres Caseros',
    service: 'Bocaditos para evento corporativo',
    date: '20 Jul 2026',
    status: 'pending',
    price: 'S/. 350',
    rating: null,
    profileImage: require('../../../assets/images/casero_perfil.jpeg'),
  },
  {
    id: '5',
    professional: 'Liz Evelyn Obregon Olivera',
    category: 'Decoradora Profesional',
    service: 'Decoración de baby shower',
    date: '02 May 2026',
    status: 'completed',
    price: 'S/. 700',
    rating: 4,
    profileImage: require('../../../assets/images/liz_perfil.jpeg'),
  },
];

interface MyRequestsScreenProps {
  navigation: any;
}

export default function MyRequestsScreen({ navigation }: MyRequestsScreenProps) {
  const { scrollY } = useScrollY();
  const [activeFilter, setActiveFilter] = useState('all');
  const [reorderModalVisible, setReorderModalVisible] = useState(false);
  const [contactModalVisible, setContactModalVisible] = useState(false);
  const [selectedRequest, setSelectedRequest] = useState<any>(null);

  const handleScroll = useCallback((event: any) => {
    scrollY.setValue(event.nativeEvent.contentOffset.y);
  }, [scrollY]);

  const filteredRequests = activeFilter === 'all'
    ? REQUESTS
    : REQUESTS.filter(r => r.status === activeFilter);

  const getStatusInfo = (status: string) => {
    switch (status) {
      case 'completed':
        return { label: 'Completado', color: '#4CAF50', icon: 'checkmark-circle' };
      case 'in_progress':
        return { label: 'En progreso', color: '#FF9800', icon: 'time-outline' };
      case 'pending':
        return { label: 'Pendiente', color: '#2196F3', icon: 'hourglass-outline' };
      default:
        return { label: 'Desconocido', color: '#999', icon: 'help-circle-outline' };
    }
  };

  const handleReorder = (request: any) => {
    setSelectedRequest(request);
    setReorderModalVisible(true);
  };

  const handleContact = (request: any) => {
    setSelectedRequest(request);
    setContactModalVisible(true);
  };

  const confirmReorder = () => {
    setReorderModalVisible(false);
    Alert.alert(
      'Solicitud enviada',
      `Se ha enviado una nueva solicitud a ${selectedRequest?.professional} para ${selectedRequest?.service}`,
      [{ text: 'OK' }]
    );
  };

  const confirmContact = () => {
    setContactModalVisible(false);
    Alert.alert(
      'Contactando...',
      `Abriendo chat con ${selectedRequest?.professional}...`,
      [{ text: 'OK' }]
    );
  };

  return (
    <View style={styles.container}>
      <ScrollView
        onScroll={handleScroll}
        scrollEventThrottle={16}
        showsVerticalScrollIndicator={false}
        contentContainerStyle={{ paddingTop: 60 }}
      >
        {/* Filtros */}
        <ScrollView
          horizontal
          showsHorizontalScrollIndicator={false}
          style={styles.filtersScroll}
          contentContainerStyle={styles.filtersContainer}
        >
          <TouchableOpacity
            style={[styles.filterButton, activeFilter === 'all' && styles.filterButtonActive]}
            onPress={() => setActiveFilter('all')}
          >
            <Ionicons name="list-outline" size={16} color={activeFilter === 'all' ? '#fff' : '#666'} />
            <Text style={[styles.filterText, activeFilter === 'all' && styles.filterTextActive]}>
              Todos
            </Text>
          </TouchableOpacity>
          <TouchableOpacity
            style={[styles.filterButton, activeFilter === 'completed' && styles.filterButtonActive]}
            onPress={() => setActiveFilter('completed')}
          >
            <Ionicons name="checkmark-circle-outline" size={16} color={activeFilter === 'completed' ? '#fff' : '#666'} />
            <Text style={[styles.filterText, activeFilter === 'completed' && styles.filterTextActive]}>
              Completados
            </Text>
          </TouchableOpacity>
          <TouchableOpacity
            style={[styles.filterButton, activeFilter === 'in_progress' && styles.filterButtonActive]}
            onPress={() => setActiveFilter('in_progress')}
          >
            <Ionicons name="time-outline" size={16} color={activeFilter === 'in_progress' ? '#fff' : '#666'} />
            <Text style={[styles.filterText, activeFilter === 'in_progress' && styles.filterTextActive]}>
              En progreso
            </Text>
          </TouchableOpacity>
          <TouchableOpacity
            style={[styles.filterButton, activeFilter === 'pending' && styles.filterButtonActive]}
            onPress={() => setActiveFilter('pending')}
          >
            <Ionicons name="hourglass-outline" size={16} color={activeFilter === 'pending' ? '#fff' : '#666'} />
            <Text style={[styles.filterText, activeFilter === 'pending' && styles.filterTextActive]}>
              Pendientes
            </Text>
          </TouchableOpacity>
        </ScrollView>

        {/* Lista de solicitudes */}
        <View style={styles.requestsList}>
          {filteredRequests.map((request) => {
            const statusInfo = getStatusInfo(request.status);
            return (
              <TouchableOpacity key={request.id} style={styles.requestCard}>
                <View style={styles.requestHeader}>
                  <Image source={request.profileImage} style={styles.requestAvatar} />
                  <View style={styles.requestHeaderInfo}>
                    <Text style={styles.requestProfessional} numberOfLines={1}>
                      {request.professional}
                    </Text>
                    <Text style={styles.requestCategory}>{request.category}</Text>
                  </View>
                  <View style={[styles.statusBadge, { backgroundColor: statusInfo.color + '20' }]}>
                    <Ionicons name={statusInfo.icon as any} size={12} color={statusInfo.color} />
                    <Text style={[styles.statusText, { color: statusInfo.color }]}>
                      {statusInfo.label}
                    </Text>
                  </View>
                </View>

                <View style={styles.requestService}>
                  <Ionicons name="briefcase-outline" size={16} color="#666" />
                  <Text style={styles.requestServiceText}>{request.service}</Text>
                </View>

                <View style={styles.requestFooter}>
                  <View style={styles.requestDate}>
                    <Ionicons name="calendar-outline" size={14} color="#999" />
                    <Text style={styles.requestDateText}>{request.date}</Text>
                  </View>
                  <Text style={styles.requestPrice}>{request.price}</Text>
                </View>

                {request.status === 'completed' && request.rating && (
                  <View style={styles.requestRating}>
                    <Text style={styles.ratingLabel}>Tu calificación:</Text>
                    <View style={styles.starsContainer}>
                      {[1, 2, 3, 4, 5].map((star) => (
                        <Ionicons
                          key={star}
                          name={star <= request.rating ? 'star' : 'star-outline'}
                          size={16}
                          color="#F4A460"
                        />
                      ))}
                    </View>
                  </View>
                )}

                {request.status === 'completed' && (
                  <TouchableOpacity
                    style={styles.reorderButton}
                    onPress={() => handleReorder(request)}
                  >
                    <Ionicons name="repeat-outline" size={14} color="#C15938" />
                    <Text style={styles.reorderButtonText}>Volver a solicitar</Text>
                  </TouchableOpacity>
                )}

                {request.status === 'in_progress' && (
                  <TouchableOpacity
                    style={styles.contactButton}
                    onPress={() => handleContact(request)}
                  >
                    <Ionicons name="chatbubble-outline" size={14} color="#fff" />
                    <Text style={styles.contactButtonText}>Contactar</Text>
                  </TouchableOpacity>
                )}
              </TouchableOpacity>
            );
          })}
        </View>

        <View style={{ height: 20 }} />
      </ScrollView>

      {/* Modal de reordenar */}
      <Modal
        visible={reorderModalVisible}
        animationType="slide"
        transparent={true}
        onRequestClose={() => setReorderModalVisible(false)}
      >
        <View style={styles.modalOverlay}>
          <View style={styles.modalContent}>
            <View style={styles.modalHeader}>
              <Text style={styles.modalTitle}>Volver a solicitar</Text>
              <TouchableOpacity
                style={styles.closeButton}
                onPress={() => setReorderModalVisible(false)}
              >
                <Ionicons name="close" size={24} color="#333" />
              </TouchableOpacity>
            </View>

            <ScrollView style={styles.modalScrollView} showsVerticalScrollIndicator={false}>
              <View style={styles.modalBody}>
                <Image source={selectedRequest?.profileImage} style={styles.modalAvatar} />
                <Text style={styles.modalProfessional}>{selectedRequest?.professional}</Text>
                <Text style={styles.modalService}>{selectedRequest?.service}</Text>
                
                <View style={styles.modalInfoRow}>
                  <Ionicons name="calendar-outline" size={18} color="#666" />
                  <Text style={styles.modalInfoText}>Fecha: {selectedRequest?.date}</Text>
                </View>
                
                <View style={styles.modalInfoRow}>
                  <Ionicons name="pricetag-outline" size={18} color="#666" />
                  <Text style={styles.modalInfoText}>Precio: {selectedRequest?.price}</Text>
                </View>

                <TouchableOpacity style={styles.modalConfirmButton} onPress={confirmReorder}>
                  <Ionicons name="checkmark-circle-outline" size={20} color="#fff" />
                  <Text style={styles.modalConfirmButtonText}>Confirmar solicitud</Text>
                </TouchableOpacity>
              </View>
            </ScrollView>
          </View>
        </View>
      </Modal>

      {/* Modal de contactar */}
      <Modal
        visible={contactModalVisible}
        animationType="slide"
        transparent={true}
        onRequestClose={() => setContactModalVisible(false)}
      >
        <View style={styles.modalOverlay}>
          <View style={styles.modalContent}>
            <View style={styles.modalHeader}>
              <Text style={styles.modalTitle}>Contactar profesional</Text>
              <TouchableOpacity
                style={styles.closeButton}
                onPress={() => setContactModalVisible(false)}
              >
                <Ionicons name="close" size={24} color="#333" />
              </TouchableOpacity>
            </View>

            <ScrollView style={styles.modalScrollView} showsVerticalScrollIndicator={false}>
              <View style={styles.modalBody}>
                <Image source={selectedRequest?.profileImage} style={styles.modalAvatar} />
                <Text style={styles.modalProfessional}>{selectedRequest?.professional}</Text>
                <Text style={styles.modalService}>{selectedRequest?.service}</Text>
                
                <View style={styles.modalInfoRow}>
                  <Ionicons name="chatbubbles-outline" size={18} color="#666" />
                  <Text style={styles.modalInfoText}>Servicio en progreso</Text>
                </View>

                <View style={styles.contactOptions}>
                  <TouchableOpacity style={styles.contactOptionButton} onPress={confirmContact}>
                    <Ionicons name="logo-whatsapp" size={24} color="#25D366" />
                    <Text style={styles.contactOptionText}>WhatsApp</Text>
                  </TouchableOpacity>
                  
                  <TouchableOpacity style={styles.contactOptionButton} onPress={confirmContact}>
                    <Ionicons name="call-outline" size={24} color="#C15938" />
                    <Text style={styles.contactOptionText}>Llamar</Text>
                  </TouchableOpacity>
                  
                  <TouchableOpacity style={styles.contactOptionButton} onPress={confirmContact}>
                    <Ionicons name="chatbubble-outline" size={24} color="#2196F3" />
                    <Text style={styles.contactOptionText}>Mensaje</Text>
                  </TouchableOpacity>
                </View>
              </View>
            </ScrollView>
          </View>
        </View>
      </Modal>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#FAF7F2',
  },
  filtersScroll: {
    marginBottom: 16,
  },
  filtersContainer: {
    paddingHorizontal: 20,
    gap: 8,
  },
  filterButton: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 14,
    paddingVertical: 10,
    borderRadius: 20,
    backgroundColor: '#fff',
    borderWidth: 1,
    borderColor: '#E8E0D5',
    gap: 6,
  },
  filterButtonActive: {
    backgroundColor: '#C15938',
    borderColor: '#C15938',
  },
  filterText: {
    fontSize: 13,
    color: '#666',
    fontWeight: '500',
  },
  filterTextActive: {
    color: '#fff',
  },
  requestsList: {
    paddingHorizontal: 20,
  },
  requestCard: {
    backgroundColor: '#fff',
    borderRadius: 16,
    padding: 16,
    marginBottom: 12,
    borderWidth: 1,
    borderColor: '#E8E0D5',
  },
  requestHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 12,
  },
  requestAvatar: {
    width: 44,
    height: 44,
    borderRadius: 22,
    marginRight: 12,
  },
  requestHeaderInfo: {
    flex: 1,
  },
  requestProfessional: {
    fontSize: 14,
    fontWeight: 'bold',
    color: '#333',
  },
  requestCategory: {
    fontSize: 12,
    color: '#666',
    marginTop: 2,
  },
  statusBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 12,
    gap: 4,
  },
  statusText: {
    fontSize: 11,
    fontWeight: '600',
  },
  requestService: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 12,
    gap: 8,
  },
  requestServiceText: {
    fontSize: 13,
    color: '#333',
    flex: 1,
  },
  requestFooter: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 8,
  },
  requestDate: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
  },
  requestDateText: {
    fontSize: 12,
    color: '#999',
  },
  requestPrice: {
    fontSize: 16,
    fontWeight: 'bold',
    color: '#C15938',
  },
  requestRating: {
    flexDirection: 'row',
    alignItems: 'center',
    marginTop: 8,
    paddingTop: 8,
    borderTopWidth: 1,
    borderTopColor: '#E8E0D5',
    gap: 8,
  },
  ratingLabel: {
    fontSize: 12,
    color: '#666',
  },
  starsContainer: {
    flexDirection: 'row',
    gap: 2,
  },
  reorderButton: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    marginTop: 12,
    paddingVertical: 10,
    backgroundColor: '#FFF5EE',
    borderRadius: 12,
    borderWidth: 1,
    borderColor: '#C15938',
    gap: 6,
  },
  reorderButtonText: {
    fontSize: 13,
    fontWeight: '600',
    color: '#C15938',
  },
  contactButton: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    marginTop: 12,
    paddingVertical: 10,
    backgroundColor: '#C15938',
    borderRadius: 12,
    gap: 6,
  },
  contactButtonText: {
    fontSize: 13,
    fontWeight: '600',
    color: '#fff',
  },
  modalOverlay: {
    flex: 1,
    backgroundColor: 'rgba(0,0,0,0.5)',
    justifyContent: 'flex-end',
  },
  modalContent: {
    backgroundColor: '#fff',
    borderTopLeftRadius: 24,
    borderTopRightRadius: 24,
    maxHeight: '80%',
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
    alignItems: 'center',
    padding: 20,
    paddingBottom: 30,
  },
  modalAvatar: {
    width: 80,
    height: 80,
    borderRadius: 40,
    marginBottom: 12,
  },
  modalProfessional: {
    fontSize: 18,
    fontWeight: 'bold',
    color: '#333',
    marginBottom: 4,
  },
  modalService: {
    fontSize: 14,
    color: '#666',
    marginBottom: 16,
  },
  modalInfoRow: {
    flexDirection: 'row',
    alignItems: 'center',
    alignSelf: 'stretch',
    paddingHorizontal: 20,
    marginBottom: 8,
    gap: 8,
  },
  modalInfoText: {
    fontSize: 14,
    color: '#333',
  },
  modalConfirmButton: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: '#C15938',
    marginTop: 24,
    marginBottom: 10,
    paddingVertical: 14,
    paddingHorizontal: 40,
    borderRadius: 12,
    gap: 8,
  },
  modalConfirmButtonText: {
    fontSize: 16,
    fontWeight: 'bold',
    color: '#fff',
  },
  contactOptions: {
    flexDirection: 'row',
    justifyContent: 'space-around',
    width: '100%',
    marginTop: 20,
  },
  contactOptionButton: {
    alignItems: 'center',
    padding: 16,
    backgroundColor: '#F5F5F5',
    borderRadius: 16,
    width: 100,
  },
  contactOptionText: {
    fontSize: 12,
    color: '#333',
    marginTop: 8,
    fontWeight: '500',
  },
});