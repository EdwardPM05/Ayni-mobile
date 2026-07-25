import React, { useCallback, useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  Dimensions,
  Image,
  Modal,
  FlatList,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useScrollY } from '../../context/ScrollContext';
import { useAuth } from '../../context/AuthContext';

const { width: SCREEN_WIDTH } = Dimensions.get('window');

const CATEGORIES = [
  { id: '1', name: 'Electricista', icon: require('../../../assets/iconos/ic_electricista.png') },
  { id: '2', name: 'Eventos', icon: require('../../../assets/iconos/ic_eventos.png') },
  { id: '3', name: 'Músicos', icon: require('../../../assets/iconos/ic_musicos.png') },
  { id: '4', name: 'Programador', icon: require('../../../assets/iconos/ic_programador.png') },
  { id: '5', name: 'Tortas', icon: require('../../../assets/iconos/ic_tortas.png') },
];

const RECOMMENDATIONS = [
  {
    id: '1',
    title: 'Asegura la calidad',
    subtitle: 'Expertos calificados para tu hogar',
    icon: require('../../../assets/iconos/ic_card1.png'),
  },
  {
    id: '2',
    title: 'Lanza tu proyecto',
    subtitle: 'Desarrolladores expertos a un clic',
    icon: require('../../../assets/iconos/ic_card2.png'),
  },
  {
    id: '3',
    title: 'Decoraciones únicas',
    subtitle: 'Ambientes memorables para tus eventos',
    icon: require('../../../assets/iconos/ic_card3.png'),
  },
];

const FEATURED_PROFESSIONALS = [
  {
    id: '1',
    name: 'Liz Evelyn Obregon Olivera',
    category: 'Decoradora Profesional',
    description: 'Soy decoradora profesional con más de 5 años de experiencia en todo tipo de eventos: cumpleaños infantiles, quinceañeros, bodas, baby showers, fiestas temáticas y más. Me especializo en crear ambientes únicos y memorables.',
    address: 'Av. 3 de Octubre, Villa El Salvador',
    business: 'Liz Evelyn Obregon Olivera',
    profileImage: require('../../../assets/images/liz_perfil.jpeg'),
    complementaryImages: [
      require('../../../assets/images/liz1.jpeg'),
      require('../../../assets/images/liz2.jpeg'),
      require('../../../assets/images/liz3.jpeg'),
      require('../../../assets/images/liz4.jpeg'),
      require('../../../assets/images/liz5.jpeg'),
    ],
    available: true,
    verified: true,
    services: [
      { type: 'Decoración de eventos', price: 'A pedido' },
    ],
  },
  {
    id: '2',
    name: 'TabulaRasa',
    category: 'Eventos y Música',
    description: 'https://www.facebook.com/share/17u7zvGMjt/',
    address: '',
    business: 'TabulaRasa',
    profileImage: require('../../../assets/images/tabula_perfil.jpeg'),
    complementaryImages: [
      require('../../../assets/images/tabula1.jpeg'),
      require('../../../assets/images/tabula2.jpeg'),
      require('../../../assets/images/tabula3.jpeg'),
      require('../../../assets/images/tabula4.jpeg'),
      require('../../../assets/images/tabula5.jpeg'),
    ],
    available: true,
    verified: true,
    services: [
      { type: 'Bar con Back line (con equipos)', price: '500 por 2 h' },
      { type: 'Bar sin Back line', price: '800 por 2 h' },
      { type: 'Eventos privados (cumpleaños, bodas, etc)', price: '900 a 1100 por 2 h' },
    ],
  },
  {
    id: '3',
    name: "D' Gloria",
    category: 'Tortas y Postres',
    description: 'Tortas temáticas artesanales, elaboradas en masa elástica, fondant, chantilly, al gusto del cliente. Maquetas a pedido. Elaboración de bocaditos.',
    address: 'Mz O1, Lt06, 1era etapa Urb. Pachacamac, V.E.S',
    business: "D' Gloria (Tortas postres y más)",
    profileImage: require('../../../assets/images/dgloria_perfil.jpeg'),
    complementaryImages: [
      require('../../../assets/images/dgloria1.jpeg'),
      require('../../../assets/images/dgloria2.jpeg'),
      require('../../../assets/images/dgloria4.jpeg'),
      require('../../../assets/images/dgloria5.jpeg'),
      require('../../../assets/images/dgloria6.jpeg'),
      require('../../../assets/images/dgloria7.jpeg'),
      require('../../../assets/images/dgloria8.jpeg'),
    ],
    available: true,
    verified: true,
    services: [
      { type: 'Tortas temáticas artesanales', price: 'A pedido' },
      { type: 'Maquetas', price: 'A pedido' },
      { type: 'Bocaditos', price: 'A pedido' },
    ],
  },
  {
    id: '4',
    name: 'El Sabor de lo Casero',
    category: 'Postres Caseros',
    description: 'El sabor de lo casero en cada bocado. Elaboramos postres caseros con ingredientes frescos, dedicación y mucho cariño para hacer especiales tus momentos.',
    address: 'Sector 1 gr 21 Mz H lote 8 Villa',
    business: 'El Sabor de lo Casero',
    profileImage: require('../../../assets/images/casero_perfil.jpeg'),
    complementaryImages: [
      require('../../../assets/images/casero1.jpeg'),
      require('../../../assets/images/casero2.jpeg'),
      require('../../../assets/images/casero3.jpeg'),
      require('../../../assets/images/casero4.jpeg'),
      require('../../../assets/images/casero5.jpeg'),
    ],
    available: true,
    verified: true,
    services: [
      { type: 'Postres caseros', price: 'A pedido' },
    ],
  },
];

