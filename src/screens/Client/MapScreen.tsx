import React, { useState, useRef } from 'react';
import {
  View,
  Text,
  StyleSheet,
  Dimensions,
  TouchableOpacity,
  TextInput,
  Image,
  Modal,
  ScrollView,
  FlatList,
} from 'react-native';
import { WebView } from 'react-native-webview';
import { Ionicons } from '@expo/vector-icons';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

const { width } = Dimensions.get('window');

const PROFESSIONALS = [
  {
    uid: '1',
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
    lat: -12.2100,
    lng: -76.9200,
    rating: 4.9,
    totalReviews: 85,
    services: [
      { type: 'Decoración de eventos', price: 'A pedido' },
    ],
  },
  {
    uid: '2',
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
    lat: -12.0464,
    lng: -77.0428,
    rating: 4.8,
    totalReviews: 62,
    services: [
      { type: 'Bar con Back line (con equipos)', price: '500 por 2 h' },
      { type: 'Bar sin Back line', price: '800 por 2 h' },
      { type: 'Eventos privados (cumpleaños, bodas, etc)', price: '900 a 1100 por 2 h' },
    ],
  },
  {
    uid: '3',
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
    lat: -12.2200,
    lng: -76.8900,
    rating: 4.9,
    totalReviews: 124,
    services: [
      { type: 'Tortas temáticas artesanales', price: 'A pedido' },
      { type: 'Maquetas', price: 'A pedido' },
      { type: 'Bocaditos', price: 'A pedido' },
    ],
  },
  {
    uid: '4',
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
    lat: -12.2150,
    lng: -76.9300,
    rating: 4.7,
    totalReviews: 56,
    services: [
      { type: 'Postres caseros', price: 'A pedido' },
    ],
  },
];

function generateMapHTML(professionals: any[]) {
  const markersJSON = JSON.stringify(professionals.map(p => ({
    uid: p.uid,
    name: p.name,
    category: p.category,
    lat: p.lat,
    lng: p.lng,
    initial: p.name.charAt(0),
  })));

  return `
    <!DOCTYPE html>
    <html>
    <head>
      <meta charset="utf-8">
      <meta name="viewport" content="width=device-width, initial-scale=1.0, maximum-scale=1.0, user-scalable=no">
      <link rel="stylesheet" href="https://unpkg.com/leaflet@1.9.4/dist/leaflet.css" />
      <script src="https://unpkg.com/leaflet@1.9.4/dist/leaflet.js"></script>
      <style>
        * { margin: 0; padding: 0; box-sizing: border-box; }
        html, body { height: 100%; width: 100%; margin: 0; padding: 0; }
        #map { width: 100%; height: 100%; background: #E8E0D5; }
        .marker {
          background: #C15938;
          color: white;
          border-radius: 50%;
          width: 36px;
          height: 36px;
          display: flex;
          align-items: center;
          justify-content: center;
          font-weight: bold;
          font-size: 14px;
          border: 3px solid white;
          box-shadow: 0 2px 6px rgba(0,0,0,0.3);
        }
        .leaflet-popup-content-wrapper {
          border-radius: 12px;
          box-shadow: 0 2px 10px rgba(0,0,0,0.2);
        }
        .leaflet-popup-content {
          margin: 12px 16px;
          font-family: -apple-system, sans-serif;
        }
        .popup-name {
          font-size: 14px;
          font-weight: bold;
          color: #333;
          margin-bottom: 4px;
        }
        .popup-category {
          font-size: 12px;
          color: #666;
        }
        .popup-rating {
          font-size: 12px;
          color: #F4A460;
          margin-top: 4px;
        }
      </style>
    </head>
    <body>
      <div id="map"></div>
      <script>
        var professionals = ${markersJSON};
        
        var map = L.map('map', { 
          zoomControl: false,
          attributionControl: false
        }).setView([-12.15, -76.95], 12);

        L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png', {
          maxZoom: 19
        }).addTo(map);

        professionals.forEach(function(p) {
          var icon = L.divIcon({
            className: 'marker-container',
            html: '<div class="marker">' + p.initial + '</div>',
            iconSize: [36, 36],
            iconAnchor: [18, 18]
          });

          L.marker([p.lat, p.lng], {icon: icon}).addTo(map)
            .bindPopup(
              '<div class="popup-name">' + p.name + '</div>' +
              '<div class="popup-category">' + p.category + '</div>'
            );
        });

        function centerMap(lat, lng) {
          map.setView([lat, lng], 15);
        }
      </script>
    </body>
    </html>
  `;
}

