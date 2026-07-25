import React, { useState, useCallback } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  Image,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useScrollY } from '../../context/ScrollContext';

const CHATS = [
  {
    id: '1',
    name: 'Liz Evelyn Obregon Olivera',
    category: 'Decoradora Profesional',
    lastMessage: '¡Perfecto! Confirmo la fecha para la decoración.',
    time: '10:30',
    unread: 2,
    profileImage: require('../../../assets/images/liz_perfil.jpeg'),
    isOnline: true,
    services: [
      { type: 'Decoración de eventos', price: 'A pedido' },
    ],
    complementaryImages: [
      require('../../../assets/images/liz1.jpeg'),
      require('../../../assets/images/liz2.jpeg'),
      require('../../../assets/images/liz3.jpeg'),
      require('../../../assets/images/liz4.jpeg'),
      require('../../../assets/images/liz5.jpeg'),
    ],
  },
  {
    id: '2',
    name: "D' Gloria",
    category: 'Tortas y Postres',
    lastMessage: 'La torta quedó hermosa, gracias por elegirnos 🎂',
    time: 'Ayer',
    unread: 0,
    profileImage: require('../../../assets/images/dgloria_perfil.jpeg'),
    isOnline: false,
    services: [
      { type: 'Tortas temáticas artesanales', price: 'A pedido' },
      { type: 'Maquetas', price: 'A pedido' },
      { type: 'Bocaditos', price: 'A pedido' },
    ],
    complementaryImages: [
      require('../../../assets/images/dgloria1.jpeg'),
      require('../../../assets/images/dgloria2.jpeg'),
      require('../../../assets/images/dgloria4.jpeg'),
      require('../../../assets/images/dgloria5.jpeg'),
      require('../../../assets/images/dgloria6.jpeg'),
      require('../../../assets/images/dgloria7.jpeg'),
      require('../../../assets/images/dgloria8.jpeg'),
    ],
  },
  {
    id: '3',
    name: 'TabulaRasa',
    category: 'Eventos y Música',
    lastMessage: '¿Cuántos invitados tendrá el evento?',
    time: 'Lun',
    unread: 1,
    profileImage: require('../../../assets/images/tabula_perfil.jpeg'),
    isOnline: true,
    services: [
      { type: 'Bar con Back line (con equipos)', price: '500 por 2 h' },
      { type: 'Bar sin Back line', price: '800 por 2 h' },
      { type: 'Eventos privados (cumpleaños, bodas, etc)', price: '900 a 1100 por 2 h' },
    ],
    complementaryImages: [
      require('../../../assets/images/tabula1.jpeg'),
      require('../../../assets/images/tabula2.jpeg'),
      require('../../../assets/images/tabula3.jpeg'),
      require('../../../assets/images/tabula4.jpeg'),
      require('../../../assets/images/tabula5.jpeg'),
    ],
  },
  {
    id: '4',
    name: 'El Sabor de lo Casero',
    category: 'Postres Caseros',
    lastMessage: 'Sus bocaditos están listos para recoger',
    time: '12 Jul',
    unread: 0,
    profileImage: require('../../../assets/images/casero_perfil.jpeg'),
    isOnline: false,
    services: [
      { type: 'Postres caseros', price: 'A pedido' },
    ],
    complementaryImages: [
      require('../../../assets/images/casero1.jpeg'),
      require('../../../assets/images/casero2.jpeg'),
      require('../../../assets/images/casero3.jpeg'),
      require('../../../assets/images/casero4.jpeg'),
      require('../../../assets/images/casero5.jpeg'),
    ],
  },
];

const SUPPORT_CHAT = {
  id: 'support',
  name: 'Soporte Técnico Ayni',
  lastMessage: '¿En qué podemos ayudarte?',
  time: '24/7',
  unread: 0,
};

interface ChatsListScreenProps {
  navigation: any;
}

