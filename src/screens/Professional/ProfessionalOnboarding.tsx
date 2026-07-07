import React, { useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TextInput,
  TouchableOpacity,
  Alert,
  ActivityIndicator,
} from 'react-native';
import * as ImagePicker from 'expo-image-picker';
import { doc, setDoc, Timestamp, updateDoc } from 'firebase/firestore';
import { ref, uploadBytes, getDownloadURL } from 'firebase/storage';
import { db, storage } from '../../config/firebase';
import { useAuth } from '../../context/AuthContext';

const CATEGORIES = [
  'Electricista',
  'Gasfitero',
  'Limpieza',
  'Diseño',
  'Programación',
  'Delivery',
  'Decoración',
  'Fotografía',
  'Música',
  'Carpintería',
  'Pintura',
  'Jardinería',
  'Mecánica',
  'Costura',
  'Clases particulares',
  'Otro',
];

export default function ProfessionalOnboarding({ navigation }: any) {
  const { user, firebaseUser } = useAuth();
  const [step, setStep] = useState(1);
  const [loading, setLoading] = useState(false);
  const [formData, setFormData] = useState({
    category: '',
    specialties: '',
    description: '',
    coverageAreas: '',
    serviceName: '',
    priceMin: '',
    priceMax: '',
  });

  const pickImage = async (field: 'avatar' | 'cover') => {
    const { status } = await ImagePicker.requestMediaLibraryPermissionsAsync();
    if (status !== 'granted') {
      Alert.alert('Permiso necesario', 'Se necesita permiso para acceder a las fotos');
      return;
    }

    const result = await ImagePicker.launchImageLibraryAsync({
      mediaTypes: ImagePicker.MediaTypeOptions.Images,
      allowsEditing: true,
      aspect: field === 'avatar' ? [1, 1] : [16, 9],
      quality: 0.8,
    });

    if (!result.canceled && result.assets[0]) {
      return result.assets[0].uri;
    }
  };

  const uploadImage = async (uri: string, path: string): Promise<string> => {
    const response = await fetch(uri);
    const blob = await response.blob();
    const storageRef = ref(storage, path);
    await uploadBytes(storageRef, blob);
    return getDownloadURL(storageRef);
  };

  const handleSubmit = async () => {
    if (!firebaseUser || !user) return;

    setLoading(true);
    try {
      await setDoc(doc(db, 'professionalProfiles', firebaseUser.uid), {
        uid: firebaseUser.uid,
        category: formData.category,
        specialties: formData.specialties.split(',').map(s => s.trim()).filter(Boolean),
        description: formData.description,
        avatarURL: '',
        coverURL: '',
        gallery: [],
        rating: 0,
        totalReviews: 0,
        totalJobs: 0,
        recommendPct: 100,
        coverageAreas: formData.coverageAreas.split(',').map(s => s.trim()).filter(Boolean),
        baseLocation: {
          lat: -12.0464,
          lng: -77.0428,
        },
        services: [
          {
            name: formData.serviceName,
            priceMin: parseFloat(formData.priceMin) || 0,
            priceMax: parseFloat(formData.priceMax) || 0,
            isQuoteOnly: false,
          },
        ],
        kycStatus: 'pending',
        kycDocuments: [],
        isOnline: false,
        createdAt: Timestamp.now(),
      });

      await updateDoc(doc(db, 'users', firebaseUser.uid), {
        'roles.professional': true,
      });

      Alert.alert(
        'Perfil enviado',
        'Tu perfil está en revisión. Te notificaremos cuando sea aprobado.',
        [
          {
            text: 'OK',
            onPress: () => navigation.goBack(),
          },
        ]
      );
    } catch (error: any) {
      Alert.alert('Error', error.message);
    } finally {
      setLoading(false);
    }
  };

  const renderStep = () => {
    switch (step) {
      case 1:
        return (
          <View>
            <Text style={styles.label}>Categoría principal</Text>
            <ScrollView horizontal showsHorizontalScrollIndicator={false}>
              <View style={styles.categoriesContainer}>
                {CATEGORIES.map((cat) => (
                  <TouchableOpacity
                    key={cat}
                    style={[
                      styles.categoryChip,
                      formData.category === cat && styles.categoryChipSelected,
                    ]}
                    onPress={() => setFormData({ ...formData, category: cat })}
                  >
                    <Text
                      style={[
                        styles.categoryChipText,
                        formData.category === cat && styles.categoryChipTextSelected,
                      ]}
                    >
                      {cat}
                    </Text>
                  </TouchableOpacity>
                ))}
              </View>
            </ScrollView>

            <Text style={styles.label}>Especialidades</Text>
            <TextInput
              style={styles.input}
              placeholder="Ej: arco de globos, mesa principal, centros de mesa"
              value={formData.specialties}
              onChangeText={(text) => setFormData({ ...formData, specialties: text })}
              placeholderTextColor="#999"
            />
            <Text style={styles.hint}>Separa las especialidades con comas</Text>
          </View>
        );

      case 2:
        return (
          <View>
            <Text style={styles.label}>Descripción del perfil</Text>
            <TextInput
              style={[styles.input, styles.textArea]}
              placeholder="Cuéntale a los clientes sobre tu experiencia y servicios..."
              value={formData.description}
              onChangeText={(text) => setFormData({ ...formData, description: text })}
              multiline
              numberOfLines={4}
              placeholderTextColor="#999"
            />

            <Text style={styles.label}>Zonas de cobertura</Text>
            <TextInput
              style={styles.input}
              placeholder="Ej: Miraflores, San Isidro, Surco"
              value={formData.coverageAreas}
              onChangeText={(text) => setFormData({ ...formData, coverageAreas: text })}
              placeholderTextColor="#999"
            />
            <Text style={styles.hint}>Separa los distritos con comas</Text>
          </View>
        );

      case 3:
        return (
          <View>
            <Text style={styles.label}>Nombre del servicio</Text>
            <TextInput
              style={styles.input}
              placeholder="Ej: Servicio básico de decoración"
              value={formData.serviceName}
              onChangeText={(text) => setFormData({ ...formData, serviceName: text })}
              placeholderTextColor="#999"
            />

            <View style={styles.row}>
              <View style={styles.halfInput}>
                <Text style={styles.label}>Precio mínimo (S/)</Text>
                <TextInput
                  style={styles.input}
                  placeholder="0"
                  value={formData.priceMin}
                  onChangeText={(text) => setFormData({ ...formData, priceMin: text })}
                  keyboardType="numeric"
                  placeholderTextColor="#999"
                />
              </View>
              <View style={styles.halfInput}>
                <Text style={styles.label}>Precio máximo (S/)</Text>
                <TextInput
                  style={styles.input}
                  placeholder="0"
                  value={formData.priceMax}
                  onChangeText={(text) => setFormData({ ...formData, priceMax: text })}
                  keyboardType="numeric"
                  placeholderTextColor="#999"
                />
              </View>
            </View>

            <View style={styles.infoBox}>
              <Text style={styles.infoText}>
                💡 Ayni.pe retiene una comisión del 15% sobre cada servicio. Esta comisión ya está incluida en el precio que ve el cliente.
              </Text>
            </View>
          </View>
        );

      default:
        return null;
    }
  };

  return (
    <View style={styles.container}>
      <View style={styles.progress}>
        {[1, 2, 3].map((s) => (
          <View
            key={s}
            style={[styles.progressDot, s <= step && styles.progressDotActive]}
          />
        ))}
      </View>

      <ScrollView style={styles.content} keyboardShouldPersistTaps="handled">
        <Text style={styles.title}>
          {step === 1 && 'Configura tu perfil'}
          {step === 2 && 'Cuéntanos más'}
          {step === 3 && 'Define tu servicio'}
        </Text>
        <Text style={styles.subtitle}>
          {step === 1 && 'Selecciona tu categoría y especialidades'}
          {step === 2 && 'Descripción y zonas de trabajo'}
          {step === 3 && 'Establece tus tarifas'}
        </Text>

        {renderStep()}
      </ScrollView>

      <View style={styles.footer}>
        {step > 1 && (
          <TouchableOpacity
            style={[styles.button, styles.buttonSecondary]}
            onPress={() => setStep(step - 1)}
          >
            <Text style={styles.buttonSecondaryText}>Atrás</Text>
          </TouchableOpacity>
        )}
        <TouchableOpacity
          style={[
            styles.button,
            (!formData.category || loading) && styles.buttonDisabled,
          ]}
          onPress={() => {
            if (step < 3) {
              setStep(step + 1);
            } else {
              handleSubmit();
            }
          }}
          disabled={!formData.category || loading}
        >
          {loading ? (
            <ActivityIndicator color="#fff" />
          ) : (
            <Text style={styles.buttonText}>
              {step < 3 ? 'Continuar' : 'Enviar perfil'}
            </Text>
          )}
        </TouchableOpacity>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#fff',
  },
  progress: {
    flexDirection: 'row',
    justifyContent: 'center',
    padding: 20,
    gap: 8,
  },
  progressDot: {
    width: 8,
    height: 8,
    borderRadius: 4,
    backgroundColor: '#ddd',
  },
  progressDotActive: {
    backgroundColor: '#C15938',
    width: 24,
  },
  content: {
    flex: 1,
    padding: 20,
  },
  title: {
    fontSize: 28,
    fontWeight: 'bold',
    color: '#333',
    marginBottom: 8,
  },
  subtitle: {
    fontSize: 16,
    color: '#666',
    marginBottom: 24,
  },
  label: {
    fontSize: 16,
    fontWeight: '600',
    color: '#333',
    marginBottom: 8,
    marginTop: 16,
  },
  input: {
    borderWidth: 1,
    borderColor: '#ddd',
    borderRadius: 8,
    padding: 12,
    fontSize: 16,
    backgroundColor: '#fff',
  },
  textArea: {
    height: 100,
    textAlignVertical: 'top',
  },
  hint: {
    fontSize: 13,
    color: '#999',
    marginTop: 4,
  },
  categoriesContainer: {
    flexDirection: 'row',
    gap: 8,
    paddingVertical: 8,
  },
  categoryChip: {
    paddingHorizontal: 16,
    paddingVertical: 8,
    borderRadius: 20,
    backgroundColor: '#f5f5f5',
    marginRight: 8,
  },
  categoryChipSelected: {
    backgroundColor: '#C15938',
  },
  categoryChipText: {
    color: '#666',
    fontSize: 14,
  },
  categoryChipTextSelected: {
    color: '#fff',
    fontWeight: '600',
  },
  row: {
    flexDirection: 'row',
    gap: 12,
  },
  halfInput: {
    flex: 1,
  },
  infoBox: {
    backgroundColor: '#FFF8E7',
    borderLeftWidth: 4,
    borderLeftColor: '#D4AF37',
    padding: 12,
    borderRadius: 4,
    marginTop: 16,
  },
  infoText: {
    fontSize: 14,
    color: '#6B4423',
    lineHeight: 20,
  },
  footer: {
    flexDirection: 'row',
    padding: 20,
    gap: 12,
    borderTopWidth: 1,
    borderTopColor: '#eee',
  },
  button: {
    flex: 1,
    height: 50,
    backgroundColor: '#C15938',
    borderRadius: 8,
    justifyContent: 'center',
    alignItems: 'center',
  },
  buttonSecondary: {
    backgroundColor: '#f5f5f5',
  },
  buttonSecondaryText: {
    color: '#333',
    fontSize: 16,
    fontWeight: '600',
  },
  buttonText: {
    color: '#fff',
    fontSize: 16,
    fontWeight: 'bold',
  },
  buttonDisabled: {
    opacity: 0.5,
  },
});