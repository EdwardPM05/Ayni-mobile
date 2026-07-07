# Configuración de Firebase para Ayni.pe

## 1. Crear proyecto en Firebase

1. Ve a [Firebase Console](https://console.firebase.google.com/)
2. Click en "Add project"
3. Nombre: `Ayni-pe` (o el que prefieras)
4. Habilita Google Analytics (opcional)
5. Click en "Create project"

## 2. Configurar Firebase Auth

1. En el menú lateral, ve a **Authentication**
2. Click en "Get started"
3. Habilita **Email/Password**:
   - Click en "Email/Password"
   - Toggle "Enable"
   - Click en "Save"
4. (Opcional) Habilita **Google Sign-in**

## 3. Registrar aplicación Android

1. Click en el ícono de Android en Firebase Console
2. Package name: `pe.ayni.mobile`
3. App nickname: `Ayni.pe Android`
4. Debug signing certificate SHA-1:
   ```bash
   cd android
   ./gradlew signingReport
   ```
5. Click en "Register app"
6. Descarga `google-services.json` y colócalo en la raíz del proyecto

## 4. Registrar aplicación iOS (si desarrollas para iOS)

1. Click en el ícono de iOS en Firebase Console
2. Bundle ID: `pe.ayni.mobile`
3. App nickname: `Ayni.pe iOS`
4. Descarga `GoogleService-Info.plist` y colócalo en `ios/AyniMobile/`

## 5. Configurar Firestore Database

1. En el menú lateral, ve a **Firestore Database**
2. Click en "Create database"
3. Selecciona **Start in test mode** (por ahora)
4. Elige una ubicación de Cloud Firestore (ej: `us-central`)
5. Click en "Enable"

### Copiar configuración en el código

Edita `src/config/firebase.ts`:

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

## 6. Configurar reglas de seguridad de Firestore

Ve a **Firestore Database** → **Rules** y pega:

```javascript
rules_version = '2';
service cloud.firestore {
  match /databases/{database}/documents {
    
    // Users - solo el dueño puede escribir
    match /users/{userId} {
      allow read: if request.auth != null;
      allow create: if request.auth.uid == userId;
      allow update: if request.auth.uid == userId;
      allow delete: if false;
    }
    
    // Professional Profiles - lectura pública, escritura solo del dueño
    match /professionalProfiles/{profileId} {
      allow read: if true;
      allow create: if request.auth.uid == profileId;
      allow update: if request.auth.uid == profileId;
      allow delete: if false;
    }
    
    // Service Requests - solo clientes y profesionales involucrados
    match /serviceRequests/{requestId} {
      allow read: if request.auth != null && 
                    (request.auth.uid == resource.data.clientId || 
                     request.auth.uid == resource.data.professionalId);
      allow create: if request.auth != null && 
                     request.auth.uid == request.resource.data.clientId;
      allow update: if request.auth != null && 
                     (request.auth.uid == resource.data.clientId || 
                      request.auth.uid == resource.data.professionalId);
      allow delete: if false;
    }
    
    // Chats - solo participantes
    match /chats/{chatId} {
      allow read: if request.auth != null && 
                    request.auth.uid in resource.data.participants;
      allow create: if request.auth != null;
      allow update: if request.auth != null && 
                      request.auth.uid in resource.data.participants;
    }
    
    // Messages - solo participantes del chat
    match /chats/{chatId}/messages/{messageId} {
      allow read: if request.auth != null;
      allow create: if request.auth != null;
      allow update: if false;
      allow delete: if false;
    }
    
    // Payments - solo lectura, escritura solo desde Cloud Functions
    match /payments/{paymentId} {
      allow read: if request.auth != null && 
                    (request.auth.uid == resource.data.clientId || 
                     request.auth.uid == resource.data.professionalId);
      allow create: if false; // solo Cloud Functions
      allow update: if false; // solo Cloud Functions
      allow delete: if false;
    }
    
    // Reviews - lectura pública, escritura solo del cliente
    match /reviews/{reviewId} {
      allow read: if true;
      allow create: if request.auth != null && 
                     request.auth.uid == request.resource.data.clientId;
      allow update: if false;
      allow delete: if false;
    }
    
    // Support Tickets - solo el dueño
    match /supportTickets/{ticketId} {
      allow read: if request.auth != null && 
                    request.auth.uid == resource.data.clientId;
      allow create: if request.auth != null;
      allow update: if request.auth != null && 
                      request.auth.uid == resource.data.clientId;
      allow delete: if false;
    }
  }
}
```

## 7. Configurar Firebase Storage

1. En el menú lateral, ve a **Storage**
2. Click en "Get started"
3. Selecciona **Start in test mode**
4. Click en "Done"

### Reglas de Storage

Ve a **Storage** → **Rules** y pega:

```javascript
rules_version = '2';
service firebase.storage {
  match /b/{bucket}/o {
    
    // Fotos de perfil de usuarios
    match /users/{userId}/profile/{fileName} {
      allow read: if true;
      allow write: if request.auth.uid == userId;
    }
    
    // Fotos de perfil de profesionales
    match /professionalProfiles/{userId}/avatar/{fileName} {
      allow read: if true;
      allow write: if request.auth.uid == userId;
    }
    
    // Portadas de profesionales
    match /professionalProfiles/{userId}/cover/{fileName} {
      allow read: if true;
      allow write: if request.auth.uid == userId;
    }
    
    // Galería de profesionales
    match /professionalProfiles/{userId}/gallery/{fileName} {
      allow read: if true;
      allow write: if request.auth.uid == userId;
    }
    
    // Documentos KYC (solo lectura para el dueño, escritura una sola vez)
    match /kyc/{userId}/{fileName} {
      allow read: if request.auth.uid == userId;
      allow write: if request.auth.uid == userId && 
                     resource.size < 5 * 1024 * 1024; // 5MB max
    }
    
    // Evidencias de disputas
    match /disputes/{ticketId}/{fileName} {
      allow read: if request.auth != null;
      allow write: if request.auth != null && 
                     request.resource.size < 10 * 1024 * 1024; // 10MB max
    }
  }
}
```

## 8. Configurar Cloud Functions (opcional para MVP)

### Inicializar Cloud Functions

```bash
npm install -g firebase-tools
firebase login
firebase init functions
```

Selecciona:
- TypeScript: Yes
- ESLint: Yes
- Install dependencies: Yes

### Estructura de funciones

```
functions/
├── src/
│   ├── index.ts
│   ├── quotes.ts       // Cálculo de comisiones
│   ├── payments.ts     // Escrow de pagos
│   └── tickets.ts      // Generación de tickets
```

### Ejemplo: Cloud Function para calcular cotización

```typescript
// functions/src/quotes.ts
import * as functions from 'firebase-functions';
import * as admin from 'firebase-admin';

admin.initializeApp();
const db = admin.firestore();

export const calculateQuote = functions.https.onCall(async (data, context) => {
  if (!context.auth) {
    throw new functions.https.HttpsError('unauthenticated', 'Debes estar autenticado');
  }

  const { requestId, professionalAmount } = data;
  const commission = professionalAmount * 0.15;
  const total = professionalAmount + commission;

  await db.collection('serviceRequests').doc(requestId).update({
    quote: {
      amount: total,
      includesCommission: true,
      commission: commission,
      professionalAmount: professionalAmount,
    },
    status: 'quoted',
    updatedAt: admin.firestore.FieldValue.serverTimestamp(),
  });

  return { total, commission, professionalAmount };
});
```

### Deploy de funciones

```bash
cd functions
npm run build
firebase deploy --only functions
```

## 9. Configurar Cloud Messaging (FCM)

Para notificaciones push:

1. En Firebase Console, ve a **Project Settings**
2. Cloud Messaging tab
3. Copia las credenciales

### En Expo

```bash
npx expo install expo-notifications
```

## 10. Índices de Firestore

Algunas queries necesitarán índices compuestos. Firestore te avisará cuando falte uno y te dará un link directo para crearlo.

## 11. Verificación

Para verificar que todo está configurado:

1. Ejecuta la app: `npm run android`
2. Registra un usuario nuevo
3. Verifica en Firebase Console → Authentication que aparezca el usuario
4. Verifica en Firestore que se haya creado el documento `users/{uid}`

## 12. Próximos pasos

- [ ] Configurar Cloud Functions para:
  - Cálculo automático de comisiones
  - Liberación de pagos
  - Generación de tickets de soporte
- [ ] Configurar FCM para notificaciones push
- [ ] Implementar índices compuestos de Firestore
- [ ] Configurar reglas de seguridad más estrictas
- [ ] Habilitar App Check para mayor seguridad

---

**Recursos útiles:**

- [Firebase Documentation](https://firebase.google.com/docs)
- [Expo Firebase Guide](https://docs.expo.dev/guides/using-firebase/)
- [Firestore Security Rules](https://firebase.google.com/docs/firestore/security/get-started)