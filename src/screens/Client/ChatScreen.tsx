import React, { useState, useRef, useEffect } from 'react';
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  Image,
  TextInput,
  FlatList,
  KeyboardAvoidingView,
  Platform,
  Dimensions,
  ScrollView,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useAuth } from '../../context/AuthContext';

const { width: SCREEN_WIDTH } = Dimensions.get('window');
const WEEK_DAYS = ['Lun', 'Mar', 'Mié', 'Jue', 'Vie', 'Sáb', 'Dom'];

type FlowStep = 'greeting' | 'service' | 'gallery' | 'date' | 'confirmed' | 'support' | 'support-sub';

interface Message {
  id: string;
  sender: 'user' | 'professional' | 'support';
  text?: string;
  images?: any[];
  type?: 'service-buttons' | 'gallery' | 'calendar' | 'confirmation' | 'support-options' | 'support-sub-options' | 'support-resolved';
  services?: { type: string; price: string }[];
  options?: { label: string; value: string }[];
}

const SUPPORT_TOPICS = [
  { label: '🔒 Problema con un servicio', value: 'problema-servicio' },
  { label: '💰 Cobro incorrecto', value: 'cobro-incorrecto' },
  { label: '👎 No me gustó el servicio', value: 'no-gusto' },
  { label: '❌ Quiero cancelar', value: 'cancelar' },
  { label: '💬 Otra consulta', value: 'otra-consulta' },
];

const SUPPORT_SUB_OPTIONS: Record<string, { label: string; value: string }[]> = {
  'problema-servicio': [
    { label: 'El profesional no llegó', value: 'no-llego' },
    { label: 'Hizo un trabajo deficiente', value: 'trabajo-deficiente' },
    { label: 'Llegó tarde', value: 'llego-tarde' },
    { label: 'No terminó el trabajo', value: 'no-termino' },
  ],
  'cobro-incorrecto': [
    { label: 'Cobró más de lo acordado', value: 'cobro-mas' },
    { label: 'Me cobró sin realizar el servicio', value: 'cobro-sin-servicio' },
    { label: 'No me devolvió el cambio', value: 'sin-cambio' },
  ],
  'no-gusto': [
    { label: 'No hizo lo que pedí', value: 'no-hizo' },
    { label: 'La calidad fue mala', value: 'calidad-mala' },
    { label: 'Fue descortés', value: 'descortes' },
  ],
  'cancelar': [
    { label: 'Necesito reagendar', value: 'reagendar' },
    { label: 'Ya no necesito el servicio', value: 'ya-no' },
    { label: 'Encontré otra opción', value: 'otra-opcion' },
  ],
  'otra-consulta': [
    { label: '¿Cómo funciona Ayni?', value: 'como-funciona' },
    { label: '¿Cómo me registro como profesional?', value: 'registro-profesional' },
    { label: '¿Cuáles son las comisiones?', value: 'comisiones' },
  ],
};

