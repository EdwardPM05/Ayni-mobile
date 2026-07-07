# Persistencia de Sesión en Ayni.pe

## Resumen

Ayni.pe utiliza **Firebase Authentication** para manejar la autenticación de usuarios, combinado con **AsyncStorage** para persistir el modo activo (cliente/professional). La sesión se mantiene automáticamente al cerrar y abrir la app.

---

## Arquitectura de Autenticación

```
┌─────────────────────────────────────────────────────────┐
│                    App Principal                         │
├─────────────────────────────────────────────────────────┤
│  AuthProvider (Context)                                  │
│  ├── Estado: user, firebaseUser, loading                 │
│  ├── onAuthStateChanged listener                         │
│  └── Persistencia automática via Firebase                │
├─────────────────────────────────────────────────────────┤
│  ModeProvider (Context)                                  │
│  ├── Estado: activeMode (client/professional)            │
│  ├── Persistencia via AsyncStorage                       │
│  └── Validación de KYC para modo profesional             │
└─────────────────────────────────────────────────────────┘
```

---

## Flujo de Persistencia

### 1. Al Iniciar la App

```
App.tsx
  └── AuthProvider
        └── onAuthStateChanged() se ejecuta automáticamente
              │
              ├── Si hay usuario logueado:
              │     ├── Carga datos desde Firestore
              │     ├── Verifica si es profesional
              │     └── Verifica estado KYC
              │
              └── Si no hay usuario:
                    └── Muestra pantalla de Login
```

### 2. onAuthStateChanged (Firebase)

```typescript
// AuthContext.tsx
useEffect(() => {
  const unsubscribe = onAuthStateChanged(auth, async (firebaseUser) => {
    if (firebaseUser) {
      // Usuario está logueado
      // Firebase mantiene la sesión automáticamente
      const userDoc = await getDoc(doc(db, 'users', firebaseUser.uid));
      setUser(userData);
    } else {
      // No hay usuario
      setUser(null);
    }
    setLoading(false);
  });

  return unsubscribe; // Cleanup al desmontar
}, []);
```

**Firebase guarda internamente:**
- Token de autenticación
- Refresh token
- UID del usuario
- Datos de sesión en AsyncStorage (Android/iOS)

### 3. Persistencia del Modo (AsyncStorage)

```typescript
// ModeContext.tsx
useEffect(() => {
  const loadMode = async () => {
    if (user) {
      // Primero intenta cargar desde AsyncStorage
      const savedMode = await AsyncStorage.getItem('activeMode');
      
      if (savedMode) {
        // Verifica que sea válido
        if (savedMode === 'professional' && isProfessional && kycStatus === 'verified') {
          setActiveModeState('professional');
        } else {
          setActiveModeState('client');
        }
      } else {
        // Usa el modo del usuario desde Firestore
        setActiveModeState(user.activeMode);
      }
    }
  };
  loadMode();
}, [user, isProfessional, kycStatus]);
```

---

## Dónde se Guarda la Sesión

| Dato | Ubicación | Duración |
|------|-----------|----------|
| Token Firebase | AsyncStorage (interno) | Hasta que expire o se cierre sesión |
| Refresh Token | AsyncStorage (interno) | 30 días |
| Modo activo | AsyncStorage ('activeMode') | Persiste hasta cambiar |
| Datos usuario | Firestore (nube) | Permanente |
| Estado KYC | Firestore (professionalProfiles) | Permanente |

---

## Funciones de Autenticación

### Login (signIn)

```typescript
const signIn = async (email: string, password: string) => {
  await signInWithEmailAndPassword(auth, email, password);
  // Firebase guarda el token automáticamente
  // onAuthStateChanged se dispara
  // La app carga los datos del usuario
};
```

### Registro (signUp)

```typescript
const signUp = async (email: string, password: string, name: string) => {
  // 1. Crea usuario en Firebase Auth
  const credential = await createUserWithEmailAndPassword(auth, email, password);
  
  // 2. Actualiza el perfil con el nombre
  await updateProfile(credential.user, { displayName: name });
  
  // 3. Crea documento en Firestore
  const newUser: User = {
    uid: credential.user.uid,
    name,
    email,
    roles: { client: true, professional: false },
    activeMode: 'client',
    // ...
  };
  await setDoc(doc(db, 'users', credential.user.uid), newUser);
};
```

