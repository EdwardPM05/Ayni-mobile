# Ayni.pe - Aplicación Móvil

> Encuentra • Conecta • Resuelve

Marketplace peruano que conecta clientes con profesionales/freelancers verificados cercanos.

## 🚀 Tecnologías

- **Expo** (SDK 57)
- **React Native**
- **TypeScript**
- **Firebase** (Auth, Firestore, Storage, Cloud Functions)
- **React Navigation**

## 📋 Requisitos previos

1. Node.js (v18 o superior)
2. Expo CLI
3. Firebase project con:
   - Authentication habilitado (Email/Password)
   - Firestore Database
   - Storage
   - Cloud Functions (opcional para producción)

## 🔧 Configuración inicial

### 1. Instalar dependencias

```bash
npm install
```

### 2. Configurar Firebase

Edita `src/config/firebase.ts` con tus credenciales de Firebase:

```typescript
const firebaseConfig = {
  apiKey: "TU_API_KEY",
  authDomain: "TU_PROYECTO.firebaseapp.com",
  projectId: "TU_PROJECT_ID",
  storageBucket: "TU_BUCKET.appspot.com",
  messagingSenderId: "TU_MESSAGING_SENDER_ID",
  appId: "TU_APP_ID",
};
```

### 3. Copiar google-services.json

Coloca tu archivo `google-services.json` en la raíz del proyecto (para Android).

### 4. Ejecutar en desarrollo

```bash
# Expo Go (recomendado para desarrollo)
npm run android

# O
npm run ios

# O
npm run web
```

## 📱 Estructura del proyecto

```
src/
├── config/          # Configuración de Firebase
├── context/         # Contextos de React (Auth, Mode)
├── navigation/      # Navegación (Root, Client, Professional)
├── screens/
│   ├── Auth/       # Login, Register
│   ├── Client/     # Pantallas modo cliente
│   ├── Professional/ # Pantallas modo profesional
│   └── Shared/     # Pantallas compartidas
├── components/      # Componentes reutilizables
├── hooks/           # Custom hooks
├── types/           # Tipos TypeScript
└── utils/           # Funciones utilitarias
```

## 🎨 Colores de marca

- **Terracota:** `#C15938` (primario)
- **Dorado:** `#D4AF37` (secundario)
- **Marrón oscuro:** `#6B4423` (acentos)
- **Blanco:** `#FFFFFF` (fondos)

## 👥 Roles y navegación

La app sigue el patrón **Uber Rider/Driver**:

- **Un solo login** → mismo `uid` de Firebase
- **Campo `roles`** en Firestore: `{ client: true, professional: false }`
- **Switch de modo** que cambia toda la navegación:
  - **Modo Cliente:** Home, Mapa, Mis Solicitudes, Chats, Perfil
  - **Modo Profesional:** Solicitudes Entrantes, Mi Perfil, Ingresos, Chats, Perfil

### Flujo de activación de rol profesional

1. Usuario se registra → `roles.client = true`
2. Completa onboarding profesional → sube documentos KYC
3. Estado `kycStatus: 'pending'` hasta aprobación
4. Cuando `kycStatus === 'verified'` → puede cambiar a modo profesional

## 💰 Comisión

- **Comisión de plataforma:** 15% (oculta al usuario)
- Se muestra: `"Total: S/ X (incluye comisión)"`
- **Nunca** se muestra el % ni el monto de la comisión en la UI

## 🔐 Reglas de seguridad (Firestore)

Configura en Firebase Console:

```javascript
rules_version = '2';
service cloud.firestore {
  match /databases/{database}/documents {
    match /users/{userId} {
      allow read: if request.auth != null;
      allow write: if request.auth.uid == userId;
    }
    
    match /professionalProfiles/{profileId} {
      allow read: if true; // público
      allow write: if request.auth.uid == profileId;
    }
    
    match /serviceRequests/{requestId} {
      allow read: if request.auth.uid == resource.data.clientId 
                    || request.auth.uid == resource.data.professionalId;
      allow write: if request.auth.uid == resource.data.clientId 
                    || request.auth.uid == resource.data.professionalId;
    }
    
    match /payments/{paymentId} {
      allow read: if request.auth.uid == resource.data.clientId 
                    || request.auth.uid == resource.data.professionalId;
      allow write: if false; // solo Cloud Functions
    }
  }
}
```

## ☁️ Cloud Functions (pendiente)

Las siguientes funciones deben implementarse:

1. **calculateQuoteTotal** - Calcula total con comisión oculta
2. **onRequestAccepted** - Crea documento de pago en estado `held`
3. **onJobCompleted** - Libera el pago (`released`)
4. **generateSupportTicket** - Crea ticket de soporte con código

## 📍 Geolocalización

La app usa `expo-location` para:

- Mostrar profesionales en el mapa
- Calcular distancias (fórmula Haversine)
- Ordenar por cercanía

### Fórmula Haversine

```typescript
function haversineDistanceKm(lat1, lon1, lat2, lon2): number {
  const R = 6371;
  const dLat = (lat2 - lat1) * Math.PI / 180;
  const dLon = (lon2 - lon1) * Math.PI / 180;
  const a = Math.sin(dLat/2) ** 2 +
    Math.cos(lat1 * Math.PI/180) * Math.cos(lat2 * Math.PI/180) *
    Math.sin(dLon/2) ** 2;
  return R * 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
}
```

## 🔮 Próximos pasos

- [ ] Implementar ProfessionalProfileScreen con galería de fotos
- [ ] Implementar BookingFlow (solicitud → cotización → pago)
- [ ] Implementar ChatScreen (mensajes en tiempo real)
- [ ] Implementar sistema de disputas/soporte
- [ ] Configurar Cloud Functions
- [ ] Agregar notificaciones push con expo-notifications
- [ ] Implementar lightbox para galería de imágenes

## 📄 Modelo de datos

Ver `src/types/index.ts` para el esquema completo de Firestore.

## 🤝 Contribuir

Este es un proyecto MVP. Sigue el blueprint técnico para mantener consistencia.

---

**Ayni.pe** © 2026 - Hecho con ❤️ en Perú