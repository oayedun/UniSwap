import { Image } from 'expo-image';
import React, { useState } from 'react';
import { Modal, Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import type { MarketplaceListing } from '../../types/marketplace';
import AppIcon from '../common/AppIcon';

type MarketplaceListingInfoButtonProps = {
  listing: MarketplaceListing;
  overlay?: boolean;
};

const colors = {
  background: '#FAFBF9',
  border: '#E6EAE6',
  green: '#28634F',
  greenDark: '#1F4F40',
  ink: '#202923',
  muted: '#78817B',
  white: '#FFFFFF',
};

const MarketplaceListingInfoButton = ({
  listing,
  overlay = false,
}: MarketplaceListingInfoButtonProps) => {
  const [isVisible, setIsVisible] = useState(false);
  const [selectedImage, setSelectedImage] = useState<string | null>(null);
  const photos = [listing.image, ...(listing.additionalImages ?? [])];

  const closeDetails = () => {
    setSelectedImage(null);
    setIsVisible(false);
  };

  return (
    <>
      <Pressable
        accessibilityLabel={`View details for ${listing.title}`}
        accessibilityRole='button'
        onPress={() => setIsVisible(true)}
        style={[styles.trigger, overlay && styles.overlayTrigger]}
      >
        <AppIcon name='info-outline' size={19} color={colors.green} />
      </Pressable>
      <Modal
        animationType='fade'
        onRequestClose={() => {
          if (selectedImage) {
            setSelectedImage(null);
          } else {
            closeDetails();
          }
        }}
        transparent
        visible={isVisible}
      >
        <View style={styles.backdrop}>
          <Pressable
            accessibilityLabel='Close item details'
            onPress={() => setIsVisible(false)}
            style={StyleSheet.absoluteFill}
          />
          <ScrollView
            contentContainerStyle={styles.dialog}
            style={styles.dialogScroll}
            showsVerticalScrollIndicator={false}
          >
            <View style={styles.header}>
              <View style={styles.headerCopy}>
                <Text style={styles.eyebrow}>ITEM DETAILS</Text>
                <Text style={styles.title}>{listing.title}</Text>
              </View>
              <Text style={styles.price}>${listing.price}</Text>
            </View>
            <Text style={styles.description}>{listing.description}</Text>
            <View style={styles.photoSection}>
              <Text style={styles.detailLabel}>Photos · {photos.length}</Text>
              <ScrollView
                contentContainerStyle={styles.photoList}
                horizontal
                showsHorizontalScrollIndicator={false}
              >
                {photos.map((photo, index) => (
                  <Pressable
                    accessibilityLabel={`View photo ${index + 1} of ${listing.title}`}
                    accessibilityRole='button'
                    key={`${photo}-${index}`}
                    onPress={() => setSelectedImage(photo)}
                    style={styles.photoButton}
                  >
                    <Image
                      source={{ uri: photo }}
                      contentFit='cover'
                      transition={180}
                      style={styles.photoThumbnail}
                    />
                  </Pressable>
                ))}
              </ScrollView>
              <Text style={styles.photoHint}>Tap a photo to enlarge</Text>
            </View>
            <View style={styles.detailRow}>
              <Text style={styles.detailLabel}>Owned for</Text>
              <Text style={styles.detailValue}>{listing.ownedDuration}</Text>
            </View>
            <View style={styles.detailRow}>
              <Text style={styles.detailLabel}>Condition</Text>
              <Text style={styles.condition}>{listing.condition}</Text>
            </View>
            <View style={styles.detailRow}>
              <Text style={styles.detailLabel}>Seller</Text>
              <Text style={styles.detailValue}>{listing.seller}</Text>
            </View>
            <View style={styles.detailRow}>
              <Text style={styles.detailLabel}>Pickup</Text>
              <Text style={styles.detailValue}>{listing.pickup}</Text>
            </View>
            <Pressable accessibilityRole='button' onPress={closeDetails} style={styles.closeButton}>
              <Text style={styles.closeButtonText}>Done</Text>
            </Pressable>
          </ScrollView>
          {selectedImage && (
            <View style={[StyleSheet.absoluteFill, styles.imageViewer]}>
              <Pressable
                accessibilityLabel='Close enlarged image'
                onPress={() => setSelectedImage(null)}
                style={StyleSheet.absoluteFill}
              />
              <Image
                source={{ uri: selectedImage }}
                contentFit='contain'
                transition={180}
                style={styles.fullImage}
              />
              <Pressable
                accessibilityLabel='Close enlarged image'
                accessibilityRole='button'
                onPress={() => setSelectedImage(null)}
                style={styles.viewerClose}
              >
                <AppIcon name='close' size={22} color={colors.white} />
              </Pressable>
            </View>
          )}
        </View>
      </Modal>
    </>
  );
};

const styles = StyleSheet.create({
  trigger: {
    alignItems: 'center',
    backgroundColor: colors.white,
    borderColor: colors.border,
    borderRadius: 18,
    borderWidth: 1,
    height: 36,
    justifyContent: 'center',
    width: 36,
  },
  overlayTrigger: {
    position: 'absolute',
    right: 8,
    top: 50,
  },
  backdrop: {
    alignItems: 'center',
    backgroundColor: 'rgba(20, 33, 27, 0.48)',
    flex: 1,
    justifyContent: 'center',
    padding: 22,
  },
  dialogScroll: {
    backgroundColor: colors.background,
    borderRadius: 22,
    maxWidth: 440,
    maxHeight: '90%',
    overflow: 'hidden',
    width: '100%',
  },
  dialog: {
    padding: 22,
  },
  header: {
    alignItems: 'flex-start',
    flexDirection: 'row',
    justifyContent: 'space-between',
  },
  headerCopy: {
    flex: 1,
    paddingRight: 10,
  },
  eyebrow: {
    color: colors.green,
    fontSize: 10,
    fontWeight: '800',
    letterSpacing: 1.4,
  },
  title: {
    color: colors.ink,
    fontSize: 22,
    fontWeight: '800',
    marginTop: 5,
  },
  price: {
    color: colors.greenDark,
    fontSize: 20,
    fontWeight: '800',
  },
  description: {
    color: colors.ink,
    fontSize: 14,
    lineHeight: 21,
    marginTop: 17,
    marginBottom: 14,
  },
  photoSection: {
    borderTopColor: colors.border,
    borderTopWidth: 1,
    gap: 9,
    paddingTop: 13,
    paddingBottom: 14,
  },
  photoList: {
    gap: 9,
  },
  photoButton: {
    borderColor: colors.border,
    borderRadius: 12,
    borderWidth: 1,
    overflow: 'hidden',
  },
  photoThumbnail: {
    backgroundColor: colors.border,
    height: 82,
    width: 104,
  },
  photoHint: {
    color: colors.muted,
    fontSize: 11,
  },
  imageViewer: {
    alignItems: 'center',
    backgroundColor: 'rgba(8, 12, 10, 0.96)',
    justifyContent: 'center',
    zIndex: 2,
  },
  fullImage: {
    height: '82%',
    width: '100%',
  },
  viewerClose: {
    alignItems: 'center',
    backgroundColor: 'rgba(32, 41, 35, 0.82)',
    borderRadius: 20,
    height: 42,
    justifyContent: 'center',
    position: 'absolute',
    right: 20,
    top: 54,
    width: 42,
    zIndex: 3,
  },
  detailRow: {
    alignItems: 'center',
    borderTopColor: colors.border,
    borderTopWidth: 1,
    flexDirection: 'row',
    justifyContent: 'space-between',
    paddingVertical: 11,
  },
  detailLabel: {
    color: colors.muted,
    fontSize: 13,
  },
  detailValue: {
    color: colors.ink,
    fontSize: 13,
    fontWeight: '600',
  },
  condition: {
    backgroundColor: '#E8F1EB',
    borderRadius: 12,
    color: colors.greenDark,
    fontSize: 12,
    fontWeight: '700',
    overflow: 'hidden',
    paddingHorizontal: 10,
    paddingVertical: 5,
  },
  closeButton: {
    alignItems: 'center',
    backgroundColor: colors.green,
    borderRadius: 12,
    marginTop: 12,
    paddingVertical: 12,
  },
  closeButtonText: {
    color: colors.white,
    fontSize: 14,
    fontWeight: '700',
  },
});

export default MarketplaceListingInfoButton;
