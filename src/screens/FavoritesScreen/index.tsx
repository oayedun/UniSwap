import { Image } from 'expo-image';
import React from 'react';
import { Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import MarketplaceListingInfoButton from '../../components/MarketplaceListingInfoButton';
import AppIcon from '../../components/common/AppIcon';
import GlassSurface from '../../components/surfaces/GlassSurface';
import { useCommerce } from '../../context/CommerceContext';

const colors = {
  background: '#F1F7F3',
  border: '#E6EAE6',
  green: '#28634F',
  ink: '#202923',
  muted: '#78817B',
  white: '#FFFFFF',
};

const FavoritesScreen = () => {
  const { favoriteListings, toggleListingFavorite } = useCommerce();

  return (
    <ScrollView style={styles.container} contentContainerStyle={styles.content}>
      <View>
        <Text style={styles.subtitle}>Furniture you’ve saved for later.</Text>
      </View>
      {favoriteListings.length ? (
        favoriteListings.map((listing) => (
          <GlassSurface
            key={listing.id}
            contentStyle={styles.listingCard}
            surfaceRole='card'
            style={styles.glassCard}
          >
            <Image source={{ uri: listing.image }} contentFit='cover' style={styles.image} />
            <View style={styles.listingInfo}>
              <Text numberOfLines={1} style={styles.listingTitle}>
                {listing.title}
              </Text>
              <Text style={styles.listingMeta}>
                {listing.campus} · {listing.distance} mi
              </Text>
              <Text style={styles.price}>${listing.price}</Text>
            </View>
            <View style={styles.actions}>
              <MarketplaceListingInfoButton listing={listing} />
              <Pressable
                accessibilityLabel={`Remove ${listing.title} from favorites`}
                accessibilityRole='button'
                onPress={() => toggleListingFavorite(listing)}
                style={styles.removeButton}
              >
                <AppIcon name='favorite' size={22} color={colors.green} />
              </Pressable>
            </View>
          </GlassSurface>
        ))
      ) : (
        <GlassSurface surfaceRole='card' style={styles.emptyState}>
          <AppIcon name='favorite-border' size={38} color={colors.green} />
          <Text style={styles.emptyTitle}>No saved finds yet</Text>
          <Text style={styles.emptyMessage}>
            Tap the heart on a furniture listing to keep it here.
          </Text>
        </GlassSurface>
      )}
    </ScrollView>
  );
};

const styles = StyleSheet.create({
  container: {
    backgroundColor: colors.background,
    flex: 1,
  },
  content: {
    gap: 14,
    padding: 18,
    paddingTop: 64,
    paddingBottom: 36,
  },
  subtitle: {
    color: colors.muted,
    fontSize: 14,
    marginTop: 4,
  },
  listingCard: {
    alignItems: 'center',
    borderRadius: 16,
    flexDirection: 'row',
    gap: 12,
    padding: 10,
  },
  glassCard: {
    borderRadius: 16,
  },
  image: {
    backgroundColor: colors.border,
    borderRadius: 11,
    height: 92,
    width: 92,
  },
  listingInfo: {
    flex: 1,
    gap: 5,
  },
  listingTitle: {
    color: colors.ink,
    fontSize: 15,
    fontWeight: '700',
  },
  listingMeta: {
    color: colors.muted,
    fontSize: 12,
  },
  price: {
    color: colors.green,
    fontSize: 16,
    fontWeight: '800',
  },
  removeButton: {
    alignItems: 'center',
    height: 40,
    justifyContent: 'center',
    width: 36,
  },
  actions: {
    alignItems: 'center',
    flexDirection: 'row',
    gap: 5,
  },
  emptyState: {
    alignItems: 'center',
    borderRadius: 18,
    gap: 10,
    marginTop: 24,
    paddingHorizontal: 26,
    paddingVertical: 36,
  },
  emptyTitle: {
    color: colors.ink,
    fontSize: 17,
    fontWeight: '700',
  },
  emptyMessage: {
    color: colors.muted,
    fontSize: 13,
    lineHeight: 19,
    textAlign: 'center',
  },
});

export default FavoritesScreen;
