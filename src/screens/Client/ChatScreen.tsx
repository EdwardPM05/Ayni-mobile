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
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

const SIMULATED_MESSAGES = [
  { id: '1', sender: 'professional', text: '¡Hola! Gracias por contactarme.', time: '10:25' },
  { id: '2', sender: 'user', text: 'Hola, me gustaría agendar un servicio.', time: '10:26' },
  { id: '3', sender: 'professional', text: '¡Por supuesto! ¿Qué fecha tienes en mente?', time: '10:28' },
  { id: '4', sender: 'user', text: 'El próximo sábado 19 de julio.', time: '10:29' },
  { id: '5', sender: 'professional', text: '¡Perfecto! Confirmo la fecha para la decoración.', time: '10:30' },
];

const SUPPORT_MESSAGES = [
  { id: '1', sender: 'support', text: '¡Bienvenido al soporte de Ayni! ¿En qué podemos ayudarte?', time: '24/7' },
];

interface ChatScreenProps {
  navigation: any;
  route: any;
}

export default function ChatScreen({ navigation, route }: ChatScreenProps) {
  const insets = useSafeAreaInsets();
  const { chat } = route.params || {};
  const isSupport = chat?.id === 'support';
  
  const [messages, setMessages] = useState<any[]>(isSupport ? SUPPORT_MESSAGES : SIMULATED_MESSAGES);
  const [newMessage, setNewMessage] = useState('');
  const flatListRef = useRef<FlatList>(null);

  useEffect(() => {
    setTimeout(() => {
      flatListRef.current?.scrollToEnd();
    }, 100);
  }, []);

  const handleSendMessage = () => {
    if (newMessage.trim()) {
      const newMsg = {
        id: (messages.length + 1).toString(),
        sender: 'user',
        text: newMessage.trim(),
        time: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
      };
      setMessages([...messages, newMsg]);
      setNewMessage('');
      
      setTimeout(() => {
        const responseText = isSupport 
          ? 'Hemos recibido tu mensaje. Un agente te atenderá en breve.'
          : '¡Gracias por tu mensaje! Te responderé pronto.';
        const response = {
          id: (messages.length + 2).toString(),
          sender: isSupport ? 'support' : 'professional',
          text: responseText,
          time: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
        };
        setMessages(prev => [...prev, response]);
      }, 1500);
    }
  };

  const renderMessage = ({ item }: { item: any }) => (
    <View style={[
      styles.messageBubble,
      item.sender === 'user' 
        ? styles.userMessage 
        : isSupport 
          ? styles.supportMessage 
          : styles.professionalMessage
    ]}>
      <Text style={styles.messageText}>{item.text}</Text>
      <Text style={[styles.messageTime, item.sender === 'user' && styles.userMessageTime]}>
        {item.time}
      </Text>
    </View>
  );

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
      />

      {/* Input */}
      <View style={[styles.inputContainer, { paddingBottom: insets.bottom + 8 }]}>
        <TouchableOpacity style={styles.attachButton}>
          <Ionicons name="add-circle-outline" size={26} color="#C15938" />
        </TouchableOpacity>
        <TextInput
          style={styles.textInput}
          placeholder="Escribe un mensaje..."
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
  container: {
    flex: 1,
    backgroundColor: '#FAF7F2',
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#fff',
    paddingBottom: 12,
    paddingHorizontal: 16,
    borderBottomWidth: 1,
    borderBottomColor: '#E8E0D5',
  },
  backButton: {
    marginRight: 12,
    padding: 4,
  },
  avatar: {
    width: 44,
    height: 44,
    borderRadius: 22,
    marginRight: 12,
  },
  supportAvatar: {
    width: 44,
    height: 44,
    borderRadius: 22,
    backgroundColor: '#C15938',
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: 12,
  },
  headerInfo: {
    flex: 1,
  },
  headerName: {
    fontSize: 16,
    fontWeight: 'bold',
    color: '#333',
  },
  headerStatus: {
    fontSize: 12,
    color: '#4CAF50',
  },
  moreButton: {
    padding: 8,
  },
  supportBanner: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#FFF5EE',
    marginHorizontal: 16,
    marginTop: 12,
    padding: 12,
    borderRadius: 12,
    gap: 8,
  },
  supportBannerText: {
    fontSize: 12,
    color: '#666',
    flex: 1,
  },
  messagesContainer: {
    padding: 16,
    flexGrow: 1,
  },
  messageBubble: {
    maxWidth: '80%',
    padding: 12,
    borderRadius: 16,
    marginBottom: 8,
  },
  userMessage: {
    alignSelf: 'flex-end',
    backgroundColor: '#C15938',
    borderBottomRightRadius: 4,
  },
  professionalMessage: {
    alignSelf: 'flex-start',
    backgroundColor: '#fff',
    borderBottomLeftRadius: 4,
    borderWidth: 1,
    borderColor: '#E8E0D5',
  },
  supportMessage: {
    alignSelf: 'flex-start',
    backgroundColor: '#E8F5E9',
    borderBottomLeftRadius: 4,
  },
  messageText: {
    fontSize: 14,
    color: '#333',
  },
  messageTime: {
    fontSize: 10,
    color: '#999',
    marginTop: 4,
    alignSelf: 'flex-end',
  },
  userMessageTime: {
    color: 'rgba(255,255,255,0.7)',
  },
  inputContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#fff',
    paddingHorizontal: 12,
    paddingTop: 10,
    borderTopWidth: 1,
    borderTopColor: '#E8E0D5',
  },
  attachButton: {
    padding: 6,
  },
  textInput: {
    flex: 1,
    backgroundColor: '#F5F5F5',
    borderRadius: 20,
    paddingHorizontal: 16,
    paddingVertical: 10,
    fontSize: 14,
    color: '#333',
    marginHorizontal: 8,
  },
  sendButton: {
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: '#C15938',
    justifyContent: 'center',
    alignItems: 'center',
  },
});