export default function ChatsListScreen({ navigation }: ChatsListScreenProps) {
  const { scrollY } = useScrollY();

  const handleScroll = useCallback((event: any) => {
    scrollY.setValue(event.nativeEvent.contentOffset.y);
  }, [scrollY]);

  const handleOpenChat = (chat: any) => {
    navigation.navigate('ChatScreen', { chat });
  };

  const handleOpenSupport = () => {
    navigation.navigate('ChatScreen', { chat: SUPPORT_CHAT });
  };

  return (
    <View style={styles.container}>
      <ScrollView
        onScroll={handleScroll}
        scrollEventThrottle={16}
        showsVerticalScrollIndicator={false}
        contentContainerStyle={{ paddingTop: 60 }}
      >
        {/* Soporte Técnico */}
        <TouchableOpacity style={styles.supportCard} onPress={handleOpenSupport}>
          <View style={styles.supportIconContainer}>
            <Ionicons name="headset-outline" size={28} color="#C15938" />
          </View>
          <View style={styles.supportInfo}>
            <Text style={styles.supportName}>{SUPPORT_CHAT.name}</Text>
            <Text style={styles.supportLastMessage}>{SUPPORT_CHAT.lastMessage}</Text>
          </View>
          <View style={styles.supportBadge}>
            <Text style={styles.supportBadgeText}>24/7</Text>
          </View>
        </TouchableOpacity>

        {/* Lista de chats */}
        <View style={styles.chatsSection}>
          <Text style={styles.sectionTitle}>Conversaciones</Text>
          {CHATS.map((chat) => (
            <TouchableOpacity key={chat.id} style={styles.chatItem} onPress={() => handleOpenChat(chat)}>
              <View style={styles.chatAvatarContainer}>
                <Image source={chat.profileImage} style={styles.chatAvatar} />
                {chat.isOnline && <View style={styles.onlineIndicator} />}
              </View>
              <View style={styles.chatInfo}>
                <View style={styles.chatHeader}>
                  <Text style={styles.chatName} numberOfLines={1}>{chat.name}</Text>
                  <Text style={styles.chatTime}>{chat.time}</Text>
                </View>
                <Text style={styles.chatCategory}>{chat.category}</Text>
                <View style={styles.chatFooter}>
                  <Text style={styles.chatLastMessage} numberOfLines={1}>{chat.lastMessage}</Text>
                  {chat.unread > 0 && (
                    <View style={styles.unreadBadge}>
                      <Text style={styles.unreadText}>{chat.unread}</Text>
                    </View>
                  )}
                </View>
              </View>
            </TouchableOpacity>
          ))}
        </View>

        <View style={{ height: 20 }} />
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#FAF7F2',
  },
  supportCard: {
    flexDirection: 'row',
    alignItems: 'center',
    marginHorizontal: 20,
    marginBottom: 20,
    backgroundColor: '#fff',
    borderRadius: 16,
    padding: 16,
    borderWidth: 1,
    borderColor: '#E8E0D5',
  },
  supportIconContainer: {
    width: 56,
    height: 56,
    borderRadius: 28,
    backgroundColor: '#FFF5EE',
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: 12,
  },
  supportInfo: {
    flex: 1,
  },
  supportName: {
    fontSize: 16,
    fontWeight: 'bold',
    color: '#333',
  },
  supportLastMessage: {
    fontSize: 13,
    color: '#666',
    marginTop: 4,
  },
  supportBadge: {
    backgroundColor: '#C15938',
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: 12,
  },
  supportBadgeText: {
    fontSize: 11,
    fontWeight: 'bold',
    color: '#fff',
  },
  chatsSection: {
    paddingHorizontal: 20,
  },
  sectionTitle: {
    fontSize: 16,
    fontWeight: '600',
    color: '#333',
    marginBottom: 12,
  },
  chatItem: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#fff',
    borderRadius: 14,
    padding: 12,
    marginBottom: 10,
    borderWidth: 1,
    borderColor: '#E8E0D5',
  },
  chatAvatarContainer: {
    position: 'relative',
    marginRight: 12,
  },
  chatAvatar: {
    width: 50,
    height: 50,
    borderRadius: 25,
  },
  onlineIndicator: {
    position: 'absolute',
    bottom: 2,
    right: 2,
    width: 12,
    height: 12,
    borderRadius: 6,
    backgroundColor: '#4CAF50',
    borderWidth: 2,
    borderColor: '#fff',
  },
  chatInfo: {
    flex: 1,
  },
  chatHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  chatName: {
    fontSize: 15,
    fontWeight: 'bold',
    color: '#333',
    flex: 1,
  },
  chatTime: {
    fontSize: 11,
    color: '#999',
    marginLeft: 8,
  },
  chatCategory: {
    fontSize: 12,
    color: '#666',
    marginTop: 2,
  },
  chatFooter: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginTop: 6,
  },
  chatLastMessage: {
    fontSize: 13,
    color: '#999',
    flex: 1,
  },
  unreadBadge: {
    backgroundColor: '#C15938',
    width: 20,
    height: 20,
    borderRadius: 10,
    justifyContent: 'center',
    alignItems: 'center',
    marginLeft: 8,
  },
  unreadText: {
    fontSize: 11,
    fontWeight: 'bold',
    color: '#fff',
  },
});