### Cerrar Sesión (signOutUser)

```typescript
const signOutUser = async () => {
  await signOut(auth);
  // Firebase limpia los tokens
  // onAuthStateChanged se dispara con null
  // La app muestra Login
};
```

---

## Cambio de Modo (Cliente ↔ Profesional)

```typescript
const setActiveMode = async (mode: 'client' | 'professional') => {
  // 1. Valida que pueda cambiar
  if (mode === 'professional' && (!isProfessional || kycStatus !== 'verified')) {
    return; // No puede cambiar si no está verificado
  }
  
  // 2. Actualiza el estado local
  setActiveModeState(mode);
  
  // 3. Guarda en AsyncStorage para persistir
  await AsyncStorage.setItem('activeMode', mode);
  
  // 4. Actualiza en Firestore (opcional, para sincronización)
  await updateDoc(doc(db, 'users', firebaseUser.uid), {
    activeMode: mode,
  });
};
```

---

## Validaciones de Seguridad

### Para ser Profesional:
1. ✅ `isProfessional === true` (tiene el rol)
2. ✅ `kycStatus === 'verified'` (KYC aprobado)
3. ✅ Ambos deben cumplirse para cambiar a modo profesional

### Protección de Rutas:
```typescript
// RootNavigator.tsx
if (!user) {
  // Muestra Login/Register
  return <AuthStack />;
}

// Muestra el Navigator según el modo
return activeMode === 'client' ? <ClientTabs /> : <ProfessionalTabs />;
```

---

## Problemas Comunes y Soluciones

### 1. Se cierra sesión al abrir la app
**Causa**: Firebase no pudo restaurar el token
**Solución**: Verificar conexión a internet, re-login automático

### 2. El modo no se mantiene
**Causa**: AsyncStorage se limpió
**Solución**: Verificar que el usuario tenga KYC verificado

### 3. Lento al cargar
**Causa**: Muchas consultas a Firestore
**Solución**: Usar caché o reducir consultas

---

## Diagrama de Flujo Completo

```
┌──────────────┐
│  Abrir App   │
└──────┬───────┘
       │
       ▼
┌──────────────────────────┐
│ Firebase Auth            │
│ onAuthStateChanged()     │
└──────┬───────────────────┘
       │
       ├── Usuario existe ──► Cargar datos Firestore
       │                            │
       │                            ▼
       │                     ┌──────────────┐
       │                     │ Modo activo  │
       │                     │ AsyncStorage │
       │                     └──────┬───────┘
       │                            │
       │                            ▼
       │                     ┌──────────────┐
       │                     │ Navegación   │
       │                     │ Client/Prof  │
       │                     └──────────────┘
       │
       └── Sin usuario ───► Pantalla Login
```

---

## Configuración de Firebase

```typescript
// src/config/firebase.ts
import { initializeApp } from 'firebase/app';
import { getAuth } from 'firebase/auth';
import { getFirestore } from 'firebase/firestore';

const firebaseConfig = {
  // Tu configuración aquí
};

const app = initializeApp(firebaseConfig);
export const auth = getAuth(app);
export const db = getFirestore(app);
```

---

## Dependencias Relacionadas

```json
{
  "firebase": "^12.15.0",
  "@react-native-async-storage/async-storage": "^2.2.0"
}
```

---

## Resumen Técnico

1. **Firebase Auth** maneja la sesión automáticamente via tokens
2. **onAuthStateChanged** detecta cambios de sesión en tiempo real
3. **AsyncStorage** guarda el modo activo (cliente/profesional)
4. **Firestore** almacena datos permanentes del usuario
5. **Context API** distribuye el estado a toda la app
6. **Validación KYC** protege el acceso a modo profesional

La sesión persiste porque Firebase guarda tokens en el almacenamiento interno del dispositivo, y AsyncStorage guarda preferencias del usuario.