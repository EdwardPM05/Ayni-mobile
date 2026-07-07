import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  Image,
  TouchableOpacity,
  ActivityIndicator,
  Dimensions,
} from 'react-native';
import { doc, getDoc } from 'firebase/firestore';
import { db } from '../../config/firebase';
import { ProfessionalProfile as ProfileType } from '../../types';

const { width } = Dimensions.get('window');

interface ProfessionalProfileScreenProps {
  route: any;
  navigation: any;
}

export default function ProfessionalProfileScreen({ route, navigation }: ProfessionalProfileScreenProps) {
  const { uid } = route.params;
  const [profile, setProfile] = useState<ProfileType | null>(null);
  const [loading, setLoading] = useState(true);
  const [currentImageIndex, setCurrentImageIndex] = useState(0);

  useEffect(() => {
    loadProfile();
  }, [uid]);

  const loadProfile = async () => {
    try {
      const docRef = doc(db, 'professionalProfiles', uid);
      const docSnap = await getDoc(docRef);
      
      if (docSnap.exists()) {
        setProfile(docSnap.data() as ProfileType);
      }
    } catch (error) {
      console.error('Error loading profile:', error);
    } finally {
      setLoading(false);
    }
  };

  if (loading) {
    return (
      <View style={styles.loadingContainer}>
        <ActivityIndicator size="large" color="#C15938" />
      </View>
    );
  }

  if (!profile) {
    return (
      <View style={styles.loadingContainer}>
        <Text>Perfil no encontrado</Text>
      </View>
    );
  }

  return (
    <ScrollView style={styles.container}>
      {/* Portada */}
      {profile.coverURL ? (
        <Image source={{ uri: profile.coverURL }} style={styles.coverImage} />
      ) : (
        <View style={styles.coverPlaceholder}>
          <Text style={styles.coverPlaceholderText}>
            {profile.category}
          </Text>
        </View>
      )}

      {/* Avatar */}
      <View style={styles.avatarContainer}>
        {profile.avatarURL ? (
          <Image source={{ uri: profile.avatarURL }} style={styles.avatar} />
        ) : (
          <View style={styles.avatarPlaceholder}>
            <Text style={styles.avatarPlaceholderText}>
              {profile.category.charAt(0)}
            </Text>
          </View>
        )}
      </View>

      {/* Info principal */}
      <View style={styles.infoContainer}>
        <Text style={styles.name}>{profile.category}</Text>
        <View style={styles.ratingContainer}>
          <Text style={styles.rating}>⭐ {profile.rating.toFixed(1)}</Text>
          <Text style={styles.reviews}>({profile.totalReviews} reseñas)</Text>
          <Text style={styles.jobs}> • {profile.totalJobs} trabajos</Text>
        </View>
        <Text style={styles.recommendPct}>
          {profile.recommendPct}% de clientes recomiendan
        </Text>
      </View>

      {/* Descripción */}
      <View style={styles.section}>
        <Text style={styles.sectionTitle}>Sobre mí</Text>
        <Text style={styles.sectionContent}>{profile.description}</Text>
      </View>

      {/* Especialidades */}
      <View style={styles.section}>
        <Text style={styles.sectionTitle}>Especialidades</Text>
        <View style={styles.specialtiesContainer}>
          {profile.specialties.map((specialty, index) => (
            <View key={index} style={styles.specialtyChip}>
              <Text style={styles.specialtyText}>{specialty}</Text>
            </View>
          ))}
        </View>
      </View>

      {/* Servicios */}
      <View style={styles.section}>
        <Text style={styles.sectionTitle}>Servicios y tarifas</Text>
        {profile.services.map((service, index) => (
          <View key={index} style={styles.serviceCard}>
            <Text style={styles.serviceName}>{service.name}</Text>
            <Text style={styles.servicePrice}>
              S/ {service.priceMin} - S/ {service.priceMax}
            </Text>
            {service.note && (
              <Text style={styles.serviceNote}>{service.note}</Text>
            )}
          </View>
        ))}
      </View>

      {/* Galería */}
      {profile.gallery.length > 0 && (
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Galería de trabajos</Text>
          <ScrollView
            horizontal
            showsHorizontalScrollIndicator={false}
            pagingEnabled
            onScroll={(e) => {
              const index = Math.round(e.nativeEvent.contentOffset.x / width);
              setCurrentImageIndex(index);
            }}
          >
            {profile.gallery.map((url, index) => (
              <Image
                key={index}
                source={{ uri: url }}
                style={styles.galleryImage}
              />
            ))}
          </ScrollView>
          <View style={styles.dotsContainer}>
            {profile.gallery.map((_, index) => (
              <View
                key={index}
                style={[
                  styles.dot,
                  index === currentImageIndex && styles.dotActive,
                ]}
              />
            ))}
          </View>
        </View>
      )}

      {/* Zonas de cobertura */}
      <View style={styles.section}>
        <Text style={styles.sectionTitle}>Zonas de cobertura</Text>
        <View style={styles.areasContainer}>
          {profile.coverageAreas.map((area, index) => (
            <Text key={index} style={styles.areaText}>📍 {area}</Text>
          ))}
        </View>
      </View>

      {/* Botones de acción */}
      <View style={styles.actionsContainer}>
        <TouchableOpacity
          style={styles.chatButton}
          onPress={() => navigation.navigate('Chat', { professionalId: uid })}
        >
          <Text style={styles.chatButtonText}>💬 Chatear</Text>
        </TouchableOpacity>
        <TouchableOpacity
          style={styles.bookButton}
          onPress={() => navigation.navigate('Booking', { professionalId: uid })}
        >
          <Text style={styles.bookButtonText}>📅 Solicitar servicio</Text>
        </TouchableOpacity>
      </View>

      <View style={{ height: 40 }} />
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#f5f5f5',
  },
  loadingContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
  },
  coverImage: {
    width: '100%',
    height: 200,
  },
  coverPlaceholder: {
    width: '100%',
    height: 200,
    backgroundColor: '#C15938',
    justifyContent: 'center',
    alignItems: 'center',
  },
  coverPlaceholderText: {
    fontSize: 24,
    color: '#fff',
    fontWeight: 'bold',
  },
  avatarContainer: {
    marginTop: -50,
    alignItems: 'center',
  },
  avatar: {
    width: 100,
    height: 100,
    borderRadius: 50,
    borderWidth: 4,
    borderColor: '#fff',
    backgroundColor: '#fff',
  },
  avatarPlaceholder: {
    width: 100,
    height: 100,
    borderRadius: 50,
    borderWidth: 4,
    borderColor: '#fff',
    backgroundColor: '#C15938',
    justifyContent: 'center',
    alignItems: 'center',
  },
  avatarPlaceholderText: {
    fontSize: 40,
    color: '#fff',
    fontWeight: 'bold',
  },
  infoContainer: {
    backgroundColor: '#fff',
    padding: 20,
    alignItems: 'center',
    borderBottomWidth: 1,
    borderBottomColor: '#eee',
  },
  name: {
    fontSize: 24,
    fontWeight: 'bold',
    color: '#333',
    marginBottom: 8,
  },
  ratingContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 4,
  },
  rating: {
    fontSize: 16,
    fontWeight: '600',
    color: '#F4A460',
  },
  reviews: {
    fontSize: 14,
    color: '#666',
  },
  jobs: {
    fontSize: 14,
    color: '#666',
  },
  recommendPct: {
    fontSize: 14,
    color: '#4CAF50',
    fontWeight: '600',
  },
  section: {
    backgroundColor: '#fff',
    padding: 20,
    marginTop: 12,
  },
  sectionTitle: {
    fontSize: 18,
    fontWeight: 'bold',
    color: '#333',
    marginBottom: 12,
  },
  sectionContent: {
    fontSize: 15,
    color: '#666',
    lineHeight: 22,
  },
  specialtiesContainer: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 8,
  },
  specialtyChip: {
    backgroundColor: '#FFF8E7',
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 16,
    borderWidth: 1,
    borderColor: '#D4AF37',
  },
  specialtyText: {
    fontSize: 13,
    color: '#6B4423',
  },
  serviceCard: {
    backgroundColor: '#f9f9f9',
    padding: 16,
    borderRadius: 8,
    marginBottom: 8,
  },
  serviceName: {
    fontSize: 16,
    fontWeight: '600',
    color: '#333',
    marginBottom: 4,
  },
  servicePrice: {
    fontSize: 18,
    fontWeight: 'bold',
    color: '#C15938',
  },
  serviceNote: {
    fontSize: 13,
    color: '#999',
    marginTop: 4,
    fontStyle: 'italic',
  },
  galleryImage: {
    width: width - 40,
    height: 250,
    borderRadius: 8,
    marginRight: 8,
  },
  dotsContainer: {
    flexDirection: 'row',
    justifyContent: 'center',
    marginTop: 12,
    gap: 8,
  },
  dot: {
    width: 8,
    height: 8,
    borderRadius: 4,
    backgroundColor: '#ddd',
  },
  dotActive: {
    backgroundColor: '#C15938',
    width: 20,
  },
  areasContainer: {
    gap: 8,
  },
  areaText: {
    fontSize: 14,
    color: '#666',
  },
  actionsContainer: {
    flexDirection: 'row',
    padding: 20,
    gap: 12,
    backgroundColor: '#fff',
    marginTop: 12,
  },
  chatButton: {
    flex: 1,
    height: 50,
    backgroundColor: '#fff',
    borderRadius: 8,
    borderWidth: 2,
    borderColor: '#C15938',
    justifyContent: 'center',
    alignItems: 'center',
  },
  chatButtonText: {
    fontSize: 16,
    fontWeight: '600',
    color: '#C15938',
  },
  bookButton: {
    flex: 2,
    height: 50,
    backgroundColor: '#C15938',
    borderRadius: 8,
    justifyContent: 'center',
    alignItems: 'center',
  },
  bookButtonText: {
    fontSize: 16,
    fontWeight: 'bold',
    color: '#fff',
  },
});