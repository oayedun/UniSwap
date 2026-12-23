import { Text } from '@rneui/themed';
import { Image } from 'expo-image';
import React, { useState } from 'react';
import { Alert, Modal, Pressable, ScrollView, StyleSheet, TextInput, View } from 'react-native';

import ListingPhotoPicker from '../../components/ListingPhotoPicker';
import MarketplaceListingInfoButton from '../../components/MarketplaceListingInfoButton';
import MeetupDetailsCard from '../../components/MeetupDetailsCard';
import AppButton from '../../components/common/AppButton';
import ThemedSurface from '../../components/surfaces/ThemedSurface';
import { useCommerce } from '../../context/CommerceContext';
import { marketplaceCategories } from '../../data/marketplace';
import { spacing, typography } from '../../design-system';
import {
  type ListingCondition,
  type ListingReservation,
  type MarketplaceListing,
  type StudentGrade,
  listingConditions,
  studentGrades,
} from '../../types/marketplace';
import {
  getDefaultMeetupDate,
  getMeetupInputValues,
  parseMeetupDateTime,
} from '../../utils/meetupDate';

const colors = {
  border: '#E6EAE6',
  green: '#28634F',
  greenDark: '#1F4F40',
  ink: '#202923',
  muted: '#78817B',
  white: '#FFFFFF',
};