const SUPPORT_RESPONSES: Record<string, string> = {
  'no-llego': 'Lamentamos mucho que el profesional no se haya presentado. Vamos a revisar tu caso y tomar las medidas correspondientes. ¿Podrías indicarnos la fecha y hora acordada?',
  'trabajo-deficiente': 'Entendemos tu molestia. Vamos a evaluar la situación con el profesional y buscar una solución para ti. ¿Qué servicio fue y en qué fecha?',
  'llego-tarde': 'Lo sentimos por los inconvenientes. Tu tiempo es valioso y tomaremos acción al respecto. ¿Cuánto tiempo de espera tuviste?',
  'no-termino': 'Vamos a contactar al profesional para que termine el trabajo pendiente. Si no es posible, te ayudaremos con una reembolso parcial. ¿Qué faltó por hacer?',
  'cobro-mas': 'Revisaremos el monto acordado vs el cobrado. Si hay diferencia, te devolveremos el excedente. ¿Cuánto te cobró y cuánto era lo acordado?',
  'cobro-sin-servicio': 'Esto es muy grave. Vamos a investigar de inmediato y tomaremos las acciones necesarias. ¿Tienes algún comprobante del pago?',
  'sin-cambio': 'Vamos a reclamar al profesional para que te devuelva tu cambio. ¿Cuánto era el cambio que te deben?',
  'no-hizo': 'Lamentamos que no se respetara tu solicitud. Vamos a hablar con el profesional para solucionarlo. ¿Qué era lo que habías pedido?',
  'calidad-mala': 'Tu satisfacción es nuestra prioridad. Vamos a evaluar el trabajo y buscar una solución. ¿Puedes describir qué estuvo mal?',
  'descortes': 'No toleramos falta de respeto. Vamos a tomar medidas con el profesional. ¿Qué sucedió exactamente?',
  'reagendar': '¡Por supuesto! Puedes reagendar directamente desde la pestaña de "Mis Solicitudes". ¿Necesitas ayuda con algo más?',
  'ya-no': 'Entendido. Si ya pagaste por adelantado, podemos gestionar un reembolso. ¿Deseas que lo hagamos?',
  'otra-opcion': 'Gracias por la retroalimentación. Si decides volver, estaremos aquí para ayudarte. ¿Hay algo más en lo que podamos apoyarte?',
  'como-funciona': 'Ayni conecta clientes con profesionales verificados. Publicas tu solicitud, recibes presupuestos, eliges al profesional y pagas solo cuando estés satisfecho. ¿Tienes alguna otra duda?',
  'registro-profesional': 'Para registrarte como profesional, ve a tu perfil y activa el modo "Profesional". Luego completa el formulario de verificación (KYC). ¿Necesitas ayuda con algún paso?',
  'comisiones': 'Ayni cobra una comisión del 15% sobre cada servicio completado. No hay costos por registrarse ni por buscar clientes. ¿Te gustaría saber algo más?',
};

interface ChatScreenProps {
  navigation: any;
  route: any;
}

