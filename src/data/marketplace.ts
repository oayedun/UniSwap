import type { MarketplaceListing } from '../types/marketplace';

export const marketplaceCategories = ['All', 'Seating', 'Desks', 'Storage', 'Lighting', 'Other'];

export const marketplaceListings: MarketplaceListing[] = [
  {
    id: 'reading-chair',
    title: 'Cozy reading chair',
    category: 'Seating',
    price: 35,
    description: 'Soft, comfortable accent chair with clean upholstery and no stains.',
    ownedDuration: '1 year',
    condition: 'Good',
    image:
      'https://images.unsplash.com/photo-1567538096630-e0c55bd6374c?auto=format&fit=crop&w=800&q=80',
    seller: 'Maya R.',
    campus: 'North Campus',
    distance: 1.2,
    pickup: 'Campus meetup',
    soldBy: 'May 28',
  },
  {
    id: 'study-desk',
    title: 'Compact study desk',
    category: 'Desks',
    price: 55,
    description: 'A compact desk with a sturdy frame, perfect for a dorm study nook.',
    ownedDuration: '2 semesters',
    condition: 'Mint',
    image:
      'https://images.unsplash.com/photo-1518455027359-f3f8164ba6bd?auto=format&fit=crop&w=800&q=80',
    seller: 'Jordan K.',
    campus: 'West Campus',
    distance: 2.4,
    pickup: 'Buyer pickup',
    acceptsTrades: true,
  },
  {
    id: 'floor-lamp',
    title: 'Warm floor lamp',
    category: 'Lighting',
    price: 18,
    description: 'Warm light and a slim footprint. Works well beside a bed or reading chair.',
    ownedDuration: '8 months',
    condition: 'Like new',
    image:
      'https://images.unsplash.com/photo-1507473885765-e6ed057f782c?auto=format&fit=crop&w=800&q=80',
    seller: 'Avery T.',
    campus: 'East Campus',
    distance: 4.1,
    pickup: 'Campus meetup',
  },
  {
    id: 'storage-shelf',
    title: '3-tier storage shelf',
    category: 'Storage',
    price: 22,
    description: 'Lightweight three-tier shelf for books, storage bins, or plants.',
    ownedDuration: '2 years',
    condition: 'Fair',
    image:
      'https://images.unsplash.com/photo-1594620302200-9a762244a156?auto=format&fit=crop&w=800&q=80',
    seller: 'Sam P.',
    campus: 'Lakeside College',
    distance: 8.6,
    pickup: 'Seller drop-off',
    acceptsTrades: true,
    soldBy: 'June 2',
  },
];