const Profile = ({ navigation }) => {
  const {
    favoriteListings,
    logout,
    markListingSold,
    myListings,
    reservations,
    reservedListings,
    updateListingDetails,
    updateMeetupDetails,
    updateStudentProfile,
    user,
  } = useCommerce();
  const [editingProfile, setEditingProfile] = useState(false);
  const [studentName, setStudentName] = useState(user?.name ?? '');
  const [studentGrade, setStudentGrade] = useState<StudentGrade>(user?.undergradGrade ?? 'Not set');
  const [profileError, setProfileError] = useState('');
  const [editingListing, setEditingListing] = useState<MarketplaceListing | null>(null);
  const [listingImages, setListingImages] = useState<string[]>([]);
  const [listingTitle, setListingTitle] = useState('');
  const [listingPrice, setListingPrice] = useState('');
  const [listingCategory, setListingCategory] = useState('');
  const [listingDescription, setListingDescription] = useState('');
  const [listingOwnedDuration, setListingOwnedDuration] = useState('');
  const [listingCondition, setListingCondition] = useState<ListingCondition>('Good');
  const [listingError, setListingError] = useState('');
  const [editingMeetup, setEditingMeetup] = useState<MarketplaceListing | null>(null);
  const [meetupDate, setMeetupDate] = useState('');
  const [meetupTime, setMeetupTime] = useState('');
  const [meetupLocation, setMeetupLocation] = useState('');
  const [meetupError, setMeetupError] = useState('');

  const openProfileEditor = () => {
    setStudentName(user?.name ?? '');
    setStudentGrade(user?.undergradGrade ?? 'Not set');
    setProfileError('');
    setEditingProfile(true);
  };

  const saveProfile = () => {
    if (!studentName.trim()) {
      setProfileError('Enter your name to save your profile.');
      return;
    }

    updateStudentProfile(studentName, studentGrade);
    setEditingProfile(false);
  };

  const openMeetupEditor = (listing: MarketplaceListing, reservation: ListingReservation) => {
    const dateValues = getMeetupInputValues(
      reservation.meetupAt ? new Date(reservation.meetupAt) : getDefaultMeetupDate()
    );
    setMeetupDate(dateValues.date);
    setMeetupTime(dateValues.time);
    setMeetupLocation(reservation.meetupLocation ?? '');
    setMeetupError('');
    setEditingMeetup(listing);
  };

  const saveMeetup = () => {
    const date = parseMeetupDateTime(meetupDate, meetupTime);
    if (!date) {
      setMeetupError('Enter a valid future date and time using the formats shown.');
      return;
    }
    if (!meetupLocation.trim()) {
      setMeetupError('Enter a meetup location.');
      return;
    }
    if (!editingMeetup) {
      return;
    }

    try {
      updateMeetupDetails(editingMeetup.id, date.getTime(), meetupLocation);
      setEditingMeetup(null);
    } catch (error) {
      setMeetupError(error instanceof Error ? error.message : 'Could not confirm the meetup.');
    }
  };

  const openListingEditor = (listing: MarketplaceListing) => {
    setListingTitle(listing.title);
    setListingPrice(String(listing.price));
    setListingImages([listing.image, ...(listing.additionalImages ?? [])]);
    setListingCategory(listing.category);
    setListingDescription(listing.description);
    setListingOwnedDuration(listing.ownedDuration);
    setListingCondition(listing.condition);
    setListingError('');
    setEditingListing(listing);
  };

  const saveListing = () => {
    const price = Number(listingPrice);
    if (
      !editingListing ||
      !listingTitle.trim() ||
      !listingDescription.trim() ||
      !listingOwnedDuration.trim() ||
      !listingPrice.trim() ||
      !Number.isFinite(price) ||
      price < 0
    ) {
      setListingError('Add an item name, valid price, description, and how long you’ve owned it.');
      return;
    }

    try {
      updateListingDetails(editingListing.id, {
        title: listingTitle.trim(),
        category: listingCategory,
        price,
        image: listingImages[0] ?? editingListing.image,
        additionalImages: listingImages.slice(1),
        description: listingDescription.trim(),
        ownedDuration: listingOwnedDuration.trim(),
        condition: listingCondition,
      });
      setEditingListing(null);
    } catch (error) {
      setListingError(error instanceof Error ? error.message : 'Could not update this listing.');
    }
  };

  const confirmMarkListingSold = (listing: MarketplaceListing) => {
    Alert.alert(
      'Mark item as sold?',
      `${listing.title} will no longer appear in the marketplace.`,
      [
        { text: 'Cancel', style: 'cancel' },
        {
          text: 'Mark as sold',
          onPress: () => {
            try {
              markListingSold(listing.id);
            } catch (error) {
              Alert.alert(
                'Could not update listing',
                error instanceof Error ? error.message : 'Please try again.'
              );
            }
          },
        },
      ]
    );
  };

  return (
    <>
      <ScrollView
        style={styles.scroll}
        contentContainerStyle={styles.container}
        keyboardShouldPersistTaps='handled'
      >
        <ThemedSurface style={styles.card}>
          <Text style={styles.name}>{user?.name ?? 'Shopper'}</Text>
          <Text h3>{user?.email ?? 'guest@example.com'}</Text>
          <Text style={styles.grade}>Undergrad year: {user?.undergradGrade ?? 'Not set'}</Text>
          <AppButton title='Edit student info' variant='outline' onPress={openProfileEditor} />
        </ThemedSurface>

        <ThemedSurface muted style={styles.stats}>
          <View>
            <Text style={styles.statValue}>{reservedListings.length}</Text>
            <Text h4>Bag items</Text>
          </View>
          <View>
            <Text style={styles.statValue}>{favoriteListings.length}</Text>
            <Text h4>Favorites</Text>
          </View>
        </ThemedSurface>

        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Items I&apos;m selling</Text>
          <Text style={styles.sectionSubtitle}>
            Edit unsold listings or mark items sold when they leave your inventory.
          </Text>
          {myListings.length ? (
            myListings.map((listing) => {
              const reservation = reservations.find((item) => item.listingId === listing.id);

              return (
                <ThemedSurface key={listing.id} style={styles.listingCard}>
                  <Image source={{ uri: listing.image }} contentFit='cover' style={styles.image} />
                  <View style={styles.listingContent}>
                    <View style={styles.listingHeading}>
                      <Text numberOfLines={2} style={styles.listingTitle}>
                        {listing.title}
                      </Text>
                      <MarketplaceListingInfoButton listing={listing} />
                    </View>
                    <Text style={styles.price}>${listing.price}</Text>
                    {listing.isSold && <Text style={styles.soldLabel}>Sold</Text>}
                    {reservation ? (
                      <View style={styles.buyerDetails}>
                        <Text style={styles.buyerLabel}>Reserved by</Text>
                        <Text style={styles.buyerName}>{reservation.buyerName}</Text>
                        <Text style={styles.buyerGrade}>
                          Undergrad year: {reservation.buyerGrade}
                        </Text>
                        <MeetupDetailsCard
                          listingTitle={listing.title}
                          meetupAt={reservation.meetupAt}
                          location={reservation.meetupLocation}
                          pendingMessage='Set a time and location so the buyer knows where to meet.'
                        />
                        <Pressable
                          accessibilityRole='button'
                          onPress={() => openMeetupEditor(listing, reservation)}
                          style={styles.chatButton}
                        >
                          <Text style={styles.chatButtonText}>
                            {reservation.meetupAt ? 'Update meetup details' : 'Confirm meetup'}
                          </Text>
                        </Pressable>
                        <Pressable
                          accessibilityRole='button'
                          onPress={() => navigation.navigate('Chat', { listingId: listing.id })}
                          style={styles.chatButton}
                        >
                          <Text style={styles.chatButtonText}>
                            Chat with {reservation.buyerName}
                          </Text>
                        </Pressable>
                      </View>
                    ) : !listing.isSold ? (
                      <Text style={styles.available}>Available</Text>
                    ) : null}
                    {!listing.isSold && (
                      <View style={styles.sellerActions}>
                        <Pressable
                          accessibilityLabel={`Edit ${listing.title}`}
                          accessibilityRole='button'
                          onPress={() => openListingEditor(listing)}
                          style={styles.editListingButton}
                        >
                          <Text style={styles.editListingButtonText}>Edit</Text>
                        </Pressable>
                        <Pressable
                          accessibilityLabel={`Mark ${listing.title} as sold`}
                          accessibilityRole='button'
                          onPress={() => confirmMarkListingSold(listing)}
                          style={styles.markSoldButton}
                        >
                          <Text style={styles.markSoldButtonText}>Mark as sold</Text>
                        </Pressable>
                      </View>
                    )}
                  </View>
                </ThemedSurface>
              );
            })
          ) : (
            <ThemedSurface muted style={styles.emptyState}>
              <Text style={styles.emptyTitle}>No listings yet</Text>
              <Text style={styles.sectionSubtitle}>Items you list on Home will appear here.</Text>
            </ThemedSurface>
          )}
        </View>

        <AppButton
          title='Settings'
          variant='outline'
          onPress={() => navigation.navigate('Settings')}
        />
        <AppButton title='Sign out' onPress={logout} />
      </ScrollView>

      <Modal
        animationType='slide'
        onRequestClose={() => setEditingListing(null)}
        transparent
        visible={editingListing !== null}
      >
        <View style={styles.modalBackdrop}>
          <ScrollView
            contentContainerStyle={styles.editListingModalContent}
            style={styles.editListingModalScroll}
          >
            <View style={styles.modalCard}>
              <Text style={styles.modalTitle}>Edit listing</Text>
              <Text style={styles.inputLabel}>Item name</Text>
              <TextInput
                accessibilityLabel='Listing name'
                onChangeText={setListingTitle}
                placeholder='Item name'
                style={styles.input}
                value={listingTitle}
              />
              <Text style={styles.inputLabel}>Price</Text>
              <TextInput
                accessibilityLabel='Listing price'
                keyboardType='decimal-pad'
                onChangeText={setListingPrice}
                placeholder='0.00'
                style={styles.input}
                value={listingPrice}
              />
              <Text style={styles.inputLabel}>Category</Text>
              <View style={styles.gradeOptions}>
                {marketplaceCategories.slice(1).map((category) => (
                  <Pressable
                    accessibilityRole='button'
                    accessibilityState={{ selected: category === listingCategory }}
                    key={category}
                    onPress={() => setListingCategory(category)}
                    style={[
                      styles.gradeOption,
                      category === listingCategory && styles.selectedGrade,
                    ]}
                  >
                    <Text
                      style={[
                        styles.gradeOptionText,
                        category === listingCategory && styles.selectedGradeText,
                      ]}
                    >
                      {category}
                    </Text>
                  </Pressable>
                ))}
              </View>
              <Text style={styles.inputLabel}>Item photos</Text>
              <ListingPhotoPicker images={listingImages} onChange={setListingImages} />
              <Text style={styles.inputLabel}>Description</Text>
              <TextInput
                accessibilityLabel='Listing description'
                multiline
                onChangeText={setListingDescription}
                placeholder='Describe the item and its condition.'
                style={[styles.input, styles.descriptionInput]}
                textAlignVertical='top'
                value={listingDescription}
              />
              <Text style={styles.inputLabel}>How long have you had it?</Text>
              <TextInput
                accessibilityLabel='How long you have owned the item'
                onChangeText={setListingOwnedDuration}
                placeholder='e.g. 8 months'
                style={styles.input}
                value={listingOwnedDuration}
              />
              <Text style={styles.inputLabel}>Condition</Text>
              <View style={styles.gradeOptions}>
                {listingConditions.map((condition) => (
                  <Pressable
                    accessibilityRole='button'
                    accessibilityState={{ selected: condition === listingCondition }}
                    key={condition}
                    onPress={() => setListingCondition(condition)}
                    style={[
                      styles.gradeOption,
                      condition === listingCondition && styles.selectedGrade,
                    ]}
                  >
                    <Text
                      style={[
                        styles.gradeOptionText,
                        condition === listingCondition && styles.selectedGradeText,
                      ]}
                    >
                      {condition}
                    </Text>
                  </Pressable>
                ))}
              </View>
              {listingError ? <Text style={styles.error}>{listingError}</Text> : null}
              <View style={styles.modalActions}>
                <AppButton
                  title='Cancel'
                  variant='outline'
                  onPress={() => setEditingListing(null)}
                />
                <AppButton title='Save changes' onPress={saveListing} />
              </View>
            </View>
          </ScrollView>
        </View>
      </Modal>

      <Modal
        animationType='fade'
        onRequestClose={() => setEditingProfile(false)}
        transparent
        visible={editingProfile}
      >
        <View style={styles.modalBackdrop}>
          <View style={styles.modalCard}>
            <Text style={styles.modalTitle}>Student info</Text>
            <Text style={styles.inputLabel}>Name</Text>
            <TextInput
              accessibilityLabel='Student name'
              onChangeText={setStudentName}
              placeholder='Your name'
              style={styles.input}
              value={studentName}
            />
            <Text style={styles.inputLabel}>Undergrad year</Text>
            <View style={styles.gradeOptions}>
              {studentGrades.map((grade) => (
                <Pressable
                  accessibilityRole='button'
                  accessibilityState={{ selected: grade === studentGrade }}
                  key={grade}
                  onPress={() => setStudentGrade(grade)}
                  style={[styles.gradeOption, grade === studentGrade && styles.selectedGrade]}
                >
                  <Text
                    style={[
                      styles.gradeOptionText,
                      grade === studentGrade && styles.selectedGradeText,
                    ]}
                  >
                    {grade}
                  </Text>
                </Pressable>
              ))}
            </View>
            {profileError ? <Text style={styles.error}>{profileError}</Text> : null}
            <View style={styles.modalActions}>
              <AppButton
                title='Cancel'
                variant='outline'
                onPress={() => setEditingProfile(false)}
              />
              <AppButton title='Save' onPress={saveProfile} />
            </View>
          </View>
        </View>
      </Modal>

      <Modal
        animationType='slide'
        onRequestClose={() => setEditingMeetup(null)}
        transparent
        visible={editingMeetup !== null}
      >
        <View style={styles.modalBackdrop}>
          <View style={styles.modalCard}>
            <Text style={styles.modalTitle}>Confirm meetup details</Text>
            <Text style={styles.sectionSubtitle}>
              The buyer will see these details in their bag.
            </Text>
            <Text style={styles.inputLabel}>Date (YYYY-MM-DD)</Text>
            <TextInput
              accessibilityLabel='Meetup date'
              autoCapitalize='none'
              keyboardType='numbers-and-punctuation'
              onChangeText={setMeetupDate}
              placeholder='2026-12-25'
              style={styles.input}
              value={meetupDate}
            />
            <Text style={styles.inputLabel}>Time (24-hour, HH:MM)</Text>
            <TextInput
              accessibilityLabel='Meetup time'
              autoCapitalize='none'
              keyboardType='numbers-and-punctuation'
              onChangeText={setMeetupTime}
              placeholder='17:30'
              style={styles.input}
              value={meetupTime}
            />
            <Text style={styles.inputLabel}>Meetup location</Text>
            <TextInput
              accessibilityLabel='Meetup location'
              onChangeText={setMeetupLocation}
              placeholder='Campus library, north entrance'
              style={styles.input}
              value={meetupLocation}
            />
            {meetupError ? <Text style={styles.error}>{meetupError}</Text> : null}
            <View style={styles.modalActions}>
              <AppButton title='Cancel' variant='outline' onPress={() => setEditingMeetup(null)} />
              <AppButton title='Confirm meetup' onPress={saveMeetup} />
            </View>
          </View>
        </View>
      </Modal>
    </>
  );
};

