export type NearbySchool = {
  id: string;
  name: string;
  distanceMiles: number;
};

export const demoNearbySchools: NearbySchool[] = [
  { id: 'demo-north-campus', name: 'North Campus', distanceMiles: 1.2 },
  { id: 'demo-west-campus', name: 'West Campus', distanceMiles: 2.4 },
  { id: 'demo-east-campus', name: 'East Campus', distanceMiles: 4.1 },
  { id: 'demo-lakeside-college', name: 'Lakeside College', distanceMiles: 8.6 },
];

type GeocodingResult = {
  lat?: string;
  lon?: string;
};

type OverpassElement = {
  center?: { lat?: number; lon?: number };
  id?: number;
  lat?: number;
  lon?: number;
  tags?: Record<string, string>;
  type?: string;
};

const metersPerMile = 1609.344;

const distanceInMiles = (
  latitudeA: number,
  longitudeA: number,
  latitudeB: number,
  longitudeB: number
) => {
  const radians = (degrees: number) => (degrees * Math.PI) / 180;
  const latitudeDifference = radians(latitudeB - latitudeA);
  const longitudeDifference = radians(longitudeB - longitudeA);
  const arc =
    Math.sin(latitudeDifference / 2) ** 2 +
    Math.cos(radians(latitudeA)) *
      Math.cos(radians(latitudeB)) *
      Math.sin(longitudeDifference / 2) ** 2;
  return 3958.8 * 2 * Math.atan2(Math.sqrt(arc), Math.sqrt(1 - arc));
};

export const searchNearbySchools = async (
  locationQuery: string,
  radiusMiles: number
): Promise<NearbySchool[]> => {
  const query = locationQuery.trim();
  if (!query) {
    throw new Error('Enter a city or ZIP code to search nearby schools.');
  }
  if (!Number.isFinite(radiusMiles) || radiusMiles < 1 || radiusMiles > 100) {
    throw new Error('Enter a radius between 1 and 100 miles.');
  }

  const geocodingResponse = await fetch(
    `https://nominatim.openstreetmap.org/search?format=jsonv2&limit=1&q=${encodeURIComponent(query)}`
  );
  if (!geocodingResponse.ok) {
    throw new Error('Could not look up that location. Please try again.');
  }

  const geocodingResults = (await geocodingResponse.json()) as GeocodingResult[];
  const latitude = Number(geocodingResults[0]?.lat);
  const longitude = Number(geocodingResults[0]?.lon);
  if (!Number.isFinite(latitude) || !Number.isFinite(longitude)) {
    throw new Error('We could not find that city or ZIP code.');
  }

  const radiusMeters = Math.round(radiusMiles * metersPerMile);
  const overpassQuery = `
    [out:json][timeout:25];
    nwr["amenity"~"^(college|university)$"](around:${radiusMeters},${latitude},${longitude});
    out center tags;
  `;
  const schoolsResponse = await fetch('https://overpass-api.de/api/interpreter', {
    method: 'POST',
    headers: { 'Content-Type': 'application/x-www-form-urlencoded;charset=UTF-8' },
    body: `data=${encodeURIComponent(overpassQuery)}`,
  });
  if (!schoolsResponse.ok) {
    throw new Error('Nearby school search is unavailable right now. Please try again later.');
  }

  const payload = (await schoolsResponse.json()) as { elements?: OverpassElement[] };
  const uniqueSchools = new Map<string, NearbySchool>();

  for (const element of payload.elements ?? []) {
    const name = element.tags?.name?.trim() || element.tags?.['name:en']?.trim();
    const schoolLatitude = element.lat ?? element.center?.lat;
    const schoolLongitude = element.lon ?? element.center?.lon;
    if (
      !name ||
      typeof schoolLatitude !== 'number' ||
      typeof schoolLongitude !== 'number' ||
      !Number.isFinite(schoolLatitude) ||
      !Number.isFinite(schoolLongitude)
    ) {
      continue;
    }

    const distance = distanceInMiles(latitude, longitude, schoolLatitude, schoolLongitude);
    if (distance > radiusMiles) {
      continue;
    }

    const id = `${element.type ?? 'school'}-${element.id ?? name}`;
    const existing = uniqueSchools.get(name.toLowerCase());
    if (!existing || distance < existing.distanceMiles) {
      uniqueSchools.set(name.toLowerCase(), {
        id,
        name,
        distanceMiles: Number(distance.toFixed(1)),
      });
    }
  }

  return [...uniqueSchools.values()].sort(
    (left, right) => left.distanceMiles - right.distanceMiles
  );
};
