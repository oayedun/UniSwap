import { Image } from 'expo-image';
import * as ImagePicker from 'expo-image-picker';
import React, { useState } from 'react';
import { Platform, Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import AppIcon from '../common/AppIcon';

type ListingPhotoPickerProps = {
  images: string[];
  onChange: (images: string[]) => void;
};

const maxPhotoCount = 10;

const ListingPhotoPicker = ({ images, onChange }: ListingPhotoPickerProps) => {
  const [isPicking, setIsPicking] = useState(false);
  const [error, setError] = useState('');

  const choosePhotos = async () => {
    if (images.length >= maxPhotoCount) {
      setError(`You can add up to ${maxPhotoCount} photos.`);
      return;
    }

    setIsPicking(true);
    setError('');
    try {
      if (Platform.OS !== 'web') {
        const permission = await ImagePicker.requestMediaLibraryPermissionsAsync();
        if (!permission.granted) {
          setError('Allow photo library access to add listing photos.');
          return;
        }
      }

      const result = await ImagePicker.launchImageLibraryAsync({
        mediaTypes: ['images'],
        allowsMultipleSelection: true,
        selectionLimit: maxPhotoCount - images.length,
        orderedSelection: true,
        quality: 0.85,
      });

      if (!result.canceled) {
        const selectedImages = result.assets.map((asset) => asset.uri);
        const nextImages = [...images, ...selectedImages]
          .filter((image, index, allImages) => allImages.indexOf(image) === index)
          .slice(0, maxPhotoCount);
        onChange(nextImages);
      }
    } catch (pickerError) {
      setError(
        pickerError instanceof Error
          ? `Could not add photos: ${pickerError.message}`
          : 'Could not add photos. Please try again.'
      );
    } finally {
      setIsPicking(false);
    }
  };

  const removePhoto = (indexToRemove: number) => {
    onChange(images.filter((_, index) => index !== indexToRemove));
  };

  return (
    <View style={styles.container}>
      <Text style={styles.helper}>Add up to 10 photos. The first photo is the cover image.</Text>
      {images.length > 0 && (
        <ScrollView
          contentContainerStyle={styles.photoList}
          horizontal
          showsHorizontalScrollIndicator={false}
        >
          {images.map((uri, index) => (
            <View key={`${uri}-${index}`} style={styles.photoItem}>
              <Image source={{ uri }} contentFit='cover' style={styles.photo} />
              {index === 0 && (
                <View style={styles.coverBadge}>
                  <Text style={styles.coverText}>Cover</Text>
                </View>
              )}
              <Pressable
                accessibilityLabel={`Remove photo ${index + 1}`}
                accessibilityRole='button'
                onPress={() => removePhoto(index)}
                style={styles.removeButton}
              >
                <AppIcon name='close' size={16} color={colors.white} />
              </Pressable>
            </View>
          ))}
        </ScrollView>
      )}
      <Pressable
        accessibilityLabel='Add item photos'
        accessibilityRole='button'
        accessibilityState={{ disabled: isPicking || images.length >= maxPhotoCount }}
        disabled={isPicking || images.length >= maxPhotoCount}
        onPress={choosePhotos}
        style={[
          styles.addButton,
          (isPicking || images.length >= maxPhotoCount) && styles.disabledButton,
        ]}
      >
        <AppIcon name='add-a-photo' size={19} color={colors.green} />
        <Text style={styles.addButtonText}>{isPicking ? 'Opening photos...' : 'Add photos'}</Text>
      </Pressable>
      {error ? (
        <Text accessibilityRole='alert' style={styles.error}>
          {error}
        </Text>
      ) : null}
    </View>
  );
};

const colors = {
  border: '#E6EAE6',
  green: '#28634F',
  ink: '#202923',
  muted: '#78817B',
  white: '#FFFFFF',
};

const styles = StyleSheet.create({
  container: {
    gap: 8,
  },
  helper: {
    color: colors.muted,
    fontSize: 12,
    lineHeight: 17,
  },
  photoList: {
    gap: 9,
  },
  photoItem: {
    borderRadius: 12,
    height: 88,
    overflow: 'hidden',
    position: 'relative',
    width: 88,
  },
  photo: {
    backgroundColor: colors.border,
    height: '100%',
    width: '100%',
  },
  coverBadge: {
    backgroundColor: colors.green,
    borderBottomRightRadius: 8,
    left: 0,
    paddingHorizontal: 7,
    paddingVertical: 4,
    position: 'absolute',
    top: 0,
  },
  coverText: {
    color: colors.white,
    fontSize: 10,
    fontWeight: '700',
  },
  removeButton: {
    alignItems: 'center',
    backgroundColor: 'rgba(32, 41, 35, 0.8)',
    borderRadius: 11,
    height: 22,
    justifyContent: 'center',
    position: 'absolute',
    right: 4,
    top: 4,
    width: 22,
  },
  addButton: {
    alignItems: 'center',
    backgroundColor: colors.white,
    borderColor: colors.border,
    borderRadius: 11,
    borderStyle: 'dashed',
    borderWidth: 1,
    flexDirection: 'row',
    gap: 8,
    justifyContent: 'center',
    minHeight: 44,
    paddingHorizontal: 12,
  },
  addButtonText: {
    color: colors.green,
    fontSize: 13,
    fontWeight: '700',
  },
  disabledButton: {
    opacity: 0.55,
  },
  error: {
    color: '#A32D2D',
    fontSize: 12,
  },
});

export default ListingPhotoPicker;
