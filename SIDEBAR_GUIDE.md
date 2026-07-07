# Barra de Navegación Flotante Interactiva - Guía de Implementación

## Descripción

Este documento describe la implementación de una **barra de navegación flotante** (floating tab bar) con comportamiento interactivo que se oculta/muestra según la dirección del scroll. Esta implementación se utiliza en la aplicación Ayni.pe para clientes.

## Características Principales

1. **Barra flotante con diseño pill-shaped**: Barra redondeada que flota sobre el contenido
2. **Auto-ocultado en scroll hacia abajo**: Se oculta suavemente cuando el usuario hace scroll hacia abajo
3. **Reaparición en scroll hacia arriba**: Vuelve a aparecer cuando el usuario hace scroll hacia arriba
4. **Animaciones suaves**: Usa spring animations para transiciones naturales
5. **Integración con React Navigation**: Se integra con @react-navigation/bottom-tabs

## Arquitectura

### Componentes Clave

```
src/navigation/
├── FloatingTabBar.tsx      # Componente principal de la barra flotante
├── ClientTabs.tsx          # Configuración de tabs para clientes
└── ProfessionalTabs.tsx    # Configuración de tabs para profesionales (barra estática)

src/context/
└── ScrollContext.tsx       # Contexto para compartir el valor de scrollY
```

## 1. ScrollContext (`src/context/ScrollContext.tsx`)

Proporciona un valor `scrollY` compartido que se usa para detectar el movimiento del scroll.

```typescript
import React, { createContext, useContext, useRef } from 'react';
import { Animated } from 'react-native';

interface ScrollContextType {
  scrollY: Animated.Value;
}

const ScrollContext = createContext<ScrollContextType>({
  scrollY: new Animated.Value(0),
});

export function ScrollProvider({ children }: { children: React.ReactNode }) {
  const scrollY = useRef(new Animated.Value(0)).current;

  return (
    <ScrollContext.Provider value={{ scrollY }}>
      {children}
    </ScrollContext.Provider>
  );
}

export function useScrollY() {
  return useContext(ScrollContext);
}
```

## 2. FloatingTabBar (`src/navigation/FloatingTabBar.tsx`)

Componente principal que maneja la lógica de mostrar/ocultar según el scroll.

### Lógica de Auto-ocultado

```typescript
useEffect(() => {
  if (!scrollY) return;

  const listenerId = scrollY.addListener(({ value }) => {
    const diff = value - lastScrollY.current;
    
    // Scroll hacia abajo (diff > 10) y ya scrolleado (value > 50)
    if (diff > 10 && value > 50) {
      if (isVisible) {
        setIsVisible(false);
        Animated.spring(translateY, {
          toValue: 100,  // Ocultar moviendo hacia abajo
          useNativeDriver: true,
          tension: 65,
          friction: 11,
        }).start();
      }
    } 
    // Scroll hacia arriba (diff < -10)
    else if (diff < -10) {
      if (!isVisible) {
        setIsVisible(true);
        Animated.spring(translateY, {
          toValue: 0,  // Mostrar en posición original
          useNativeDriver: true,
          tension: 65,
          friction: 11,
        }).start();
      }
    }
    
    lastScrollY.current = value;
  });

  return () => {
    scrollY.removeListener(listenerId);
  };
}, [scrollY, isVisible, translateY]);
```

### Parámetros de Animación

- **tension: 65**: Controla la rigidez del spring
- **friction: 11**: Controla la amortiguación
- **toValue: 100**: Posición final cuando se oculta
- **toValue: 0**: Posición cuando está visible

## 3. Integración con React Navigation (`src/navigation/ClientTabs.tsx`)

### Paso 1: Envolver con ScrollProvider

```typescript
// En RootNavigator.tsx
<ScrollProvider>
  <ClientTabs {...props} onSwitchToProfessional={handleSwitchToProfessional} />
</ScrollProvider>
```

### Paso 2: Crear CustomTabBar