interface MapScreenProps {
  navigation: any;
  route: any;
}

export default function MapScreen({ navigation, route }: MapScreenProps) {
  const insets = useSafeAreaInsets();
  const webViewRef = useRef<WebView>(null);
  const [filteredProfessionals] = useState(PROFESSIONALS);
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedProfessional, setSelectedProfessional] = useState<any>(null);
  const [modalVisible, setModalVisible] = useState(false);

  const handleMarkerPress = (professional: any) => {
    setSelectedProfessional(professional);
    webViewRef.current?.injectJavaScript(
      `centerMap(${professional.lat}, ${professional.lng});`
    );
  };

  const handleStartChat = () => {
    if (!selectedProfessional) return;
    
    const chatData = {
      id: selectedProfessional.uid,
      name: selectedProfessional.name,
      category: selectedProfessional.category,
      profileImage: selectedProfessional.profileImage,
      isOnline: true,
      isNew: true,
      services: selectedProfessional.services,
      complementaryImages: selectedProfessional.complementaryImages,
    };
    
    setModalVisible(false);
    navigation.navigate('ChatScreen', { chat: chatData });
  };

  const mapHTML = generateMapHTML(filteredProfessionals);

  return (
    <View style={styles.container}>
      {/* WebView Map */}
      <WebView
        ref={webViewRef}
        source={{ html: mapHTML }}
        style={styles.map}
        javaScriptEnabled={true}
        domStorageEnabled={true}
        startInLoadingState={true}
        renderLoading={() => (
          <View style={styles.loadingContainer}>
            <Text style={styles.loadingText}>Cargando mapa...</Text>
          </View>
        )}
      />

      {/* Search Bar */}
      <View style={[styles.searchContainer, { top: insets.top + 10 }]}>
        <View style={styles.searchInputContainer}>
          <Ionicons name="search" size={20} color="#999" />
          <TextInput
            style={styles.searchInput}
            placeholder="Buscar profesional..."
            placeholderTextColor="#999"
            value={searchQuery}
            onChangeText={setSearchQuery}
          />
        </View>
      </View>

      {/* Professionals List */}
      <View style={styles.listContainer}>
        <ScrollView
          horizontal
          showsHorizontalScrollIndicator={false}
          contentContainerStyle={styles.listScroll}
        >
          {filteredProfessionals.map((prof) => (
            <TouchableOpacity
              key={prof.uid}
              style={styles.professionalCard}
              onPress={() => handleMarkerPress(prof)}
            >
              <Image source={prof.profileImage} style={styles.professionalAvatar} />
              <View style={styles.professionalInfo}>
                <Text style={styles.professionalName} numberOfLines={1}>{prof.name}</Text>
                <Text style={styles.professionalCategory}>{prof.category}</Text>
              </View>
              <TouchableOpacity
                style={styles.detailsButton}
                onPress={() => {
                  setSelectedProfessional(prof);
                  setModalVisible(true);
                }}
              >
                <Text style={styles.detailsButtonText}>Ver más</Text>
              </TouchableOpacity>
            </TouchableOpacity>
          ))}
        </ScrollView>
      </View>

      {/* Modal de detalles */}
      <Modal
        visible={modalVisible}
        animationType="slide"
        transparent={true}
        onRequestClose={() => setModalVisible(false)}
      >
        <View style={styles.modalOverlay}>
          <View style={styles.modalContent}>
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
              <View style={styles.modalProfileSection}>
                <Image
                  source={selectedProfessional?.profileImage}
                  style={styles.modalProfileImage}
                />
                <Text style={styles.modalBusiness}>{selectedProfessional?.business}</Text>
                <Text style={styles.modalCategory}>{selectedProfessional?.category}</Text>
              </View>

              {selectedProfessional?.address ? (
                <View style={styles.modalInfoRow}>
                  <Ionicons name="location-outline" size={18} color="#C15938" />
                  <Text style={styles.modalInfoText}>{selectedProfessional.address}</Text>
                </View>
              ) : null}

              <View style={styles.modalDescription}>
                <Text style={styles.modalDescriptionText}>{selectedProfessional?.description}</Text>
              </View>

              <View style={styles.modalServicesSection}>
                <Text style={styles.modalSectionTitle}>Servicios y Precios</Text>
                {selectedProfessional?.services.map((service: any, index: number) => (
                  <View key={index} style={styles.modalServiceItem}>
                    <Ionicons name="checkmark-circle" size={16} color="#4CAF50" />
                    <View style={styles.modalServiceInfo}>
                      <Text style={styles.modalServiceType}>{service.type}</Text>
                      <Text style={styles.modalServicePrice}>{service.price}</Text>
                    </View>
                  </View>
                ))}
              </View>

              <View style={styles.modalGallerySection}>
                <Text style={styles.modalSectionTitle}>Galería</Text>
                <FlatList
                  data={selectedProfessional?.complementaryImages}
                  horizontal
                  showsHorizontalScrollIndicator={false}
                  keyExtractor={(_: any, index: number) => index.toString()}
                  renderItem={({ item }: { item: any }) => (
                    <Image source={item} style={styles.modalGalleryImage} />
                  )}
                />
              </View>

              <TouchableOpacity style={styles.modalChatButton} onPress={handleStartChat}>
                <Ionicons name="chatbubble-ellipses" size={20} color="#fff" />
                <Text style={styles.modalChatButtonText}>Iniciar chat</Text>
              </TouchableOpacity>

              <View style={{ height: 20 }} />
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
  },
  map: {
    width: width,
    height: '100%',
  },
  loadingContainer: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: '#E8E0D5',
  },
  loadingText: {
    fontSize: 14,
    color: '#666',
  },
  searchContainer: {
    position: 'absolute',
    left: 16,
    right: 16,
  },
  searchInputContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#fff',
    borderRadius: 12,
    paddingHorizontal: 14,
    paddingVertical: 10,
    gap: 8,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 3,
  },
  searchInput: {
    flex: 1,
    fontSize: 14,
    color: '#333',
    padding: 0,
  },
  listContainer: {
    position: 'absolute',
    left: 0,
    right: 0,
    bottom: 105,
  },
  listScroll: {
    paddingHorizontal: 16,
    gap: 10,
  },
  professionalCard: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#fff',
    borderRadius: 12,
    padding: 10,
    width: 280,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 3,
  },
  professionalAvatar: {
    width: 40,
    height: 40,
    borderRadius: 20,
    marginRight: 10,
  },
  professionalInfo: {
    flex: 1,
  },
  professionalName: {
    fontSize: 13,
    fontWeight: 'bold',
    color: '#333',
  },
  professionalCategory: {
    fontSize: 11,
    color: '#666',
    marginTop: 2,
  },
  detailsButton: {
    backgroundColor: '#C15938',
    paddingHorizontal: 10,
    paddingVertical: 6,
    borderRadius: 12,
  },
  detailsButtonText: {
    fontSize: 11,
    color: '#fff',
    fontWeight: '600',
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
    maxHeight: '85%',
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
  modalProfileSection: {
    alignItems: 'center',
    paddingVertical: 20,
  },
  modalProfileImage: {
    width: 90,
    height: 90,
    borderRadius: 45,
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
    fontSize: 15,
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
    width: 110,
    height: 110,
    borderRadius: 10,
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
    fontSize: 15,
    fontWeight: 'bold',
    color: '#fff',
  },
});