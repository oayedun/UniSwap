# UniSwap

UniSwap is a student marketplace demo for buying, selling, and swapping pre-loved furniture and other campus items. It is built with React Native and Expo.

## Features

- Browse, search, and filter nearby listings by category and distance.
- Search nearby schools by city or ZIP code, choose a campus, or use sample campuses. City/ZIP searches use OpenStreetMap and do not access device GPS.
- Create listings with up to 10 photos. The first photo is the cover image.
- Edit unsold listings and mark items as sold.
- Favorite and reserve listings, then chat with the seller. Swap listings support photo messages.
- Sellers can confirm meetup dates, times, and locations. Either participant can add the meetup to a device calendar.
- View item details and tap photos to see them enlarged.

## Run the app

Use Node.js `22.13` or newer.

```bash
npm install
```

### Web

```bash
npm run web
```

Open the local URL printed in the terminal.

### iOS Simulator

Install Xcode and an iOS Simulator runtime, then run:

```bash
npx expo run:ios
```

### Physical iPhone

Connect and unlock your iPhone, trust the Mac if prompted, then run:

```bash
npx expo run:ios --device
```

After the development build is installed, start the development server with:

```bash
npm run start:dev-client
```

Keep the phone and Mac on the same Wi-Fi network while using the development server. Xcode may require Apple account signing for a physical device.

## Demo limitations

Listings, reservations, favorites, chats, and profiles are stored in app memory and reset when the app restarts. Photos use local device URIs; they are not uploaded or synced. Real cross-device use requires a backend.

## Checks

```bash
npm run check
npm run typecheck
```