const styles = StyleSheet.create({
  available: {
    color: colors.greenDark,
    fontSize: 12,
    fontWeight: '700',
    marginTop: 8,
  },
  buyerDetails: {
    backgroundColor: '#F3F7F4',
    borderRadius: 12,
    gap: 3,
    marginTop: 10,
    padding: 11,
  },
  buyerGrade: {
    color: colors.muted,
    fontSize: 12,
  },
  buyerLabel: {
    color: colors.muted,
    fontSize: 11,
    fontWeight: '600',
  },
  buyerName: {
    color: colors.ink,
    fontSize: 14,
    fontWeight: '700',
  },
  card: {
    gap: spacing.xs,
    padding: spacing.xl,
  },
  chatButton: {
    alignItems: 'center',
    alignSelf: 'flex-start',
    backgroundColor: colors.green,
    borderRadius: 10,
    marginTop: 8,
    paddingHorizontal: 12,
    paddingVertical: 8,
  },
  chatButtonText: {
    color: colors.white,
    fontSize: 12,
    fontWeight: '700',
  },
  descriptionInput: {
    minHeight: 92,
  },
  container: {
    gap: spacing.lg,
    padding: spacing.xl,
    paddingTop: 64,
    paddingBottom: 40,
  },
  emptyState: {
    gap: spacing.xs,
    padding: spacing.lg,
  },
  emptyTitle: {
    color: colors.ink,
    fontSize: 15,
    fontWeight: '700',
  },
  editListingButton: {
    alignItems: 'center',
    borderColor: colors.green,
    borderRadius: 10,
    borderWidth: 1,
    justifyContent: 'center',
    marginTop: 9,
    paddingHorizontal: 13,
    paddingVertical: 8,
  },
  editListingButtonText: {
    color: colors.green,
    fontSize: 12,
    fontWeight: '700',
  },
  editListingModalContent: {
    flexGrow: 1,
    justifyContent: 'center',
  },
  editListingModalScroll: {
    maxHeight: '90%',
    width: '100%',
  },
  error: {
    color: '#A32D2D',
    fontSize: 12,
  },
  grade: {
    color: colors.muted,
    fontSize: 14,
    marginTop: 2,
  },
  gradeOption: {
    borderColor: colors.border,
    borderRadius: 18,
    borderWidth: 1,
    paddingHorizontal: 11,
    paddingVertical: 8,
  },
  gradeOptionText: {
    color: colors.ink,
    fontSize: 12,
  },
  gradeOptions: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 8,
    marginBottom: 6,
  },
  image: {
    backgroundColor: colors.border,
    borderRadius: 12,
    height: 92,
    width: 92,
  },
  input: {
    borderColor: colors.border,
    borderRadius: 11,
    borderWidth: 1,
    color: colors.ink,
    fontSize: 14,
    paddingHorizontal: 12,
    paddingVertical: 10,
  },
  inputLabel: {
    color: colors.ink,
    fontSize: 13,
    fontWeight: '700',
    marginBottom: -4,
  },
  listingCard: {
    flexDirection: 'row',
    gap: 12,
    padding: 12,
  },
  listingContent: {
    flex: 1,
    minWidth: 0,
  },
  listingHeading: {
    alignItems: 'flex-start',
    flexDirection: 'row',
    gap: 4,
    justifyContent: 'space-between',
  },
  listingTitle: {
    color: colors.ink,
    flex: 1,
    fontSize: 15,
    fontWeight: '700',
    lineHeight: 20,
  },
  modalActions: {
    flexDirection: 'row',
    gap: 10,
    justifyContent: 'flex-end',
    marginTop: 8,
  },
  modalBackdrop: {
    alignItems: 'center',
    backgroundColor: 'rgba(0, 0, 0, 0.4)',
    flex: 1,
    justifyContent: 'center',
    padding: 20,
  },
  modalCard: {
    backgroundColor: colors.white,
    borderRadius: 20,
    gap: 12,
    maxWidth: 440,
    padding: 22,
    width: '100%',
  },
  modalTitle: {
    color: colors.ink,
    fontSize: 20,
    fontWeight: '800',
  },
  markSoldButton: {
    alignItems: 'center',
    backgroundColor: colors.green,
    borderRadius: 10,
    justifyContent: 'center',
    marginTop: 9,
    paddingHorizontal: 13,
    paddingVertical: 8,
  },
  markSoldButtonText: {
    color: colors.white,
    fontSize: 12,
    fontWeight: '700',
  },
  name: {
    ...typography.title,
  },
  price: {
    color: colors.greenDark,
    fontSize: 15,
    fontWeight: '800',
    marginTop: 4,
  },
  scroll: {
    flex: 1,
  },
  section: {
    gap: 10,
  },
  sectionSubtitle: {
    color: colors.muted,
    fontSize: 13,
    lineHeight: 19,
  },
  sectionTitle: {
    color: colors.ink,
    fontSize: 20,
    fontWeight: '800',
  },
  sellerActions: {
    alignItems: 'center',
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 8,
  },
  selectedGrade: {
    backgroundColor: colors.green,
    borderColor: colors.green,
  },
  selectedGradeText: {
    color: colors.white,
    fontWeight: '700',
  },
  soldLabel: {
    color: colors.muted,
    fontSize: 12,
    fontWeight: '700',
    marginTop: 8,
  },
  statValue: {
    ...typography.title,
    textAlign: 'center',
  },
  stats: {
    flexDirection: 'row',
    justifyContent: 'space-around',
    padding: spacing.xl,
  },
});

export default Profile;
