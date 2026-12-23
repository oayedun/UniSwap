import React, { createContext, useContext, useMemo, useState } from 'react';

import { products } from '../data';
import { marketplaceListings } from '../data/marketplace';
import type { Product } from '../types/catalog';
import type {
  ListingChatMessage,
  ListingReservation,
  MarketplaceListing,
  StudentGrade,
} from '../types/marketplace';

export type SortId = 'popularity' | 'newest' | 'review' | 'asc' | 'desc';

type CommerceUser = {
  email: string;
  name: string;
  undergradGrade: StudentGrade;
};

type StudentProfile = Pick<CommerceUser, 'name' | 'undergradGrade'>;

type FilterState = {
  category: string;
  colors: string[];
  high: number;
  low: number;
  sizes: string[];
};

type CommerceContextValue = {
  addToCart: (product: Product) => void;
  applyFilters: (filters: Partial<FilterState>) => void;
  cartItems: Product[];
  checkout: () => void;
  checkoutComplete: boolean;
  clearCart: () => void;
  favoriteProducts: Product[];
  favoriteListings: MarketplaceListing[];
  myListings: MarketplaceListing[];
  reservations: ListingReservation[];
  chatMessages: ListingChatMessage[];
  filteredProducts: Product[];
  filters: FilterState;
  getCartTotal: () => number;
  isAuthenticated: boolean;
  isFavorite: (productId: string) => boolean;
  isListingFavorite: (listingId: string) => boolean;
  isListingReserved: (listingId: string) => boolean;
  listings: MarketplaceListing[];
  addListing: (listing: MarketplaceListing) => void;
  updateListingDetails: (
    listingId: string,
    updates: Pick<
      MarketplaceListing,
      | 'title'
      | 'category'
      | 'price'
      | 'image'
      | 'additionalImages'
      | 'description'
      | 'ownedDuration'
      | 'condition'
    >
  ) => void;
  markListingSold: (listingId: string) => void;
  login: (email: string, name?: string) => void;
  logout: () => void;
  removeReservedListing: (listingId: string) => void;
  reserveListing: (listing: MarketplaceListing) => void;
  reservedListings: MarketplaceListing[];
  sendChatMessage: (listingId: string, text: string, imageUri?: string) => void;
  updateStudentProfile: (name: string, undergradGrade: StudentGrade) => void;
  register: (email: string, name: string) => void;
  resetCheckout: () => void;
  resetFilters: () => void;
  setSortId: (sortId: SortId) => void;
  sortId: SortId;
  toggleFavorite: (product: Product) => void;
  toggleListingFavorite: (listing: MarketplaceListing) => void;
  updateMeetupDetails: (listingId: string, meetupAt: number, meetupLocation: string) => void;
  user: CommerceUser | null;
};

const defaultFilters: FilterState = {
  category: 'All',
  colors: [],
  high: 200,
  low: 0,
  sizes: [],
};

const CommerceContext = createContext<CommerceContextValue | undefined>(undefined);

const sortProducts = (nextProducts: Product[], sortId: SortId) => {
  switch (sortId) {
    case 'asc':
      return [...nextProducts].sort(
        (left, right) => (left.salePrice ?? left.price) - (right.salePrice ?? right.price)
      );
    case 'desc':
      return [...nextProducts].sort(
        (left, right) => (right.salePrice ?? right.price) - (left.salePrice ?? left.price)
      );
    case 'review':
      return [...nextProducts].sort(
        (left, right) => (right.totalRating ?? 0) - (left.totalRating ?? 0)
      );
    case 'newest':
      return [...nextProducts].reverse();
    default:
      return [...nextProducts].sort(
        (left, right) => (right.ratingValue ?? 0) - (left.ratingValue ?? 0)
      );
  }
};