```typescript
function CustomTabBar({ state, navigation }: any) {
  const { scrollY } = useScrollY();
  const currentRoute = state.routes[state.index].name;

  const handleTabPress = useCallback((key: string) => {
    const route = state.routes.find((r: any) => r.name === key);
    if (route) {
      navigation.navigate(key);
    }
  }, [state.routes, navigation]);

  return (
    <FloatingTabBar
      tabs={tabs}
      activeTab={currentRoute}
      onTabPress={handleTabPress}
      scrollY={scrollY}
    />
  );
}
```

### Paso 3: Configurar el Navigator

```typescript
<Tab.Navigator
  tabBar={(props) => <CustomTabBar {...props} />}
  screenOptions={{
    headerShown: false,
  }}
>
  {/* Tus screens aquí */}
</Tab.Navigator>
```

## Estilos Clave

### Contenedor Flotante

```typescript
const styles = StyleSheet.create({
  container: {
    position: 'absolute',
    alignSelf: 'center',
    backgroundColor: '#fff',
    borderRadius: 28,  // Redondeado tipo pill
    paddingHorizontal: 12,
    paddingVertical: 10,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.15,
    shadowRadius: 12,
    elevation: 8,  // Shadow para Android
  },
});
```

### Items de Tab

```typescript
tabItem: {
  alignItems: 'center',
  justifyContent: 'center',
  width: 56,
  height: 44,
  borderRadius: 20,
  gap: 2,
},
```

## Personalización

### Cambiar Colores

```typescript
// En FloatingTabBar.tsx - styles
container: {
  backgroundColor: '#TU_COLOR',  // Color de fondo
}
iconActive: {
  tintColor: '#TU_COLOR_PRIMARIO',  // Color del icono activo
}
labelActive: {
  color: '#TU_COLOR_PRIMARIO',  // Color del texto activo
}
```

### Ajustar Sensibilidad del Scroll

```typescript
// Cambiar estos valores en el useEffect
if (diff > 10 && value > 50) {  // diff: sensibilidad, value: umbral mínimo
if (diff < -10) {               // Sensibilidad para scroll hacia arriba
```

### Modificar Animación

```typescript
Animated.spring(translateY, {
  toValue: 100,      // Altura de la barra para ocultarla completamente
  tension: 65,       // Aumentar = más rápido/rígido
  friction: 11,      // Aumentar = más suave/lento
});
```

## Consideraciones Importantes

1. **ScrollProvider debe envolver todo el Navigator**: Si no, `scrollY` será undefined
2. **Cada pantalla necesita un FlatList/ScrollView con onScroll**: Para actualizar el scrollY
3. **useNativeDriver: true**: Esencial para rendimiento (animaciones en hilo nativo)
4. **Limpiar listeners**: El useEffect retorna una función para remover listeners
5. **Safe Area Insets**: Usar `useSafeAreaInsets()` para evitar notches/barra de estado

## Dependencias

```json
{
  "@react-navigation/native": "^7.3.7",
  "@react-navigation/bottom-tabs": "^7.18.7",
  "react-native-safe-area-context": "~5.7.0"
}
```

## Ejemplo de Uso en Pantalla

```typescript
import { useScrollY } from '../context/ScrollContext';

export default function HomeScreen() {
  const { scrollY } = useScrollY();

  return (
    <FlatList
      data={items}
      onScroll={Animated.event(
        [{ nativeEvent: { contentOffset: { y: scrollY } } }],
        { useNativeDriver: true }
      )}
      scrollEventThrottle={16}
      renderItem={({ item }) => <Item item={item} />}
    />
  );
}
```

## Diferencias entre Clientes y Profesionales

| Característica | Clientes | Profesionales |
|---------------|----------|---------------|
| Barra | Flotante + auto-ocultado | Estática en底部 |
| Diseño | Pill-shaped redondeado | Barra tradicional |
| Color | #C15938 (naranja) | #6B4423 (marrón) |
| Iconos | Imágenes personalizadas | Textos simples |

---

**Nota**: Esta implementación está optimizada para React Native con Expo Go y funciona tanto en iOS como en Android.