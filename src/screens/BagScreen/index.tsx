import { Image } from 'expo-image';
import React from 'react';
import { Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import MarketplaceListingInfoButton from '../../components/MarketplaceListingInfoButton';
import MeetupDetailsCard from '../../components/MeetupDetailsCard';
import AppIcon from '../../components/common/AppIcon';
import GlassSurface from '../../components/surfaces/GlassSurface';
import { useCommerce } from '../../context/CommerceContext';

const colors = {
  background: '#F1F7F3',
  border: '#E6EAE6',
  green: '#28634F',
  greenDark: '#1F4F40',
  ink: '#202923',
  muted: '#78817B',
  white: '#FFFFFF',
};

const BagScreen = ({ navigation }) => {
  const { reservations, reservedListings, removeReservedListing } = useCommerce();
  const reservedTotal = reservedListings.reduce((total, listing) => total + listing.price, 0);

  return (
    <ScrollView style={styles.container} contentContainerStyle={styles.content}>
      <View>
        <Text style={styles.subtitle}>
          {reservedListings.length
            ? `${reservedListings.length} item${reservedListings.length === 1 ? '' : 's'} reserved`
            : 'Items you reserve will show up here.'}
        </Text>
      </View>

      {reservedListings.length ? (
        <>
          {reservedListings.map((listing) => {
            const reservation = reservations.find((item) => item.listingId === listing.id);

            return (
              <View key={listing.id} style={styles.reservedItem}>
                <GlassSurface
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
                    <Text style={styles.listingMeta}>{listing.pickup}</Text>
                    <Text style={styles.price}>${listing.price}</Text>
                  </View>
                  <View style={styles.actions}>
                    <MarketplaceListingInfoButton listing={listing} />
                    <Pressable
                      accessibilityLabel={`Remove ${listing.title} from your bag`}
                      accessibilityRole='button'
                      onPress={() => removeReservedListing(listing.id)}
                      style={styles.removeButton}
                    >
                      <AppIcon name='close' size={19} color={colors.muted} />
                    </Pressable>
                  </View>
                </GlassSurface>
                <MeetupDetailsCard
                  listingTitle={listing.title}
                  meetupAt={reservation?.meetupAt}
                  location={reservation?.meetupLocation}
                />
                <Pressable
                  accessibilityLabel={`Chat with the seller of ${listing.title}`}
                  accessibilityRole='button'
                  onPress={() => navigation.navigate('Chat', { listingId: listing.id })}
                  style={styles.chatButton}
                >
                  <Text style={styles.chatButtonText}>Message seller</Text>
                </Pressable>
              </View>
            );
          })}
          <View style={styles.totalRow}>
            <Text style={styles.totalLabel}>Reserved total</Text>
            <Text style={styles.totalPrice}>${reservedTotal.toFixed(2)}</Text>
          </View>
          <View style={styles.note}>
            <AppIcon name='info-outline' size={18} color={colors.green} />
            <Text style={styles.noteText}>
              Reserving holds your place in this demo. The seller will confirm a meetup time and
              location here; arrange payment directly with them.
            </Text>
          </View>
        </>
      ) : (
        <GlassSurface surfaceRole='card' style={styles.emptyState}>
          <AppIcon name='shopping-bag' size={38} color={colors.green} />
          <Text style={styles.emptyTitle}>Your bag is empty</Text>
          <Text style={styles.emptyMessage}>
            Browse furniture on Home and tap Reserve to add an item here.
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
  reservedItem: {
    gap: 8,
  },
  image: {
    backgroundColor: colors.border,
    borderRadius: 11,
    height: 92,
    width: 92,
  },
  listingInfo: {
    flex: 1,
    gap: 4,
  },
  listingTitle: {
    color: colors.ink,
    fontSize: 15,
    fontWeight: '700',
  },
  listingMeta: {
    color: colors.muted,
    fontSize: 11,
  },
  price: {
    color: colors.greenDark,
    fontSize: 16,
    fontWeight: '800',
    marginTop: 2,
  },
  removeButton: {
    alignItems: 'center',
    height: 36,
    justifyContent: 'center',
    width: 32,
  },
  actions: {
    alignItems: 'center',
    flexDirection: 'row',
    gap: 5,
  },
  chatButton: {
    alignItems: 'center',
    alignSelf: 'flex-end',
    backgroundColor: '#E8F1EB',
    borderRadius: 10,
    paddingHorizontal: 13,
    paddingVertical: 8,
  },
  chatButtonText: {
    color: colors.greenDark,
    fontSize: 12,
    fontWeight: '700',
  },
  totalRow: {
    alignItems: 'center',
    borderTopColor: colors.border,
    borderTopWidth: 1,
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginTop: 4,
    paddingTop: 16,
  },
  totalLabel: {
    color: colors.ink,
    fontSize: 15,
    fontWeight: '700',
  },
  totalPrice: {
    color: colors.greenDark,
    fontSize: 21,
    fontWeight: '800',
  },
  note: {
    alignItems: 'center',
    backgroundColor: '#E8F1EB',
    borderRadius: 13,
    flexDirection: 'row',
    gap: 9,
    padding: 13,
  },
  noteText: {
    color: colors.greenDark,
    flex: 1,
    fontSize: 12,
    lineHeight: 17,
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

export default BagScreen;
