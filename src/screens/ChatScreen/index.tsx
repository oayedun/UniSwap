import type { NativeStackScreenProps } from '@react-navigation/native-stack';
import { Text } from '@rneui/themed';
import { Image } from 'expo-image';
import * as ImagePicker from 'expo-image-picker';
import React, { useState } from 'react';
import { Alert, Platform, Pressable, ScrollView, StyleSheet, TextInput, View } from 'react-native';

import AppIcon from '../../components/common/AppIcon';
import GlassSurface from '../../components/surfaces/GlassSurface';
import { useCommerce } from '../../context/CommerceContext';
import type { RootStackParamList } from '../../navigation/types';

type ChatScreenProps = NativeStackScreenProps<RootStackParamList, 'Chat'>;

const colors = {
  background: '#F1F7F3',
  border: '#E6EAE6',
  green: '#28634F',
  greenDark: '#1F4F40',
  ink: '#202923',
  muted: '#78817B',
  white: '#FFFFFF',
};

const ChatScreen = ({ route }: ChatScreenProps) => {
  const { chatMessages, listings, reservations, sendChatMessage, user } = useCommerce();
  const [draft, setDraft] = useState('');
  const [selectedImageUri, setSelectedImageUri] = useState<string | null>(null);
  const listing = listings.find((item) => item.id === route.params.listingId);
  const reservation = reservations.find((item) => item.listingId === route.params.listingId);
  const messages = chatMessages.filter((message) => message.listingId === route.params.listingId);
  const otherParticipant =
    listing?.ownerEmail === user?.email ? (reservation?.buyerName ?? 'Buyer') : listing?.seller;

  const send = () => {
    if (!draft.trim() && !selectedImageUri) {
      return;
    }

    try {
      sendChatMessage(route.params.listingId, draft, selectedImageUri ?? undefined);
      setSelectedImageUri(null);
      setDraft('');
    } catch (error) {
      Alert.alert(
        'Could not send message',
        error instanceof Error ? error.message : 'Please try again.'
      );
    }
  };

  const chooseSwapPhoto = async () => {
    try {
      if (Platform.OS !== 'web') {
        const permission = await ImagePicker.requestMediaLibraryPermissionsAsync();
        if (!permission.granted) {
          Alert.alert('Photo access needed', 'Allow photo access to attach a swap photo.');
          return;
        }
      }

      const result = await ImagePicker.launchImageLibraryAsync({
        mediaTypes: ImagePicker.MediaTypeOptions.Images,
        allowsEditing: true,
        aspect: [4, 3],
        quality: 0.85,
      });

      if (!result.canceled && result.assets[0]?.uri) {
        setSelectedImageUri(result.assets[0].uri);
      }
    } catch (error) {
      Alert.alert(
        'Photo selection failed',
        error instanceof Error ? error.message : 'Please try another image.'
      );
    }
  };

  const listingChatMessages = messages.map((message) => {
    const isOwnMessage = message.senderEmail === user?.email;

    return (
      <View key={message.id} style={[styles.messageRow, isOwnMessage && styles.ownMessageRow]}>
        <View style={[styles.messageBubble, isOwnMessage && styles.ownMessageBubble]}>
          {!isOwnMessage && <Text style={styles.senderName}>{message.senderName}</Text>}
          {message.imageUri && (
            <Image
              source={{ uri: message.imageUri }}
              contentFit='cover'
              style={styles.messageImage}
            />
          )}
          {message.text ? (
            <Text style={[styles.messageText, isOwnMessage && styles.ownMessageText]}>
              {message.text}
            </Text>
          ) : null}
          <Text style={[styles.timestamp, isOwnMessage && styles.ownTimestamp]}>
            {new Date(message.createdAt).toLocaleTimeString([], {
              hour: 'numeric',
              minute: '2-digit',
            })}
          </Text>
        </View>
      </View>
    );
  });

  const canSend = Boolean(draft.trim() || selectedImageUri);

  const removeSelectedImage = () => {
    setSelectedImageUri(null);
  };

  if (!listing) {
    return (
      <View style={styles.emptyState}>
        <Text style={styles.title}>Conversation unavailable</Text>
        <Text style={styles.subtitle}>This listing could not be found.</Text>
      </View>
    );
  }

  return (
    <View style={styles.container}>
      <GlassSurface surfaceRole='chrome' style={styles.conversationHeader}>
        <Text style={styles.listingTitle} numberOfLines={1}>
          {listing.title}
        </Text>
        <Text style={styles.subtitle}>Chat with {otherParticipant ?? 'the other student'}</Text>
      </GlassSurface>

      <ScrollView contentContainerStyle={styles.messageList}>
        {messages.length ? (
          listingChatMessages
        ) : (
          <GlassSurface surfaceRole='card' style={styles.firstMessage}>
            <Text style={styles.firstMessageTitle}>Start the conversation</Text>
            <Text style={styles.subtitle}>
              Ask about the item, pickup, or anything else before you meet.
            </Text>
          </GlassSurface>
        )}
      </ScrollView>

      <View>
        {selectedImageUri && (
          <View style={styles.attachmentPreview}>
            <Image
              source={{ uri: selectedImageUri }}
              contentFit='cover'
              style={styles.previewImage}
            />
            <Pressable
              accessibilityLabel='Remove selected swap photo'
              accessibilityRole='button'
              onPress={removeSelectedImage}
              style={styles.removeAttachment}
            >
              <AppIcon name='close' size={18} color={colors.white} />
            </Pressable>
            <Text style={styles.attachmentLabel}>Swap photo</Text>
          </View>
        )}
        <GlassSurface surfaceRole='chrome' style={styles.composer}>
          {listing.acceptsTrades && (
            <Pressable
              accessibilityLabel='Attach a photo of your swap item'
              accessibilityRole='button'
              onPress={chooseSwapPhoto}
              style={styles.attachButton}
            >
              <AppIcon name='add-a-photo' size={21} color={colors.green} />
            </Pressable>
          )}
          <TextInput
            accessibilityLabel='Message'
            multiline
            onChangeText={setDraft}
            onSubmitEditing={send}
            placeholder={
              listing.acceptsTrades ? 'Write a message or share a swap...' : 'Write a message...'
            }
            placeholderTextColor={colors.muted}
            returnKeyType='send'
            style={styles.input}
            value={draft}
          />
          <Pressable
            accessibilityLabel='Send message'
            accessibilityRole='button'
            disabled={!canSend}
            onPress={send}
            style={[styles.sendButton, !canSend && styles.disabledSendButton]}
          >
            <Text style={styles.sendButtonText}>Send</Text>
          </Pressable>
        </GlassSurface>
      </View>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    backgroundColor: colors.background,
    flex: 1,
    paddingTop: 64,
  },
  conversationHeader: {
    borderRadius: 0,
    paddingHorizontal: 18,
    paddingVertical: 14,
  },
  listingTitle: {
    color: colors.ink,
    fontSize: 17,
    fontWeight: '700',
  },
  subtitle: {
    color: colors.muted,
    fontSize: 13,
    lineHeight: 19,
    marginTop: 4,
  },
  messageList: {
    flexGrow: 1,
    gap: 12,
    justifyContent: 'flex-end',
    padding: 18,
  },
  messageRow: {
    alignItems: 'flex-start',
  },
  ownMessageRow: {
    alignItems: 'flex-end',
  },
  messageBubble: {
    backgroundColor: 'rgba(255, 255, 255, 0.72)',
    borderColor: colors.border,
    borderRadius: 16,
    borderWidth: 1,
    maxWidth: '84%',
    paddingHorizontal: 13,
    paddingVertical: 9,
  },
  ownMessageBubble: {
    backgroundColor: colors.green,
    borderColor: colors.green,
  },
  senderName: {
    color: colors.greenDark,
    fontSize: 11,
    fontWeight: '700',
    marginBottom: 3,
  },
  messageText: {
    color: colors.ink,
    fontSize: 14,
    lineHeight: 20,
  },
  messageImage: {
    borderRadius: 12,
    height: 170,
    marginBottom: 6,
    width: 220,
  },
  ownMessageText: {
    color: colors.white,
  },
  timestamp: {
    color: colors.muted,
    fontSize: 10,
    marginTop: 5,
    textAlign: 'right',
  },
  ownTimestamp: {
    color: '#DCEBE4',
  },
  firstMessage: {
    alignItems: 'center',
    alignSelf: 'center',
    borderRadius: 16,
    marginVertical: 'auto',
    maxWidth: 310,
    padding: 18,
  },
  firstMessageTitle: {
    color: colors.ink,
    fontSize: 16,
    fontWeight: '700',
  },
  composer: {
    alignItems: 'flex-end',
    flexDirection: 'row',
    gap: 10,
    margin: 12,
    padding: 12,
  },
  attachButton: {
    alignItems: 'center',
    height: 44,
    justifyContent: 'center',
    width: 40,
  },
  attachmentPreview: {
    alignSelf: 'flex-end',
    marginBottom: 6,
    marginHorizontal: 12,
    position: 'relative',
  },
  previewImage: {
    borderRadius: 12,
    height: 86,
    width: 112,
  },
  removeAttachment: {
    alignItems: 'center',
    backgroundColor: 'rgba(32, 41, 35, 0.78)',
    borderRadius: 12,
    height: 24,
    justifyContent: 'center',
    position: 'absolute',
    right: 5,
    top: 5,
    width: 24,
  },
  attachmentLabel: {
    color: colors.muted,
    fontSize: 11,
    marginTop: 3,
    textAlign: 'right',
  },
  input: {
    backgroundColor: colors.background,
    borderColor: colors.border,
    borderRadius: 14,
    borderWidth: 1,
    color: colors.ink,
    flex: 1,
    maxHeight: 120,
    minHeight: 44,
    paddingHorizontal: 13,
    paddingVertical: 10,
  },
  sendButton: {
    alignItems: 'center',
    backgroundColor: colors.green,
    borderRadius: 13,
    height: 44,
    justifyContent: 'center',
    paddingHorizontal: 16,
  },
  disabledSendButton: {
    opacity: 0.45,
  },
  sendButtonText: {
    color: colors.white,
    fontSize: 14,
    fontWeight: '700',
  },
  emptyState: {
    alignItems: 'center',
    backgroundColor: colors.background,
    flex: 1,
    justifyContent: 'center',
    padding: 24,
  },
  title: {
    color: colors.ink,
    fontSize: 21,
    fontWeight: '800',
  },
});

export default ChatScreen;