export default function ChatScreen({ navigation, route }: ChatScreenProps) {
  const insets = useSafeAreaInsets();
  const { user } = useAuth();
  const { chat } = route.params || {};
  const isSupport = chat?.id === 'support';
  const isNewChat = chat?.isNew && !isSupport;
  const chatServices = useRef(chat?.services || []).current;
  const chatImages = useRef(chat?.complementaryImages || []).current;

  const [messages, setMessages] = useState<Message[]>([]);
  const [newMessage, setNewMessage] = useState('');
  const flatListRef = useRef<FlatList>(null);
  const [flowStep, setFlowStep] = useState<FlowStep>(isNewChat ? 'greeting' : isSupport ? 'support' : 'confirmed');
  const [selectedService, setSelectedService] = useState<string | null>(null);
  const [selectedDate, setSelectedDate] = useState<string | null>(null);
  const [currentMonth, setCurrentMonth] = useState(new Date());
  const [isTyping, setIsTyping] = useState(false);
  const [supportTopic, setSupportTopic] = useState<string | null>(null);

  useEffect(() => {
    if (isNewChat) {
      setTimeout(() => sendUserGreeting(), 600);
    } else if (isSupport) {
      setTimeout(() => startSupportConversation(), 600);
    }
  }, []);

  useEffect(() => {
    setTimeout(() => flatListRef.current?.scrollToEnd(), 100);
  }, [messages, isTyping]);

  const sendUserGreeting = () => {
    const userMsg: Message = {
      id: Date.now().toString(),
      sender: 'user',
      text: 'Hola, vi tus servicios y me interesa',
    };
    setMessages([userMsg]);

    setIsTyping(true);
    setTimeout(() => {
      setIsTyping(false);
      const greeting: Message = {
        id: (Date.now() + 1).toString(),
        sender: 'professional',
        text: `¡Hola ${user?.name || ''}! Soy ${chat.name}. Me alegra que te interese mi servicio de ${chat.category}. 😊\n\n¿Qué servicio te gustaría agendar?`,
        type: 'service-buttons',
            services: chatServices,
      };
      setMessages(prev => [...prev, greeting]);
      setFlowStep('service');
    }, 1500);
  };

  const startSupportConversation = () => {
    setIsTyping(true);
    setTimeout(() => {
      setIsTyping(false);
      const msg: Message = {
        id: Date.now().toString(),
        sender: 'support',
        text: `¡Hola ${user?.name || ''}! Soy el equipo de soporte de Ayni. 👋\n\n¿En qué podemos ayudarte hoy?`,
        type: 'support-options',
        options: SUPPORT_TOPICS,
      };
      setMessages([msg]);
      setFlowStep('support');
    }, 1000);
  };

  const handleSelectSupportOption = (option: { label: string; value: string }) => {
    const userMsg: Message = {
      id: Date.now().toString(),
      sender: 'user',
      text: option.label,
    };
    setMessages(prev => [...prev, userMsg]);

    setIsTyping(true);
    setTimeout(() => {
      setIsTyping(false);
      const subOptions = SUPPORT_SUB_OPTIONS[option.value];
      if (subOptions) {
        setSupportTopic(option.value);
        const response: Message = {
          id: (Date.now() + 1).toString(),
          sender: 'support',
          text: `Entiendo. Cuéntame más detalles para poder ayudarte mejor:`,
          type: 'support-sub-options',
          options: subOptions,
        };
        setMessages(prev => [...prev, response]);
        setFlowStep('support-sub');
      } else {
        const response: Message = {
          id: (Date.now() + 1).toString(),
          sender: 'support',
          text: 'Gracias por tu mensaje. Un agente especializado te atenderá en breve. Mientras tanto, ¿hay algo más que necesites?',
        };
        setMessages(prev => [...prev, response]);
      }
    }, 1500);
  };

  const handleSelectSupportSubOption = (option: { label: string; value: string }) => {
    const userMsg: Message = {
      id: Date.now().toString(),
      sender: 'user',
      text: option.label,
    };
    setMessages(prev => [...prev, userMsg]);

    setIsTyping(true);
    setTimeout(() => {
      setIsTyping(false);
      const responseText = SUPPORT_RESPONSES[option.value] || 'Gracias por la información. Un agente revisará tu caso y te contactará pronto. ¿Hay algo más en lo que pueda ayudarte?';
      const resolved: Message = {
        id: (Date.now() + 1).toString(),
        sender: 'support',
        text: responseText,
        type: 'support-resolved',
      };
      setMessages(prev => [...prev, resolved]);
      setFlowStep('support');
    }, 1500);
  };

  const handleSelectService = (service: { type: string; price: string }) => {
    setSelectedService(service.type);

    const userMsg: Message = {
      id: Date.now().toString(),
      sender: 'user',
      text: service.type,
    };
    setMessages(prev => [...prev, userMsg]);

    setIsTyping(true);
    setTimeout(() => {
      setIsTyping(false);
      const response: Message = {
        id: (Date.now() + 1).toString(),
        sender: 'professional',
        text: `¡Excelente elección! "${service.type}" tiene un precio de ${service.price}.\n\nTe muestro algunas fotos de mi trabajo:`,
        type: 'gallery',
        images: chatImages,
      };
      setMessages(prev => [...prev, response]);
      setFlowStep('gallery');
    }, 1500);
  };

  const handleContinueToCalendar = () => {
    const userMsg: Message = {
      id: Date.now().toString(),
      sender: 'user',
      text: '¡Me encantan! Quiero agendar esto 🙌',
    };
    setMessages(prev => [...prev, userMsg]);

    setIsTyping(true);
    setTimeout(() => {
      setIsTyping(false);
      const calendarMsg: Message = {
        id: (Date.now() + 1).toString(),
        sender: 'professional',
        text: '¡Genial! Ahora elige la fecha que más te convenga:',
        type: 'calendar',
      };
      setMessages(prev => [...prev, calendarMsg]);
      setFlowStep('date');
    }, 1500);
  };

  const handleSelectDate = (dateStr: string) => {
    setSelectedDate(dateStr);

    const userMsg: Message = {
      id: Date.now().toString(),
      sender: 'user',
      text: dateStr,
    };
    setMessages(prev => [...prev, userMsg]);

    setIsTyping(true);
    setTimeout(() => {
      setIsTyping(false);
      const confirmation: Message = {
        id: (Date.now() + 1).toString(),
        sender: 'professional',
        text: `¡Perfecto! Tu servicio "${selectedService}" queda agendado para el ${dateStr}. 🎉\n\nTe enviaré un recordatorio antes de la fecha. ¡Nos vemos pronto!`,
        type: 'confirmation',
      };
      setMessages(prev => [...prev, confirmation]);
      setFlowStep('confirmed');
    }, 1500);
  };

  const handleSendMessage = () => {
    if (newMessage.trim()) {
      const userMsg: Message = {
        id: Date.now().toString(),
        sender: 'user',
        text: newMessage.trim(),
      };
      setMessages(prev => [...prev, userMsg]);
      setNewMessage('');

      setIsTyping(true);
      setTimeout(() => {
        setIsTyping(false);
        if (isSupport) {
          const response: Message = {
            id: (Date.now() + 1).toString(),
            sender: 'support',
            text: 'Gracias por tu mensaje. ¿Sobre qué tema necesitas ayuda?',
            type: 'support-options',
            options: SUPPORT_TOPICS,
          };
          setMessages(prev => [...prev, response]);
          setFlowStep('support');
        } else {
          const services = chat?.services || [];
          const greeting: Message = {
            id: (Date.now() + 1).toString(),
            sender: 'professional',
            text: `¡Hola ${user?.name || ''}! Soy ${chat?.name || 'nuestro profesional'}. Me alegra que te interese mi servicio de ${chat?.category || 'profesional'}. 😊\n\n¿Qué servicio te gustaría agendar?`,
            type: 'service-buttons',
            services: services,
          };
          setMessages(prev => [...prev, greeting]);
          setFlowStep('service');
        }
      }, 1500);
    }
  };

  // ── Calendar helpers ──
  const getDaysInMonth = (date: Date) => {
    const year = date.getFullYear();
    const month = date.getMonth();
    const firstDay = new Date(year, month, 1);
    const lastDay = new Date(year, month + 1, 0);
    const startDay = (firstDay.getDay() + 6) % 7; // Monday = 0
    const daysInMonth = lastDay.getDate();
    const days: (number | null)[] = [];
    for (let i = 0; i < startDay; i++) days.push(null);
    for (let i = 1; i <= daysInMonth; i++) days.push(i);
    return days;
  };

  const formatDate = (year: number, month: number, day: number) => {
    const months = [
      'Enero', 'Febrero', 'Marzo', 'Abril', 'Mayo', 'Junio',
      'Julio', 'Agosto', 'Septiembre', 'Octubre', 'Noviembre', 'Diciembre',
    ];
    return `${day} de ${months[month]} ${year}`;
  };

  const isDatePast = (year: number, month: number, day: number) => {
    const today = new Date();
    today.setHours(0, 0, 0, 0);
    const check = new Date(year, month, day);
    return check < today;
  };

  const changeMonth = (delta: number) => {
    setCurrentMonth(prev => {
      const next = new Date(prev);
      next.setMonth(next.getMonth() + delta);
      return next;
    });
  };

  // ── Render functions ──
  const renderCalendar = () => {
    const year = currentMonth.getFullYear();
    const month = currentMonth.getMonth();
    const days = getDaysInMonth(currentMonth);
    const monthNames = [
      'Enero', 'Febrero', 'Marzo', 'Abril', 'Mayo', 'Junio',
      'Julio', 'Agosto', 'Septiembre', 'Octubre', 'Noviembre', 'Diciembre',
    ];

    return (
      <View style={styles.calendarContainer}>
        <View style={styles.calendarHeader}>
          <TouchableOpacity onPress={() => changeMonth(-1)} style={styles.calendarNavBtn}>
            <Ionicons name="chevron-back" size={20} color="#C15938" />
          </TouchableOpacity>
          <Text style={styles.calendarMonthText}>{monthNames[month]} {year}</Text>
          <TouchableOpacity onPress={() => changeMonth(1)} style={styles.calendarNavBtn}>
            <Ionicons name="chevron-forward" size={20} color="#C15938" />
          </TouchableOpacity>
        </View>
        <View style={styles.calendarWeekRow}>
          {WEEK_DAYS.map(d => (
            <Text key={d} style={styles.calendarWeekDay}>{d}</Text>
          ))}
        </View>
        <View style={styles.calendarGrid}>
          {days.map((day, idx) => {
            if (day === null) return <View key={`empty-${idx}`} style={styles.calendarDay} />;
            const past = isDatePast(year, month, day);
            const dateStr = formatDate(year, month, day);
            const isSelected = selectedDate === dateStr;
            return (
              <TouchableOpacity
                key={day}
                style={[styles.calendarDay, isSelected && styles.calendarDaySelected, past && styles.calendarDayPast]}
                disabled={past}
                onPress={() => handleSelectDate(dateStr)}
              >
                <Text style={[styles.calendarDayText, isSelected && styles.calendarDayTextSelected, past && styles.calendarDayTextPast]}>
                  {day}
                </Text>
              </TouchableOpacity>
            );
          })}
        </View>
      </View>
    );
  };

  const renderMessage = ({ item }: { item: Message }) => {
    const isUser = item.sender === 'user';

    if (item.type === 'service-buttons' && item.services) {
      return (
        <View style={[styles.messageBubble, styles.professionalMessage]}>
          {item.text && <Text style={styles.messageText}>{item.text}</Text>}
          <View style={styles.serviceButtonsContainer}>
            {item.services.map((svc, i) => (
              <TouchableOpacity
                key={i}
                style={styles.serviceButton}
                onPress={() => handleSelectService(svc)}
              >
                <Text style={styles.serviceButtonText}>{svc.type}</Text>
                <Text style={styles.serviceButtonPrice}>{svc.price}</Text>
                <Ionicons name="chevron-forward" size={14} color="#C15938" />
              </TouchableOpacity>
            ))}
          </View>
        </View>
      );
    }

    if (item.type === 'gallery' && item.images) {
      return (
        <View style={[styles.messageBubble, styles.professionalMessage, styles.galleryBubble]}>
          {item.text && <Text style={styles.messageText}>{item.text}</Text>}
          <ScrollView horizontal showsHorizontalScrollIndicator={false} style={styles.galleryScroll}>
            {item.images.map((img: any, i: number) => (
              <Image key={i} source={img} style={styles.galleryImage} />
            ))}
          </ScrollView>
          <TouchableOpacity style={styles.continueButton} onPress={handleContinueToCalendar}>
            <Text style={styles.continueButtonText}>¡Quiero agendar esto! 🙌</Text>
          </TouchableOpacity>
        </View>
      );
    }

    if (item.type === 'calendar') {
      return (
        <View style={[styles.messageBubble, styles.professionalMessage]}>
          {item.text && <Text style={styles.messageText}>{item.text}</Text>}
          {renderCalendar()}
        </View>
      );
    }

    if (item.type === 'confirmation') {
      return (
        <View style={[styles.messageBubble, styles.confirmationMessage]}>
          <Ionicons name="checkmark-circle" size={22} color="#4CAF50" />
          <Text style={styles.confirmationText}>{item.text}</Text>
        </View>
      );
    }

    if (item.type === 'support-options' && item.options) {
      return (
        <View style={[styles.messageBubble, styles.supportMessage]}>
          {item.text && <Text style={styles.messageText}>{item.text}</Text>}
          <View style={styles.serviceButtonsContainer}>
            {item.options.map((opt, i) => (
              <TouchableOpacity
                key={i}
                style={styles.supportOptionButton}
                onPress={() => handleSelectSupportOption(opt)}
              >
                <Text style={styles.supportOptionText}>{opt.label}</Text>
                <Ionicons name="chevron-forward" size={14} color="#C15938" />
              </TouchableOpacity>
            ))}
          </View>
        </View>
      );
    }

    if (item.type === 'support-sub-options' && item.options) {
      return (
        <View style={[styles.messageBubble, styles.supportMessage]}>
          {item.text && <Text style={styles.messageText}>{item.text}</Text>}
          <View style={styles.serviceButtonsContainer}>
            {item.options.map((opt, i) => (
              <TouchableOpacity
                key={i}
                style={styles.supportOptionButton}
                onPress={() => handleSelectSupportSubOption(opt)}
              >
                <Text style={styles.supportOptionText}>{opt.label}</Text>
                <Ionicons name="chevron-forward" size={14} color="#C15938" />
              </TouchableOpacity>
            ))}
          </View>
        </View>
      );
    }

    if (item.type === 'support-resolved') {
      return (
        <View style={[styles.messageBubble, styles.supportMessage]}>
          <Text style={styles.messageText}>{item.text}</Text>
          <View style={styles.resolvedBadge}>
            <Ionicons name="checkmark-circle" size={14} color="#4CAF50" />
            <Text style={styles.resolvedText}>Caso registrado</Text>
          </View>
        </View>
      );
    }

    return (
      <View style={[styles.messageBubble, isUser ? styles.userMessage : isSupport ? styles.supportMessage : styles.professionalMessage]}>
        <Text style={[styles.messageText, isUser && styles.userMessageText]}>{item.text}</Text>
      </View>
    );
  };

  return (
    <KeyboardAvoidingView
      style={styles.container}
      behavior={Platform.OS === 'ios' ? 'padding' : undefined}
    >
      {/* Header */}
      <View style={[styles.header, { paddingTop: insets.top }]}>
        <TouchableOpacity onPress={() => navigation.goBack()} style={styles.backButton}>
          <Ionicons name="arrow-back" size={24} color="#333" />
        </TouchableOpacity>

        {isSupport ? (
          <View style={styles.supportAvatar}>
            <Ionicons name="headset" size={24} color="#fff" />
          </View>
        ) : (
          <Image source={chat?.profileImage} style={styles.avatar} />
        )}

        <View style={styles.headerInfo}>
          <Text style={styles.headerName}>{chat?.name}</Text>
          <Text style={styles.headerStatus}>
            {isSupport ? 'Siempre disponible' : chat?.isOnline ? 'En línea' : 'Desconectado'}
          </Text>
        </View>

        <TouchableOpacity style={styles.moreButton}>
          <Ionicons name="ellipsis-vertical" size={20} color="#666" />
        </TouchableOpacity>
      </View>

      {isSupport && (
        <View style={styles.supportBanner}>
          <Ionicons name="information-circle-outline" size={18} color="#666" />
          <Text style={styles.supportBannerText}>
            Cuéntanos tu queja o problema con algún servicio.
          </Text>
        </View>
      )}

      {/* Messages */}
      <FlatList
        ref={flatListRef}
        data={messages}
        renderItem={renderMessage}
        keyExtractor={(item) => item.id}
        contentContainerStyle={styles.messagesContainer}
        onContentSizeChange={() => flatListRef.current?.scrollToEnd()}
        ListEmptyComponent={
          !isSupport ? (
            <View style={styles.welcomeContainer}>
              <View style={styles.welcomeIcon}>
                <Ionicons name="chatbubble-ellipses" size={36} color="#C15938" />
              </View>
              <Text style={styles.welcomeTitle}>¡Inicia la conversación!</Text>
              <Text style={styles.welcomeSubtitle}>
                {chat?.name} te responderá pronto.
              </Text>
            </View>
          ) : null
        }
        ListFooterComponent={
          isTyping ? (
            <View style={styles.typingContainer}>
              <View style={styles.typingBubble}>
                <View style={styles.typingDot} />
                <View style={[styles.typingDot, styles.typingDotMiddle]} />
                <View style={styles.typingDot} />
              </View>
            </View>
          ) : null
        }
      />

      {/* Input */}
      <View style={[styles.inputContainer, { paddingBottom: insets.bottom + 8 }]}>
        <TouchableOpacity style={styles.attachButton}>
          <Ionicons name="add-circle-outline" size={26} color="#C15938" />
        </TouchableOpacity>
        <TextInput
          style={styles.textInput}
          placeholder="Escribe tu mensaje..."
          placeholderTextColor="#999"
          value={newMessage}
          onChangeText={setNewMessage}
        />
        <TouchableOpacity style={styles.sendButton} onPress={handleSendMessage}>
          <Ionicons name="send" size={20} color="#fff" />
        </TouchableOpacity>
      </View>
    </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#FAF7F2' },
  header: {
    flexDirection: 'row', alignItems: 'center', backgroundColor: '#fff',
    paddingBottom: 12, paddingHorizontal: 16, borderBottomWidth: 1, borderBottomColor: '#E8E0D5',
  },
  backButton: { marginRight: 12, padding: 4 },
  avatar: { width: 44, height: 44, borderRadius: 22, marginRight: 12 },
  supportAvatar: {
    width: 44, height: 44, borderRadius: 22, backgroundColor: '#C15938',
    justifyContent: 'center', alignItems: 'center', marginRight: 12,
  },
  headerInfo: { flex: 1 },
  headerName: { fontSize: 16, fontWeight: 'bold', color: '#333' },
  headerStatus: { fontSize: 12, color: '#4CAF50' },
  moreButton: { padding: 8 },
  supportBanner: {
    flexDirection: 'row', alignItems: 'center', backgroundColor: '#FFF5EE',
    marginHorizontal: 16, marginTop: 12, padding: 12, borderRadius: 12, gap: 8,
  },
  supportBannerText: { fontSize: 12, color: '#666', flex: 1 },
  messagesContainer: { padding: 16, flexGrow: 1 },
  messageBubble: { maxWidth: '85%', padding: 12, borderRadius: 16, marginBottom: 8 },
  userMessage: { alignSelf: 'flex-end', backgroundColor: '#C15938', borderBottomRightRadius: 4 },
  professionalMessage: { alignSelf: 'flex-start', backgroundColor: '#fff', borderBottomLeftRadius: 4, borderWidth: 1, borderColor: '#E8E0D5' },
  supportMessage: { alignSelf: 'flex-start', backgroundColor: '#E8F5E9', borderBottomLeftRadius: 4 },
  confirmationMessage: {
    alignSelf: 'flex-start', backgroundColor: '#E8F5E9', borderBottomLeftRadius: 4,
    borderWidth: 1, borderColor: '#4CAF50', flexDirection: 'row', alignItems: 'flex-start', gap: 8,
    flexShrink: 1, maxWidth: '85%',
  },
  confirmationText: { fontSize: 14, color: '#333', lineHeight: 20, flex: 1 },
  messageText: { fontSize: 14, color: '#333', lineHeight: 20 },
  userMessageText: { color: '#fff' },

  // Service buttons
  serviceButtonsContainer: { marginTop: 10, gap: 8 },
  serviceButton: {
    flexDirection: 'row', alignItems: 'center', backgroundColor: '#FFF5EE',
    borderWidth: 1, borderColor: '#C15938', borderRadius: 12, paddingVertical: 12, paddingHorizontal: 14, gap: 8,
  },
  serviceButtonText: { flex: 1, fontSize: 13, fontWeight: '600', color: '#333' },
  serviceButtonPrice: { fontSize: 12, color: '#C15938', fontWeight: '500' },

  // Gallery
  galleryBubble: { maxWidth: '95%', paddingVertical: 14 },
  galleryScroll: { marginTop: 8, maxHeight: 120 },
  galleryImage: { width: 100, height: 100, borderRadius: 10, marginRight: 8 },
  continueButton: {
    marginTop: 12, backgroundColor: '#C15938', borderRadius: 10,
    paddingVertical: 12, paddingHorizontal: 16, alignSelf: 'stretch', alignItems: 'center',
  },
  continueButtonText: { color: '#fff', fontSize: 14, fontWeight: '600' },

  // Calendar
  calendarContainer: { marginTop: 8 },
  calendarHeader: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 10 },
  calendarNavBtn: { padding: 4 },
  calendarMonthText: { fontSize: 15, fontWeight: 'bold', color: '#333' },
  calendarWeekRow: { flexDirection: 'row', marginBottom: 4 },
  calendarWeekDay: { flex: 1, textAlign: 'center', fontSize: 11, fontWeight: '600', color: '#999' },
  calendarGrid: { flexDirection: 'row', flexWrap: 'wrap' },
  calendarDay: {
    width: (SCREEN_WIDTH - 120) / 7, height: 38, justifyContent: 'center', alignItems: 'center',
  },
  calendarDaySelected: { backgroundColor: '#C15938', borderRadius: 19 },
  calendarDayPast: { opacity: 0.3 },
  calendarDayText: { fontSize: 13, color: '#333' },
  calendarDayTextSelected: { color: '#fff', fontWeight: 'bold' },
  calendarDayTextPast: { color: '#999' },

  // Typing indicator
  typingContainer: { paddingVertical: 8 },
  typingBubble: {
    flexDirection: 'row', backgroundColor: '#fff', borderRadius: 16, borderBottomLeftRadius: 4,
    paddingHorizontal: 12, paddingVertical: 10, alignSelf: 'flex-start', borderWidth: 1, borderColor: '#E8E0D5',
  },
  typingDot: { width: 6, height: 6, borderRadius: 3, backgroundColor: '#999', marginHorizontal: 2 },
  typingDotMiddle: { opacity: 0.5 },

  // Welcome
  welcomeContainer: { flex: 1, justifyContent: 'center', alignItems: 'center', padding: 40 },
  welcomeIcon: {
    width: 80, height: 80, borderRadius: 40, backgroundColor: '#FFF5EE',
    justifyContent: 'center', alignItems: 'center', marginBottom: 16,
  },
  welcomeTitle: { fontSize: 18, fontWeight: 'bold', color: '#333', marginBottom: 8, textAlign: 'center' },
  welcomeSubtitle: { fontSize: 14, color: '#666', textAlign: 'center', lineHeight: 20 },

  // Input
  inputContainer: {
    flexDirection: 'row', alignItems: 'center', backgroundColor: '#fff',
    paddingHorizontal: 12, paddingTop: 10, borderTopWidth: 1, borderTopColor: '#E8E0D5',
  },
  attachButton: { padding: 6 },
  textInput: {
    flex: 1, backgroundColor: '#F5F5F5', borderRadius: 20, paddingHorizontal: 16,
    paddingVertical: 10, fontSize: 14, color: '#333', marginHorizontal: 8,
  },
  sendButton: {
    width: 40, height: 40, borderRadius: 20, backgroundColor: '#C15938',
    justifyContent: 'center', alignItems: 'center',
  },

  // Support options
  supportOptionButton: {
    flexDirection: 'row', alignItems: 'center', backgroundColor: '#fff',
    borderWidth: 1, borderColor: '#E8E0D5', borderRadius: 12, paddingVertical: 12,
    paddingHorizontal: 14, gap: 8,
  },
  supportOptionText: { flex: 1, fontSize: 13, fontWeight: '500', color: '#333' },
  resolvedBadge: {
    flexDirection: 'row', alignItems: 'center', gap: 4, marginTop: 8,
    backgroundColor: '#E8F5E9', borderRadius: 8, paddingVertical: 4, paddingHorizontal: 8, alignSelf: 'flex-start',
  },
  resolvedText: { fontSize: 11, color: '#4CAF50', fontWeight: '600' },
});
