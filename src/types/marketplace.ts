export const listingConditions = [
  'Mint',
  'Perfect',
  'New',
  'Like new',
  'Good',
  'Fair',
  'Old',
  'Well-loved',
] as const;

export type ListingCondition = (typeof listingConditions)[number];

export const studentGrades = [
  'Not set',
  'First-year',
  'Second-year',
  'Third-year',
  'Fourth-year',
  'Other',
] as const;

export type StudentGrade = (typeof studentGrades)[number];

export type MarketplaceListing = {
  id: string;
  title: string;
  category: string;
  price: number;
  image: string;
  additionalImages?: string[];
  description: string;
  ownedDuration: string;
  condition: ListingCondition;
  seller: string;
  ownerEmail?: string;
  campus: string;
  distance: number;
  pickup: string;
  soldBy?: string;
  isSold?: boolean;
  acceptsTrades?: boolean;
};

export type ListingReservation = {
  listingId: string;
  buyerEmail: string;
  buyerName: string;
  buyerGrade: StudentGrade;
  meetupAt?: number;
  meetupLocation?: string;
  sellerConfirmedAt?: number;
};

export type ListingChatMessage = {
  id: string;
  listingId: string;
  senderEmail: string;
  senderName: string;
  text: string;
  imageUri?: string;
  createdAt: number;
};