interface HomeScreenProps {
  navigation: any;
}

export default function HomeScreen({ navigation }: HomeScreenProps) {
  const { scrollY } = useScrollY();
  const { user } = useAuth();
  const [selectedProfessional, setSelectedProfessional] = useState<typeof FEATURED_PROFESSIONALS[0] | null>(null);
  const [modalVisible, setModalVisible] = useState(false);

  const handleScroll = useCallback((event: any) => {
    scrollY.setValue(event.nativeEvent.contentOffset.y);
  }, [scrollY]);

  const handleContact = (prof: typeof FEATURED_PROFESSIONALS[0]) => {
    setSelectedProfessional(prof);
    setModalVisible(true);
  };

  const handleStartChat = () => {
    if (!selectedProfessional) return;
    
    const chatData = {
      id: selectedProfessional.id,
      name: selectedProfessional.name,
      category: selectedProfessional.category,
      profileImage: selectedProfessional.profileImage,
      isOnline: selectedProfessional.available,
      isNew: true,
      services: selectedProfessional.services,
      complementaryImages: selectedProfessional.complementaryImages,
    };
    
    setModalVisible(false);
    navigation.navigate('ChatScreen', { chat: chatData });
  };

  return (
    <ScrollView
      style={styles.container}
      onScroll={handleScroll}
      scrollEventThrottle={16}
      showsVerticalScrollIndicator={false}
      contentContainerStyle={{ paddingTop: 50 }}
    >
      {/* Search Bar */}
      <View style={styles.searchCard}>
        <View style={styles.searchRow}>
          <View style={styles.searchContent}>
            <Ionicons name="search" size={22} color="#666" />
            <Text style={styles.searchText}>¡Hola!</Text>
          </View>
          <TouchableOpacity style={styles.laterButton}>
            <Ionicons name="calendar-outline" size={18} color="#333" />
            <Text style={styles.laterButtonText}>Más tarde</Text>
          </TouchableOpacity>
        </View>
      </View>

      {/* Último servicio */}
      <TouchableOpacity style={styles.lastServiceCard}>
        <Image source={FEATURED_PROFESSIONALS[0].profileImage} style={styles.lastServiceAvatar} />
        <View style={styles.lastServiceInfo}>
          <Text style={styles.lastServiceName} numberOfLines={1}>{FEATURED_PROFESSIONALS[0].name}</Text>
          <Text style={styles.lastServiceAddress} numberOfLines={1}>{FEATURED_PROFESSIONALS[0].address}</Text>
        </View>
        <Ionicons name="chevron-forward" size={18} color="#ccc" />
      </TouchableOpacity>

      {/* Para ti */}
      <View style={styles.section}>
        <View style={styles.sectionHeader}>
          <Text style={styles.sectionTitle}>Para ti</Text>
          <TouchableOpacity style={styles.seeAllButton}>
            <Ionicons name="arrow-forward" size={20} color="#C15938" />
          </TouchableOpacity>
        </View>
        <ScrollView horizontal showsHorizontalScrollIndicator={false} style={styles.categoriesScroll}>
          {CATEGORIES.map((category) => (
            <TouchableOpacity
              key={category.id}
              style={styles.categoryCard}
              onPress={() => navigation.navigate('Mapa', { category: category.name })}
            >
              <View style={styles.categoryCircle}>
                <Image source={category.icon} style={styles.categoryIconImage} />
              </View>
              <Text style={styles.categoryName}>{category.name}</Text>
            </TouchableOpacity>
          ))}
        </ScrollView>
      </View>

      {/* Recomendaciones */}
      <View style={styles.section}>
        <Text style={styles.sectionTitle}>Recomendaciones</Text>
        <ScrollView horizontal showsHorizontalScrollIndicator={false} style={styles.recommendationsScroll}>
          {RECOMMENDATIONS.map((rec) => (
            <TouchableOpacity key={rec.id} style={styles.recommendationCard}>
              <Image source={rec.icon} style={styles.recommendationImage} />
              <View style={styles.recommendationInfo}>
                <Text style={styles.recommendationTitle}>{rec.title}</Text>
                <Text style={styles.recommendationSubtitle}>{rec.subtitle}</Text>
              </View>
            </TouchableOpacity>
          ))}
        </ScrollView>
      </View>

      {/* Profesionales destacados */}
      <View style={styles.section}>
        <Text style={styles.sectionTitle}>Profesionales destacados</Text>
        {FEATURED_PROFESSIONALS.map((prof) => (
          <TouchableOpacity
            key={prof.id}
            style={styles.professionalCard}
            onPress={() => handleContact(prof)}
          >
            <Image source={prof.profileImage} style={styles.professionalAvatar} />
            <View style={styles.professionalInfo}>
              <View style={styles.professionalNameRow}>
                <Text style={styles.professionalName} numberOfLines={1}>{prof.name}</Text>
                {prof.verified && (
                  <Ionicons name="checkmark-circle" size={14} color="#C15938" />
                )}
              </View>
              <Text style={styles.professionalCategory}>{prof.category}</Text>
              <View style={styles.professionalAvailability}>
                <View style={styles.availabilityDot} />
                <Text style={styles.availabilityText}>Disponible</Text>
              </View>
            </View>
            <TouchableOpacity
              style={styles.contactButton}
              onPress={() => handleContact(prof)}
            >
              <Text style={styles.contactButtonText}>Contactar</Text>
              <Ionicons name="chevron-forward" size={14} color="#fff" />
            </TouchableOpacity>
          </TouchableOpacity>
        ))}
      </View>

      <View style={{ height: 20 }} />

      {/* Modal de contacto */}
      <Modal
        visible={modalVisible}
        animationType="slide"
        transparent={true}
        onRequestClose={() => setModalVisible(false)}
      >
        <View style={styles.modalOverlay}>
          <View style={styles.modalContent}>
            {/* Header del modal */}
            <View style={styles.modalHeader}>
              <Text style={styles.modalTitle}>{selectedProfessional?.name}</Text>
              <TouchableOpacity
                style={styles.closeButton}
                onPress={() => setModalVisible(false)}
              >
                <Ionicons name="close" size={24} color="#333" />
              </TouchableOpacity>
            </View>

            <ScrollView showsVerticalScrollIndicator={false}>
              {/* Foto de perfil */}
              <View style={styles.modalProfileSection}>
                <Image
                  source={selectedProfessional?.profileImage}
                  style={styles.modalProfileImage}
                />
                <Text style={styles.modalBusiness}>{selectedProfessional?.business}</Text>
                <Text style={styles.modalCategory}>{selectedProfessional?.category}</Text>
              </View>

              {/* Dirección */}
              {selectedProfessional?.address ? (
                <View style={styles.modalInfoRow}>
                  <Ionicons name="location-outline" size={18} color="#C15938" />
                  <Text style={styles.modalInfoText}>{selectedProfessional.address}</Text>
                </View>
              ) : null}

              {/* Descripción */}
              <View style={styles.modalDescription}>
                <Text style={styles.modalDescriptionText}>{selectedProfessional?.description}</Text>
              </View>

              {/* Servicios y precios */}
              <View style={styles.modalServicesSection}>
                <Text style={styles.modalSectionTitle}>Servicios y Precios</Text>
                {selectedProfessional?.services.map((service, index) => (
                  <View key={index} style={styles.modalServiceItem}>
                    <Ionicons name="checkmark-circle" size={16} color="#4CAF50" />
                    <View style={styles.modalServiceInfo}>
                      <Text style={styles.modalServiceType}>{service.type}</Text>
                      <Text style={styles.modalServicePrice}>{service.price}</Text>
                    </View>
                  </View>
                ))}
              </View>

              {/* Fotos complementarias */}
              <View style={styles.modalGallerySection}>
                <Text style={styles.modalSectionTitle}>Galería</Text>
                <FlatList
                  data={selectedProfessional?.complementaryImages}
                  horizontal
                  showsHorizontalScrollIndicator={false}
                  keyExtractor={(_, index) => index.toString()}
                  renderItem={({ item }) => (
                    <Image source={item} style={styles.modalGalleryImage} />
                  )}
                />
              </View>

              {/* Botón de iniciar chat */}
              <TouchableOpacity style={styles.modalChatButton} onPress={handleStartChat}>
                <Ionicons name="chatbubble-ellipses" size={20} color="#fff" />
                <Text style={styles.modalChatButtonText}>Iniciar chat</Text>
              </TouchableOpacity>

              <View style={{ height: 20 }} />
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
  searchCard: {
    marginHorizontal: 20,
    backgroundColor: '#fff',
    borderRadius: 20,
    borderWidth: 1,
    borderColor: '#E8E0D5',
  },
  searchRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 18,
    paddingVertical: 14,
  },
  searchContent: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
  },
  searchText: {
    fontSize: 16,
    color: '#333',
    fontWeight: '500',
  },
  laterButton: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#F5F5F5',
    paddingHorizontal: 14,
    paddingVertical: 10,
    borderRadius: 20,
    gap: 6,
  },
  laterButtonText: {
    fontSize: 13,
    color: '#333',
    fontWeight: '600',
  },
  lastServiceCard: {
    flexDirection: 'row',
    alignItems: 'center',
    marginHorizontal: 20,
    marginTop: 16,
    backgroundColor: '#fff',
    borderRadius: 16,
    paddingHorizontal: 16,
    paddingVertical: 14,
    borderWidth: 1,
    borderColor: '#E8E0D5',
  },
  lastServiceAvatar: {
    width: 40,
    height: 40,
    borderRadius: 20,
    marginRight: 12,
  },
  lastServiceInfo: {
    flex: 1,
  },
  lastServiceName: {
    fontSize: 14,
    fontWeight: '700',
    color: '#333',
  },
  lastServiceAddress: {
    fontSize: 12,
    color: '#999',
    marginTop: 2,
  },
  section: {
    marginTop: 24,
    paddingHorizontal: 20,
  },
  sectionHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
  },
  sectionTitle: {
    fontSize: 18,
    fontWeight: 'bold',
    color: '#333',
    marginBottom: 14,
  },
  seeAllButton: {
    width: 36,
    height: 36,
    borderRadius: 18,
    backgroundColor: '#FFF5EE',
    justifyContent: 'center',
    alignItems: 'center',
    borderWidth: 1,
    borderColor: '#E8E0D5',
    marginTop: -4,
  },
  categoriesScroll: {
    marginLeft: -20,
    paddingLeft: 20,
  },
  categoryCard: {
    alignItems: 'center',
    marginRight: 20,
    width: 80,
  },
  categoryCircle: {
    width: 72,
    height: 72,
    borderRadius: 36,
    backgroundColor: '#fff',
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: 8,
    borderWidth: 1,
    borderColor: '#E8E0D5',
    elevation: 2,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.08,
    shadowRadius: 4,
  },
  categoryIconImage: {
    width: 40,
    height: 40,
  },
  categoryName: {
    fontSize: 12,
    color: '#333',
    textAlign: 'center',
    fontWeight: '500',
  },
  recommendationsScroll: {
    marginLeft: -20,
    paddingLeft: 20,
  },
  recommendationCard: {
    width: SCREEN_WIDTH * 0.55,
    backgroundColor: '#fff',
    borderRadius: 16,
    marginRight: 14,
    overflow: 'hidden',
    borderWidth: 1,
    borderColor: '#E8E0D5',
  },
  recommendationImage: {
    height: 100,
    width: '100%',
    borderTopLeftRadius: 16,
    borderTopRightRadius: 16,
  },
  recommendationInfo: {
    padding: 14,
  },
  recommendationTitle: {
    fontSize: 14,
    fontWeight: 'bold',
    color: '#333',
    marginBottom: 4,
  },
  recommendationSubtitle: {
    fontSize: 12,
    color: '#666',
    lineHeight: 18,
  },
  professionalCard: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#fff',
    borderRadius: 14,
    padding: 12,
    marginBottom: 12,
    borderWidth: 1,
    borderColor: '#E8E0D5',
  },
  professionalAvatar: {
    width: 48,
    height: 48,
    borderRadius: 24,
    marginRight: 10,
  },
  professionalInfo: {
    flex: 1,
    marginRight: 8,
  },
  professionalNameRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
  },
  professionalName: {
    fontSize: 14,
    fontWeight: 'bold',
    color: '#333',
  },
  professionalCategory: {
    fontSize: 12,
    color: '#666',
    marginTop: 2,
  },
  professionalAvailability: {
    flexDirection: 'row',
    alignItems: 'center',
    marginTop: 6,
    gap: 4,
  },
  availabilityDot: {
    width: 7,
    height: 7,
    borderRadius: 4,
    backgroundColor: '#4CAF50',
  },
  availabilityText: {
    fontSize: 11,
    color: '#666',
  },
  contactButton: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#C15938',
    paddingHorizontal: 10,
    paddingVertical: 7,
    borderRadius: 16,
    gap: 2,
  },
  contactButtonText: {
    fontSize: 11,
    color: '#fff',
    fontWeight: '600',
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
    paddingBottom: 20,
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
    fontSize: 20,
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
  modalProfileSection: {
    alignItems: 'center',
    paddingVertical: 20,
  },
  modalProfileImage: {
    width: 100,
    height: 100,
    borderRadius: 50,
    marginBottom: 12,
  },
  modalBusiness: {
    fontSize: 16,
    fontWeight: 'bold',
    color: '#333',
    textAlign: 'center',
  },
  modalCategory: {
    fontSize: 13,
    color: '#666',
    marginTop: 4,
  },
  modalInfoRow: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 20,
    marginBottom: 12,
    gap: 8,
  },
  modalInfoText: {
    fontSize: 13,
    color: '#333',
    flex: 1,
  },
  modalDescription: {
    paddingHorizontal: 20,
    marginBottom: 16,
  },
  modalDescriptionText: {
    fontSize: 13,
    color: '#555',
    lineHeight: 20,
  },
  modalServicesSection: {
    paddingHorizontal: 20,
    marginBottom: 16,
  },
  modalSectionTitle: {
    fontSize: 16,
    fontWeight: 'bold',
    color: '#333',
    marginBottom: 10,
  },
  modalServiceItem: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 8,
    gap: 8,
  },
  modalServiceInfo: {
    flex: 1,
  },
  modalServiceType: {
    fontSize: 13,
    fontWeight: '600',
    color: '#333',
  },
  modalServicePrice: {
    fontSize: 12,
    color: '#C15938',
    fontWeight: '500',
  },
  modalGallerySection: {
    paddingHorizontal: 20,
    marginBottom: 16,
  },
  modalGalleryImage: {
    width: 120,
    height: 120,
    borderRadius: 12,
    marginRight: 10,
  },
  modalChatButton: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: '#C15938',
    marginHorizontal: 20,
    paddingVertical: 14,
    borderRadius: 12,
    gap: 8,
  },
  modalChatButtonText: {
    fontSize: 16,
    fontWeight: 'bold',
    color: '#fff',
  },
});