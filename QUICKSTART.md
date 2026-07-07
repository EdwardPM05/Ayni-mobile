# 🚀 Guía de Inicio Rápido - Ayni.pe

## Primeros pasos (5 minutos)

### 1. Instalar dependencias

```bash
npm install
```

### 2. Configurar Firebase

1. Ve a [Firebase Console](https://console.firebase.google.com/)
2. Crea un nuevo proyecto
3. Habilita **Authentication** (Email/Password)
4. Crea una base de datos **Firestore**
5. Copia las credenciales

### 3. Agrega tus credenciales

Edita `app.json` y reemplaza los valores en `"extra"`:

```json
"extra": {
  "firebaseApiKey": "AIzaSy...",
  "firebaseAuthDomain": "tu-proyecto.firebaseapp.com",
  "firebaseProjectId": "tu-proyecto",
  "firebaseStorageBucket": "tu-proyecto.appspot.com",
  "firebaseMessagingSenderId": "123456789",
  "firebaseAppId": "1:123456789:web:abcdef"
}
```

### 4. Ejecutar la app

```bash
npm start
```

Luego presiona:
- `a` para Android (requiere Expo Go instalado)
- `i` para iOS (requiere Xcode o dispositivo iOS)
- `w` para Web

## Estructura actual

✅ **Completado:**
- Autenticación (Login, Register)
- Navegación con React Navigation
- Modo Cliente (Home, Mapa, Perfil)
- Modo Profesional (Onboarding KYC)
- Contextos de Auth y Modo
- Tipos TypeScript completos
- Configuración de Firebase

⏳ **Pendiente:**
- Pantalla de Chat
- Booking Flow (solicitud → cotización → pago)
- Cloud Functions
- Notificaciones push
- Sistema de disputas

## Próximos pasos recomendados

1. **Configura Firebase** con tus credenciales
2. **Prueba la app** con `npm start`
3. **Registra un usuario** de prueba
4. **Completa el onboarding profesional** para ver el switch de modos

## Recursos

- [Documentación completa](README.md)
- [Configuración de Firebase](FIREBASE_SETUP.md)
- [Blueprint técnico](AGENTS.md)

---

**¿Dudas?** Revisa el README.md o el blueprint técnico en AGENTS.md