export const CommerceProvider = ({ children }: { children: React.ReactNode }) => {
  const [cartItems, setCartItems] = useState<Product[]>([]);
  const [checkoutComplete, setCheckoutComplete] = useState(false);
  const [favoriteIds, setFavoriteIds] = useState<string[]>([]);
  const [favoriteListingIds, setFavoriteListingIds] = useState<string[]>([]);
  const [userListings, setUserListings] = useState<MarketplaceListing[]>([]);
  const [reservations, setReservations] = useState<ListingReservation[]>([]);
  const [chatMessages, setChatMessages] = useState<ListingChatMessage[]>([]);
  const [studentProfiles, setStudentProfiles] = useState<Record<string, StudentProfile>>({});
  const [filters, setFilters] = useState(defaultFilters);
  const [sortId, setSortId] = useState<SortId>('asc');
  const [user, setUser] = useState<CommerceUser | null>(null);

  const favoriteProducts = useMemo(
    () => products.filter((product) => favoriteIds.includes(product.id)),
    [favoriteIds]
  );
  const listings = useMemo(() => [...userListings, ...marketplaceListings], [userListings]);
  const myListings = useMemo(
    () => listings.filter((listing) => listing.ownerEmail === user?.email),
    [listings, user?.email]
  );
  const favoriteListings = useMemo(
    () => listings.filter((listing) => favoriteListingIds.includes(listing.id)),
    [favoriteListingIds, listings]
  );
  const reservedListings = useMemo(
    () =>
      listings.filter((listing) =>
        reservations.some(
          (reservation) =>
            reservation.listingId === listing.id && reservation.buyerEmail === user?.email
        )
      ),
    [listings, reservations, user?.email]
  );

  const filteredProducts = useMemo(() => {
    const nextProducts = products.filter((product) => {
      const effectivePrice = product.salePrice ?? product.price;
      const matchesPrice = effectivePrice >= filters.low && effectivePrice <= filters.high;
      const matchesCategory =
        filters.category === 'All' ||
        product.department?.toLowerCase() === filters.category.toLowerCase() ||
        product.category.toLowerCase().includes(filters.category.toLowerCase()) ||
        product.name.toLowerCase().includes(filters.category.toLowerCase());
      const matchesColors =
        !filters.colors.length ||
        filters.colors.some((color) => product.colors?.includes(color.toLowerCase()));
      const matchesSizes =
        !filters.sizes.length || filters.sizes.some((size) => product.sizes?.includes(size));

      return matchesPrice && matchesCategory && matchesColors && matchesSizes;
    });

    return sortProducts(nextProducts, sortId);
  }, [filters, sortId]);

  const value = useMemo<CommerceContextValue>(
    () => ({
      addToCart: (product) => {
        setCartItems((currentItems) => [...currentItems, product]);
        setCheckoutComplete(false);
      },
      applyFilters: (nextFilters) => {
        setFilters((currentFilters) => ({ ...currentFilters, ...nextFilters }));
      },
      cartItems,
      checkout: () => {
        setCartItems([]);
        setCheckoutComplete(true);
      },
      checkoutComplete,
      clearCart: () => {
        setCartItems([]);
        setCheckoutComplete(false);
      },
      favoriteProducts,
      favoriteListings,
      myListings,
      reservations,
      chatMessages,
      filteredProducts,
      filters,
      listings,
      getCartTotal: () =>
        cartItems.reduce((total, product) => total + (product.salePrice ?? product.price), 0),
      isAuthenticated: Boolean(user),
      isFavorite: (productId) => favoriteIds.includes(productId),
      isListingFavorite: (listingId) => favoriteListingIds.includes(listingId),
      isListingReserved: (listingId) =>
        reservations.some((reservation) => reservation.listingId === listingId),
      addListing: (listing) =>
        setUserListings((currentListings) => [
          {
            ...listing,
            ownerEmail: user?.email,
            seller: user?.name ?? listing.seller,
          },
          ...currentListings,
        ]),
      updateListingDetails: (listingId, updates) => {
        const listing = listings.find((item) => item.id === listingId);
        if (!user || !listing || listing.ownerEmail !== user.email || listing.isSold) {
          throw new Error('Only the owner can edit an unsold listing.');
        }

        setUserListings((currentListings) =>
          currentListings.map((item) => (item.id === listingId ? { ...item, ...updates } : item))
        );
      },
      markListingSold: (listingId) => {
        const listing = listings.find((item) => item.id === listingId);
        if (!user || !listing || listing.ownerEmail !== user.email || listing.isSold) {
          throw new Error('Only the owner can mark an unsold listing as sold.');
        }

        setUserListings((currentListings) =>
          currentListings.map((item) => (item.id === listingId ? { ...item, isSold: true } : item))
        );
      },
      login: (email, name) => {
        const normalizedEmail = email.trim().toLowerCase();
        const profile = studentProfiles[normalizedEmail];
        const nextProfile = {
          name: name ?? profile?.name ?? 'Shopper',
          undergradGrade: profile?.undergradGrade ?? ('Not set' as const),
        };
        setStudentProfiles((profiles) =>
          profiles[normalizedEmail] ? profiles : { ...profiles, [normalizedEmail]: nextProfile }
        );
        setUser({ email: normalizedEmail, ...nextProfile });
      },
      logout: () => {
        setUser(null);
        setCartItems([]);
        setFavoriteIds([]);
        setFavoriteListingIds([]);
        setCheckoutComplete(false);
      },
      register: (email, name) => {
        const normalizedEmail = email.trim().toLowerCase();
        const profile = { name, undergradGrade: 'Not set' as const };
        setStudentProfiles((profiles) => ({ ...profiles, [normalizedEmail]: profile }));
        setUser({ email: normalizedEmail, ...profile });
      },
      removeReservedListing: (listingId) =>
        setReservations((current) =>
          current.filter(
            (reservation) =>
              reservation.listingId !== listingId || reservation.buyerEmail !== user?.email
          )
        ),
      reserveListing: (listing) => {
        if (!user || listing.isSold || listing.ownerEmail === user.email) {
          return;
        }
        setReservations((current) =>
          current.some((reservation) => reservation.listingId === listing.id)
            ? current
            : [
                ...current,
                {
                  listingId: listing.id,
                  buyerEmail: user.email,
                  buyerName: user.name,
                  buyerGrade: user.undergradGrade,
                },
              ]
        );
      },
      reservedListings,
      sendChatMessage: (listingId, text, imageUri) => {
        if (!user) {
          return;
        }
        const messageText = text.trim();
        if (!messageText && !imageUri) {
          return;
        }
        const listing = listings.find((item) => item.id === listingId);
        if (imageUri && !listing?.acceptsTrades) {
          throw new Error('Photo sharing is only available for listings that accept swaps.');
        }
        setChatMessages((currentMessages) => [
          ...currentMessages,
          {
            id: `${Date.now()}-${currentMessages.length}`,
            listingId,
            senderEmail: user.email,
            senderName: user.name,
            text: messageText,
            imageUri,
            createdAt: Date.now(),
          },
        ]);
      },
      updateStudentProfile: (name, undergradGrade) => {
        if (!user) {
          return;
        }
        const nextProfile = { name: name.trim(), undergradGrade };
        setUser({ ...user, ...nextProfile });
        setStudentProfiles((profiles) => ({ ...profiles, [user.email]: nextProfile }));
        setUserListings((currentListings) =>
          currentListings.map((listing) =>
            listing.ownerEmail === user.email ? { ...listing, seller: nextProfile.name } : listing
          )
        );
      },
      resetCheckout: () => setCheckoutComplete(false),
      resetFilters: () => setFilters(defaultFilters),
      setSortId,
      sortId,
      toggleFavorite: (product) => {
        setFavoriteIds((currentIds) =>
          currentIds.includes(product.id)
            ? currentIds.filter((productId) => productId !== product.id)
            : [...currentIds, product.id]
        );
      },
      toggleListingFavorite: (listing) => {
        setFavoriteListingIds((currentIds) =>
          currentIds.includes(listing.id)
            ? currentIds.filter((listingId) => listingId !== listing.id)
            : [...currentIds, listing.id]
        );
      },
      updateMeetupDetails: (listingId, meetupAt, meetupLocation) => {
        const listing = listings.find((item) => item.id === listingId);
        const reservation = reservations.find((item) => item.listingId === listingId);
        const location = meetupLocation.trim();

        if (!user || !listing || listing.ownerEmail !== user.email || !reservation) {
          throw new Error('Only the seller can update the meetup for a reserved listing.');
        }
        if (!Number.isFinite(meetupAt) || meetupAt <= Date.now() || !location) {
          throw new Error('Enter a future meetup time and a location.');
        }

        const confirmedAt = Date.now();
        setReservations((currentReservations) =>
          currentReservations.map((currentReservation) =>
            currentReservation.listingId === listingId
              ? {
                  ...currentReservation,
                  meetupAt,
                  meetupLocation: location,
                  sellerConfirmedAt: confirmedAt,
                }
              : currentReservation
          )
        );
      },
      user,
    }),
    [
      cartItems,
      checkoutComplete,
      favoriteIds,
      favoriteListingIds,
      favoriteListings,
      favoriteProducts,
      filteredProducts,
      filters,
      myListings,
      reservations,
      chatMessages,
      listings,
      sortId,
      reservedListings,
      studentProfiles,
      user,
    ]
  );

  return <CommerceContext.Provider value={value}>{children}</CommerceContext.Provider>;
};

export const useCommerce = () => {
  const context = useContext(CommerceContext);

  if (!context) {
    throw new Error('useCommerce must be used inside CommerceProvider.');
  }

  return context;
};
