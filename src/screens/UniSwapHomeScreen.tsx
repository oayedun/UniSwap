import { Image } from 'expo-image';
import { StatusBar } from 'expo-status-bar';
import React, { useEffect, useMemo, useRef, useState } from 'react';
import {
  Animated,
  Easing,
  Modal,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  View,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import ListingPhotoPicker from '../components/ListingPhotoPicker';
import MarketplaceListingInfoButton from '../components/MarketplaceListingInfoButton';
import AppIcon from '../components/common/AppIcon';
import GlassSurface from '../components/surfaces/GlassSurface';
import { useCommerce } from '../context/CommerceContext';
import { marketplaceCategories } from '../data/marketplace';
import {
  type NearbySchool,
  demoNearbySchools,
  searchNearbySchools,
} from '../services/nearbySchools';
import { type ListingCondition, listingConditions } from '../types/marketplace';

const UniSwapHomeScreen = () => {
  const [activeCategory, setActiveCategory] = useState('All');
  const [searchText, setSearchText] = useState('');
  const [distanceLimit, setDistanceLimit] = useState(10);
  const [showDistanceOptions, setShowDistanceOptions] = useState(false);
  const [campusSearchVisible, setCampusSearchVisible] = useState(false);
  const [selectedCampus, setSelectedCampus] = useState<string | null>(null);
  const [schoolQuery, setSchoolQuery] = useState('');
  const [radiusInput, setRadiusInput] = useState('10');
  const [nearbySchools, setNearbySchools] = useState<NearbySchool[]>([]);
  const [isSearchingSchools, setIsSearchingSchools] = useState(false);
  const [campusSearchError, setCampusSearchError] = useState('');
  const campusBackdropOpacity = useRef(new Animated.Value(0)).current;
  const campusPanelTranslateY = useRef(new Animated.Value(128)).current;
  const [isCreateListingVisible, setIsCreateListingVisible] = useState(false);
  const [newListingTitle, setNewListingTitle] = useState('');
  const [newListingPrice, setNewListingPrice] = useState('');
  const [newListingImages, setNewListingImages] = useState<string[]>([]);
  const [newListingDescription, setNewListingDescription] = useState('');
  const [newListingOwnedDuration, setNewListingOwnedDuration] = useState('');
  const [newListingCategory, setNewListingCategory] = useState('Seating');
  const [newListingCondition, setNewListingCondition] = useState<ListingCondition>('Good');
  const [formError, setFormError] = useState('');
  const {
    addListing,
    isListingFavorite,
    isListingReserved,
    listings,
    reserveListing,
    toggleListingFavorite,
    user,
  } = useCommerce();

  const visibleListings = useMemo(() => {
    const query = searchText.trim().toLowerCase();
    return listings.filter((listing) => {
      if (listing.isSold) {
        return false;
      }
      const matchesCategory = activeCategory === 'All' || listing.category === activeCategory;
      const matchesCampus =
        !selectedCampus || listing.campus.toLowerCase() === selectedCampus.toLowerCase();
      const matchesSearch =
        !query ||
        `${listing.title} ${listing.category} ${listing.campus}`.toLowerCase().includes(query);
      return matchesCampus && matchesCategory && matchesSearch && listing.distance <= distanceLimit;
    });
  }, [activeCategory, distanceLimit, listings, searchText, selectedCampus]);

  const openCampusSearch = () => {
    setRadiusInput(String(distanceLimit));
    setCampusSearchError('');
    campusBackdropOpacity.setValue(0);
    campusPanelTranslateY.setValue(128);
    setCampusSearchVisible(true);
  };

  const closeCampusSearch = () => {
    Animated.parallel([
      Animated.timing(campusBackdropOpacity, {
        toValue: 0,
        duration: 240,
        easing: Easing.in(Easing.quad),
        useNativeDriver: true,
      }),
      Animated.timing(campusPanelTranslateY, {
        toValue: 128,
        duration: 280,
        easing: Easing.in(Easing.cubic),
        useNativeDriver: true,
      }),
    ]).start(({ finished }) => {
      if (finished) {
        setCampusSearchVisible(false);
      }
    });
  };

  useEffect(() => {
    if (!campusSearchVisible) {
      return;
    }

    Animated.parallel([
      Animated.timing(campusBackdropOpacity, {
        toValue: 1,
        duration: 260,
        easing: Easing.out(Easing.quad),
        useNativeDriver: true,
      }),
      Animated.timing(campusPanelTranslateY, {
        toValue: 0,
        duration: 440,
        easing: Easing.out(Easing.cubic),
        useNativeDriver: true,
      }),
    ]).start();
  }, [campusBackdropOpacity, campusPanelTranslateY, campusSearchVisible]);

  const getRadiusValue = () => {
    const radius = Number(radiusInput);
    if (!Number.isFinite(radius) || radius < 1 || radius > 100) {
      setCampusSearchError('Enter a radius between 1 and 100 miles.');
      return null;
    }
    return radius;
  };

  const selectCampus = (campusName: string | null) => {
    const radius = getRadiusValue();
    if (radius === null) {
      return;
    }
    setSelectedCampus(campusName);
    setDistanceLimit(radius);
    closeCampusSearch();
  };

  const findNearbySchools = async () => {
    const radius = getRadiusValue();
    if (radius === null) {
      return;
    }

    setIsSearchingSchools(true);
    setCampusSearchError('');
    setNearbySchools([]);
    try {
      const results = await searchNearbySchools(schoolQuery, radius);
      setNearbySchools(results);
      if (!results.length) {
        setCampusSearchError('No colleges or universities found within this radius.');
      }
    } catch (error) {
      setCampusSearchError(
        error instanceof Error ? error.message : 'Could not search nearby schools.'
      );
    } finally {
      setIsSearchingSchools(false);
    }
  };

  const publishListing = () => {
    const price = Number(newListingPrice);
    if (
      !newListingTitle.trim() ||
      !newListingDescription.trim() ||
      !newListingOwnedDuration.trim() ||
      !newListingPrice.trim() ||
      !Number.isFinite(price) ||
      price < 0
    ) {
      setFormError('Add an item name, valid price, description, and how long you’ve owned it.');
      return;
    }

    addListing({
      id: `student-listing-${Date.now()}`,
      title: newListingTitle.trim(),
      category: newListingCategory,
      price,
      image:
        newListingImages[0] ??
        listings.find((listing) => listing.category === newListingCategory)?.image ??
        listings[0]?.image ??
        '',
      additionalImages: newListingImages.slice(1),
      description: newListingDescription.trim(),
      ownedDuration: newListingOwnedDuration.trim(),
      condition: newListingCondition,
      seller: 'You',
      campus: selectedCampus ?? 'Your campus',
      distance: 0,
      pickup: 'Campus meetup',
    });
    setActiveCategory('All');
    setSearchText('');
    setNewListingTitle('');
    setNewListingPrice('');
    setNewListingImages([]);
    setNewListingDescription('');
    setNewListingOwnedDuration('');
    setNewListingCategory('Seating');
    setNewListingCondition('Good');
    setFormError('');
    setIsCreateListingVisible(false);
  };

  return (
    <SafeAreaView style={styles.safeArea} edges={['top']}>
      <StatusBar style='dark' />
      <ScrollView contentContainerStyle={styles.content} showsVerticalScrollIndicator={false}>
        <View style={styles.topBar}>
          <View>
            <Text style={styles.wordmark}>UniSwap</Text>
            <Pressable
              accessibilityRole='button'
              accessibilityLabel='Search and choose a nearby campus'
              onPress={openCampusSearch}
              style={styles.campusButton}
            >
              <AppIcon name='school' size={15} color={colors.green} />
              <Text numberOfLines={1} style={styles.campusText}>
                {selectedCampus ?? 'Your campus'}
              </Text>
              <AppIcon name='keyboard-arrow-down' size={17} color={colors.green} />
            </Pressable>
          </View>
          <Pressable
            accessibilityLabel='Create a listing'
            accessibilityRole='button'
            onPress={() => setIsCreateListingVisible(true)}
            style={styles.createButton}
          >
            <AppIcon name='add' size={20} color={colors.white} />
            <Text style={styles.createButtonText}>List item</Text>
          </Pressable>
        </View>

        <View style={styles.hero}>
          <Image
            source={{
              uri: 'https://images.unsplash.com/photo-1494438639946-1ebd1d20bf85?auto=format&fit=crop&w=1200&q=85',
            }}
            contentFit='cover'
            style={styles.heroImage}
          />
          <View style={styles.heroScrim} />
          <View style={styles.heroCopy}>
            <Text style={styles.heroEyebrow}>BUY · SELL · SWAP</Text>
            <Text style={styles.heroTitle}>Make room{'\n'}for what’s next.</Text>
            <Text style={styles.heroSubtitle}>Good finds. Close by. Made for campus life.</Text>
          </View>
        </View>

        <GlassSurface elevated={false} surfaceRole='control' style={styles.searchBox}>
          <AppIcon name='search' size={21} color={colors.muted} />
          <TextInput
            accessibilityLabel='Search furniture'
            onChangeText={setSearchText}
            placeholder='Search furniture near you'
            placeholderTextColor={colors.muted}
            returnKeyType='search'
            style={styles.searchInput}
            value={searchText}
          />
          <Pressable
            accessibilityLabel='Choose search distance'
            accessibilityRole='button'
            onPress={() => setShowDistanceOptions((showing) => !showing)}
            style={styles.distanceButton}
          >
            <AppIcon name='near-me' size={15} color={colors.green} />
            <Text style={styles.distanceText}>{distanceLimit} mi</Text>
          </Pressable>
        </GlassSurface>
        {showDistanceOptions && (
          <View style={styles.distanceOptions}>
            {[5, 10, 25].map((distance) => (
              <Pressable
                accessibilityRole='button'
                accessibilityState={{ selected: distanceLimit === distance }}
                key={distance}
                onPress={() => {
                  setDistanceLimit(distance);
                  setShowDistanceOptions(false);
                }}
                style={[
                  styles.distanceOption,
                  distanceLimit === distance && styles.distanceOptionActive,
                ]}
              >
                <Text
                  style={[
                    styles.distanceOptionText,
                    distanceLimit === distance && styles.distanceOptionTextActive,
                  ]}
                >
                  Within {distance} mi
                </Text>
              </Pressable>
            ))}
          </View>
        )}

        <ScrollView
          contentContainerStyle={styles.categoryList}
          horizontal
          showsHorizontalScrollIndicator={false}
        >
          {marketplaceCategories.map((category) => {
            const isActive = activeCategory === category;
            return (
              <Pressable
                accessibilityRole='button'
                accessibilityState={{ selected: isActive }}
                key={category}
                onPress={() => setActiveCategory(category)}
                style={[styles.categoryChip, isActive && styles.categoryChipActive]}
              >
                <Text style={[styles.categoryText, isActive && styles.categoryTextActive]}>
                  {category}
                </Text>
              </Pressable>
            );
          })}
        </ScrollView>

        <View style={styles.sectionHeader}>
          <View>
            <Text style={styles.sectionTitle}>Around campus</Text>
            <Text style={styles.sectionSubtitle}>Pre-loved pieces, ready for a new room.</Text>
          </View>
          <AppIcon name='tune' size={22} color={colors.ink} />
        </View>

        <View style={styles.listingGrid}>
          {visibleListings.map((listing) => {
            const isSaved = isListingFavorite(listing.id);
            const isReserved = isListingReserved(listing.id);
            const isOwnListing = listing.ownerEmail === user?.email;
            return (
              <GlassSurface
                key={listing.id}
                contentStyle={styles.listingCardContent}
                surfaceRole='card'
                style={styles.listingCard}
              >
                <View>
                  <View style={styles.listingImageWrap}>
                    <Image
                      source={{ uri: listing.image }}
                      contentFit='cover'
                      transition={180}
                      style={styles.listingImage}
                    />
                    {listing.acceptsTrades && (
                      <View style={styles.tradeBadge}>
                        <Text style={styles.tradeBadgeText}>SWAP OK</Text>
                      </View>
                    )}
                  </View>
                  <View style={styles.listingInfo}>
                    <Text numberOfLines={1} style={styles.listingTitle}>
                      {listing.title}
                    </Text>
                    <Text style={styles.listingMeta}>
                      {listing.campus} · {listing.distance} mi
                    </Text>
                    <View style={styles.priceRow}>
                      <Text style={styles.price}>${listing.price}</Text>
                      <Text style={styles.pickup}>{listing.pickup}</Text>
                    </View>
                    {listing.soldBy && (
                      <Text style={styles.soldBy}>Move-out deadline · {listing.soldBy}</Text>
                    )}
                  </View>
                </View>
                <Pressable
                  accessibilityLabel={
                    isReserved
                      ? `${listing.title} is reserved`
                      : isOwnListing
                        ? `${listing.title} is your listing`
                        : `Reserve ${listing.title}`
                  }
                  accessibilityRole='button'
                  disabled={isReserved || isOwnListing}
                  onPress={() => reserveListing(listing)}
                  style={[
                    styles.reserveButton,
                    (isReserved || isOwnListing) && styles.reservedButton,
                  ]}
                >
                  <Text
                    style={[
                      styles.reserveButtonText,
                      (isReserved || isOwnListing) && styles.reservedButtonText,
                    ]}
                  >
                    {isReserved ? 'Reserved' : isOwnListing ? 'Your listing' : 'Reserve'}
                  </Text>
                </Pressable>
                <Pressable
                  accessibilityLabel={isSaved ? 'Remove saved listing' : 'Save listing'}
                  accessibilityRole='button'
                  onPress={() => toggleListingFavorite(listing)}
                  style={styles.saveButton}
                >
                  <AppIcon
                    name={isSaved ? 'favorite' : 'favorite-border'}
                    size={19}
                    color={isSaved ? colors.green : colors.ink}
                  />
                </Pressable>
                <MarketplaceListingInfoButton listing={listing} overlay />
              </GlassSurface>
            );
          })}
        </View>
        {visibleListings.length === 0 && (
          <View style={styles.emptyState}>
            <Text style={styles.emptyTitle}>No finds in this radius yet</Text>
            <Text style={styles.emptyMessage}>Try another category, search, or distance.</Text>
          </View>
        )}

        <View style={styles.reuseNote}>
          <AppIcon name='eco' size={19} color={colors.green} />
          <Text style={styles.reuseText}>Give good furniture another year of campus life.</Text>
        </View>
      </ScrollView>
      <Modal
        animationType='none'
        onRequestClose={closeCampusSearch}
        transparent
        visible={campusSearchVisible}
      >
        <View style={styles.campusModalBackdrop}>
          <Animated.View
            pointerEvents='none'
            style={[
              StyleSheet.absoluteFill,
              styles.campusModalOverlay,
              { opacity: campusBackdropOpacity },
            ]}
          />
          <Pressable
            accessibilityLabel='Close campus search'
            onPress={closeCampusSearch}
            style={StyleSheet.absoluteFill}
          />
          <Animated.View
            style={[styles.campusModal, { transform: [{ translateY: campusPanelTranslateY }] }]}
          >
            <ScrollView
              contentContainerStyle={styles.campusModalContent}
              keyboardShouldPersistTaps='handled'
              showsVerticalScrollIndicator={false}
            >
              <View style={styles.modalHeader}>
                <View>
                  <Text style={styles.formEyebrow}>SCHOOLS NEAR YOU</Text>
                  <Text style={styles.modalTitle}>Choose a campus</Text>
                </View>
                <Pressable
                  accessibilityLabel='Close campus search'
                  accessibilityRole='button'
                  onPress={closeCampusSearch}
                  style={styles.modalClose}
                >
                  <AppIcon name='close' size={20} color={colors.ink} />
                </Pressable>
              </View>

              <Text style={styles.campusHelp}>
                Search with a city or ZIP code, or select a sample campus. Your location is not
                accessed.
              </Text>
              <Text style={styles.formLabel}>Search location</Text>
              <TextInput
                accessibilityLabel='City or ZIP code'
                autoCapitalize='words'
                onChangeText={setSchoolQuery}
                onSubmitEditing={findNearbySchools}
                placeholder='City or ZIP code'
                placeholderTextColor={colors.muted}
                returnKeyType='search'
                style={styles.formInput}
                value={schoolQuery}
              />
              <Text style={styles.formLabel}>Search radius (miles, 1–100)</Text>
              <TextInput
                accessibilityLabel='Search radius in miles'
                keyboardType='decimal-pad'
                onChangeText={setRadiusInput}
                placeholder='10'
                placeholderTextColor={colors.muted}
                style={styles.formInput}
                value={radiusInput}
              />
              <Pressable
                accessibilityRole='button'
                accessibilityState={{ disabled: isSearchingSchools }}
                disabled={isSearchingSchools}
                onPress={findNearbySchools}
                style={[styles.schoolSearchButton, isSearchingSchools && styles.disabledButton]}
              >
                <Text style={styles.schoolSearchButtonText}>
                  {isSearchingSchools ? 'Searching...' : 'Search OpenStreetMap'}
                </Text>
              </Pressable>
              <Text style={styles.schoolAttribution}>
                Search sends the entered city or ZIP to OpenStreetMap. School data © OpenStreetMap
                contributors (openstreetmap.org/copyright).
              </Text>

              <Pressable
                accessibilityRole='button'
                onPress={() => selectCampus(null)}
                style={styles.schoolResult}
              >
                <View style={styles.schoolResultCopy}>
                  <Text style={styles.schoolName}>All campuses</Text>
                  <Text style={styles.schoolDistance}>
                    Show all listings within {radiusInput} mi
                  </Text>
                </View>
                <AppIcon name='chevron-right' size={20} color={colors.green} />
              </Pressable>

              {nearbySchools.length > 0 && (
                <View style={styles.schoolSection}>
                  <Text style={styles.schoolSectionTitle}>Nearby schools</Text>
                  {nearbySchools.map((school) => (
                    <Pressable
                      accessibilityRole='button'
                      key={school.id}
                      onPress={() => selectCampus(school.name)}
                      style={styles.schoolResult}
                    >
                      <View style={styles.schoolResultCopy}>
                        <Text numberOfLines={1} style={styles.schoolName}>
                          {school.name}
                        </Text>
                        <Text style={styles.schoolDistance}>{school.distanceMiles} mi away</Text>
                      </View>
                      <AppIcon name='chevron-right' size={20} color={colors.green} />
                    </Pressable>
                  ))}
                </View>
              )}

              <View style={styles.schoolSection}>
                <Text style={styles.schoolSectionTitle}>Sample campuses</Text>
                {demoNearbySchools
                  .filter(
                    (school) =>
                      school.distanceMiles <= Number(radiusInput) &&
                      school.name.toLowerCase().includes(schoolQuery.trim().toLowerCase())
                  )
                  .map((school) => (
                    <Pressable
                      accessibilityRole='button'
                      key={school.id}
                      onPress={() => selectCampus(school.name)}
                      style={styles.schoolResult}
                    >
                      <View style={styles.schoolResultCopy}>
                        <Text style={styles.schoolName}>{school.name}</Text>
                        <Text style={styles.schoolDistance}>
                          Sample distance · {school.distanceMiles} mi
                        </Text>
                      </View>
                      <AppIcon name='chevron-right' size={20} color={colors.green} />
                    </Pressable>
                  ))}
              </View>
              {campusSearchError ? (
                <Text accessibilityRole='alert' style={styles.formError}>
                  {campusSearchError}
                </Text>
              ) : null}
            </ScrollView>
          </Animated.View>
        </View>
      </Modal>
      <Modal
        animationType='slide'
        onRequestClose={() => setIsCreateListingVisible(false)}
        transparent
        visible={isCreateListingVisible}
      >
        <View style={styles.createModalBackdrop}>
          <Pressable
            accessibilityLabel='Close create listing form'
            onPress={() => setIsCreateListingVisible(false)}
            style={StyleSheet.absoluteFill}
          />
          <View style={styles.createModal}>
            <ScrollView
              contentContainerStyle={styles.createForm}
              keyboardShouldPersistTaps='handled'
              showsVerticalScrollIndicator={false}
            >
              <View style={styles.modalHeader}>
                <View>
                  <Text style={styles.formEyebrow}>SELL ON CAMPUS</Text>
                  <Text style={styles.modalTitle}>List an item</Text>
                </View>
                <Pressable
                  accessibilityLabel='Close create listing form'
                  accessibilityRole='button'
                  onPress={() => setIsCreateListingVisible(false)}
                  style={styles.modalClose}
                >
                  <AppIcon name='close' size={20} color={colors.ink} />
                </Pressable>
              </View>

              <Text style={styles.formLabel}>Item name</Text>
              <TextInput
                onChangeText={setNewListingTitle}
                placeholder='e.g. Desk lamp'
                placeholderTextColor={colors.muted}
                style={styles.formInput}
                value={newListingTitle}
              />

              <Text style={styles.formLabel}>Price</Text>
              <TextInput
                keyboardType='decimal-pad'
                onChangeText={setNewListingPrice}
                placeholder='0.00'
                placeholderTextColor={colors.muted}
                style={styles.formInput}
                value={newListingPrice}
              />

              <Text style={styles.formLabel}>Category</Text>
              <View style={styles.formOptions}>
                {marketplaceCategories.slice(1).map((category) => {
                  const isSelected = newListingCategory === category;
                  return (
                    <Pressable
                      accessibilityRole='button'
                      accessibilityState={{ selected: isSelected }}
                      key={category}
                      onPress={() => setNewListingCategory(category)}
                      style={[styles.formOption, isSelected && styles.formOptionSelected]}
                    >
                      <Text
                        style={[styles.formOptionText, isSelected && styles.formOptionTextSelected]}
                      >
                        {category}
                      </Text>
                    </Pressable>
                  );
                })}
              </View>

              <Text style={styles.formLabel}>Item photos</Text>
              <ListingPhotoPicker images={newListingImages} onChange={setNewListingImages} />

              <Text style={styles.formLabel}>Description</Text>
              <TextInput
                multiline
                onChangeText={setNewListingDescription}
                placeholder='Describe the item, its features, and anything a buyer should know.'
                placeholderTextColor={colors.muted}
                style={[styles.formInput, styles.descriptionInput]}
                textAlignVertical='top'
                value={newListingDescription}
              />

              <Text style={styles.formLabel}>How long have you had it?</Text>
              <TextInput
                onChangeText={setNewListingOwnedDuration}
                placeholder='e.g. 8 months'
                placeholderTextColor={colors.muted}
                style={styles.formInput}
                value={newListingOwnedDuration}
              />

              <Text style={styles.formLabel}>Condition</Text>
              <View style={styles.formOptions}>
                {listingConditions.map((condition) => {
                  const isSelected = newListingCondition === condition;
                  return (
                    <Pressable
                      accessibilityRole='button'
                      accessibilityState={{ selected: isSelected }}
                      key={condition}
                      onPress={() => setNewListingCondition(condition)}
                      style={[styles.formOption, isSelected && styles.formOptionSelected]}
                    >
                      <Text
                        style={[styles.formOptionText, isSelected && styles.formOptionTextSelected]}
                      >
                        {condition}
                      </Text>
                    </Pressable>
                  );
                })}
              </View>
              {formError ? <Text style={styles.formError}>{formError}</Text> : null}
              <Pressable
                accessibilityRole='button'
                onPress={publishListing}
                style={styles.publishButton}
              >
                <Text style={styles.publishButtonText}>Publish listing</Text>
              </Pressable>
            </ScrollView>
          </View>
        </View>
      </Modal>
    </SafeAreaView>
  );
};

const colors = {
  green: '#28634F',
  greenDark: '#1F4F40',
  mint: '#E8F1EB',
  ink: '#202923',
  muted: '#78817B',
  border: '#E6EAE6',
  background: '#F1F7F3',
  white: '#FFFFFF',
};

const styles = StyleSheet.create({
  safeArea: {
    flex: 1,
    backgroundColor: colors.background,
  },
  content: {
    paddingBottom: 28,
  },
  topBar: {
    alignItems: 'center',
    flexDirection: 'row',
    justifyContent: 'space-between',
    paddingHorizontal: 20,
    paddingTop: 8,
    paddingBottom: 16,
  },
  wordmark: {
    color: colors.greenDark,
    fontSize: 26,
    fontWeight: '800',
    letterSpacing: -1,
  },
  campusButton: {
    alignItems: 'center',
    flexDirection: 'row',
    gap: 4,
    marginTop: 3,
  },
  campusText: {
    color: colors.green,
    maxWidth: 180,
    fontSize: 12,
    fontWeight: '600',
  },
  createButton: {
    alignItems: 'center',
    backgroundColor: colors.green,
    borderRadius: 22,
    flexDirection: 'row',
    gap: 4,
    paddingHorizontal: 13,
    paddingVertical: 10,
  },
  createButtonText: {
    color: colors.white,
    fontSize: 13,
    fontWeight: '700',
  },
  hero: {
    borderRadius: 22,
    height: 224,
    justifyContent: 'flex-end',
    marginHorizontal: 18,
    overflow: 'hidden',
  },
  heroImage: {
    ...StyleSheet.absoluteFill,
  },
  heroScrim: {
    ...StyleSheet.absoluteFill,
    backgroundColor: 'rgba(20, 33, 27, 0.43)',
  },
  heroCopy: {
    padding: 21,
  },
  heroEyebrow: {
    color: '#D9E8DD',
    fontSize: 11,
    fontWeight: '800',
    letterSpacing: 1.7,
    marginBottom: 7,
  },
  heroTitle: {
    color: colors.white,
    fontSize: 31,
    fontWeight: '800',
    letterSpacing: -0.8,
    lineHeight: 34,
  },
  heroSubtitle: {
    color: colors.white,
    fontSize: 13,
    marginTop: 8,
  },
  searchBox: {
    alignItems: 'center',
    borderRadius: 15,
    flexDirection: 'row',
    gap: 9,
    marginHorizontal: 18,
    marginTop: 18,
    minHeight: 52,
    paddingHorizontal: 14,
  },
  searchInput: {
    color: colors.ink,
    flex: 1,
    fontSize: 14,
    paddingVertical: 10,
  },
  distanceButton: {
    alignItems: 'center',
    backgroundColor: colors.mint,
    borderRadius: 12,
    flexDirection: 'row',
    gap: 3,
    paddingHorizontal: 8,
    paddingVertical: 6,
  },
  distanceText: {
    color: colors.green,
    fontSize: 12,
    fontWeight: '700',
  },
  distanceOptions: {
    alignSelf: 'flex-end',
    backgroundColor: colors.white,
    borderColor: colors.border,
    borderRadius: 12,
    borderWidth: 1,
    elevation: 3,
    marginRight: 20,
    marginTop: 5,
    padding: 5,
    shadowColor: colors.ink,
    shadowOpacity: 0.12,
    shadowRadius: 8,
  },
  distanceOption: {
    borderRadius: 8,
    paddingHorizontal: 12,
    paddingVertical: 9,
  },
  distanceOptionActive: {
    backgroundColor: colors.mint,
  },
  distanceOptionText: {
    color: colors.ink,
    fontSize: 13,
  },
  distanceOptionTextActive: {
    color: colors.green,
    fontWeight: '700',
  },
  categoryList: {
    gap: 8,
    paddingHorizontal: 18,
    paddingTop: 16,
    paddingBottom: 5,
  },
  categoryChip: {
    backgroundColor: colors.white,
    borderColor: colors.border,
    borderRadius: 18,
    borderWidth: 1,
    paddingHorizontal: 15,
    paddingVertical: 9,
  },
  categoryChipActive: {
    backgroundColor: colors.green,
    borderColor: colors.green,
  },
  categoryText: {
    color: colors.ink,
    fontSize: 13,
    fontWeight: '600',
  },
  categoryTextActive: {
    color: colors.white,
  },
  sectionHeader: {
    alignItems: 'center',
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginHorizontal: 20,
    marginTop: 22,
    marginBottom: 13,
  },
  sectionTitle: {
    color: colors.ink,
    fontSize: 21,
    fontWeight: '800',
    letterSpacing: -0.3,
  },
  sectionSubtitle: {
    color: colors.muted,
    fontSize: 12,
    marginTop: 3,
  },
  listingGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    justifyContent: 'space-between',
    paddingHorizontal: 18,
    rowGap: 16,
  },
  listingCard: {
    borderRadius: 15,
    overflow: 'hidden',
    position: 'relative',
    width: '48%',
  },
  listingCardContent: {
    flex: 1,
  },
  listingImageWrap: {
    backgroundColor: colors.mint,
    height: 148,
  },
  listingImage: {
    height: '100%',
    width: '100%',
  },
  tradeBadge: {
    backgroundColor: colors.green,
    borderRadius: 8,
    left: 8,
    paddingHorizontal: 7,
    paddingVertical: 5,
    position: 'absolute',
    top: 8,
  },
  tradeBadgeText: {
    color: colors.white,
    fontSize: 9,
    fontWeight: '800',
    letterSpacing: 0.5,
  },
  saveButton: {
    alignItems: 'center',
    backgroundColor: colors.white,
    borderRadius: 16,
    height: 31,
    justifyContent: 'center',
    position: 'absolute',
    right: 8,
    top: 8,
    width: 31,
  },
  createModalBackdrop: {
    backgroundColor: 'rgba(20, 33, 27, 0.48)',
    flex: 1,
    justifyContent: 'flex-end',
  },
  createModal: {
    backgroundColor: colors.background,
    borderTopLeftRadius: 24,
    borderTopRightRadius: 24,
    maxHeight: '92%',
  },
  campusModalBackdrop: {
    flex: 1,
    justifyContent: 'flex-end',
  },
  campusModalOverlay: {
    backgroundColor: 'rgba(20, 33, 27, 0.48)',
  },
  campusModal: {
    backgroundColor: colors.background,
    borderTopLeftRadius: 24,
    borderTopRightRadius: 24,
    maxHeight: '90%',
  },
  campusModalContent: {
    gap: 10,
    padding: 20,
    paddingBottom: 32,
  },
  campusHelp: {
    color: colors.muted,
    fontSize: 12,
    lineHeight: 18,
  },
  schoolSearchButton: {
    alignItems: 'center',
    backgroundColor: colors.green,
    borderRadius: 12,
    paddingVertical: 12,
  },
  schoolSearchButtonText: {
    color: colors.white,
    fontSize: 13,
    fontWeight: '700',
  },
  disabledButton: {
    opacity: 0.6,
  },
  schoolAttribution: {
    color: colors.muted,
    fontSize: 10,
    lineHeight: 15,
  },
  schoolSection: {
    gap: 7,
    marginTop: 6,
  },
  schoolSectionTitle: {
    color: colors.ink,
    fontSize: 14,
    fontWeight: '800',
  },
  schoolResult: {
    alignItems: 'center',
    backgroundColor: colors.white,
    borderColor: colors.border,
    borderRadius: 12,
    borderWidth: 1,
    flexDirection: 'row',
    gap: 10,
    justifyContent: 'space-between',
    minHeight: 54,
    paddingHorizontal: 13,
    paddingVertical: 9,
  },
  schoolResultCopy: {
    flex: 1,
    gap: 3,
  },
  schoolName: {
    color: colors.ink,
    fontSize: 13,
    fontWeight: '700',
  },
  schoolDistance: {
    color: colors.muted,
    fontSize: 11,
  },
  createForm: {
    gap: 10,
    padding: 20,
    paddingBottom: 34,
  },
  modalHeader: {
    alignItems: 'center',
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginBottom: 4,
  },
  formEyebrow: {
    color: colors.green,
    fontSize: 10,
    fontWeight: '800',
    letterSpacing: 1.4,
  },
  modalTitle: {
    color: colors.ink,
    fontSize: 24,
    fontWeight: '800',
    marginTop: 4,
  },
  modalClose: {
    alignItems: 'center',
    backgroundColor: colors.white,
    borderColor: colors.border,
    borderRadius: 18,
    borderWidth: 1,
    height: 36,
    justifyContent: 'center',
    width: 36,
  },
  formLabel: {
    color: colors.ink,
    fontSize: 13,
    fontWeight: '700',
    marginTop: 4,
  },
  formInput: {
    backgroundColor: colors.white,
    borderColor: colors.border,
    borderRadius: 11,
    borderWidth: 1,
    color: colors.ink,
    fontSize: 14,
    minHeight: 44,
    paddingHorizontal: 12,
    paddingVertical: 10,
  },
  descriptionInput: {
    minHeight: 92,
  },
  formOptions: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 7,
  },
  formOption: {
    backgroundColor: colors.white,
    borderColor: colors.border,
    borderRadius: 16,
    borderWidth: 1,
    paddingHorizontal: 11,
    paddingVertical: 8,
  },
  formOptionSelected: {
    backgroundColor: colors.green,
    borderColor: colors.green,
  },
  formOptionText: {
    color: colors.ink,
    fontSize: 12,
    fontWeight: '600',
  },
  formOptionTextSelected: {
    color: colors.white,
  },
  formError: {
    color: '#B82218',
    fontSize: 12,
  },
  publishButton: {
    alignItems: 'center',
    backgroundColor: colors.green,
    borderRadius: 13,
    marginTop: 5,
    paddingVertical: 13,
  },
  publishButtonText: {
    color: colors.white,
    fontSize: 14,
    fontWeight: '700',
  },
  reserveButton: {
    alignItems: 'center',
    backgroundColor: colors.green,
    borderRadius: 9,
    marginHorizontal: 10,
    marginBottom: 10,
    paddingVertical: 8,
  },
  reservedButton: {
    backgroundColor: colors.mint,
  },
  reserveButtonText: {
    color: colors.white,
    fontSize: 12,
    fontWeight: '700',
  },
  reservedButtonText: {
    color: colors.greenDark,
  },
  listingInfo: {
    paddingHorizontal: 10,
    paddingTop: 9,
    paddingBottom: 11,
  },
  listingTitle: {
    color: colors.ink,
    fontSize: 13,
    fontWeight: '700',
  },
  listingMeta: {
    color: colors.muted,
    fontSize: 10,
    marginTop: 4,
  },
  priceRow: {
    alignItems: 'center',
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginTop: 8,
  },
  price: {
    color: colors.greenDark,
    fontSize: 16,
    fontWeight: '800',
  },
  pickup: {
    color: colors.muted,
    fontSize: 9,
    maxWidth: '60%',
    textAlign: 'right',
  },
  soldBy: {
    color: '#A65D32',
    fontSize: 10,
    fontWeight: '600',
    marginTop: 7,
  },
  emptyState: {
    alignItems: 'center',
    paddingHorizontal: 25,
    paddingVertical: 35,
  },
  emptyTitle: {
    color: colors.ink,
    fontSize: 16,
    fontWeight: '700',
  },
  emptyMessage: {
    color: colors.muted,
    fontSize: 13,
    marginTop: 6,
    textAlign: 'center',
  },
  reuseNote: {
    alignItems: 'center',
    backgroundColor: colors.mint,
    borderRadius: 13,
    flexDirection: 'row',
    gap: 9,
    marginHorizontal: 18,
    marginTop: 22,
    padding: 13,
  },
  reuseText: {
    color: colors.greenDark,
    flex: 1,
    fontSize: 12,
    fontWeight: '600',
  },
});

export default UniSwapHomeScreen;
