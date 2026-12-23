import * as Calendar from 'expo-calendar';
import { Linking, Platform } from 'react-native';

type MeetupCalendarEvent = {
  listingTitle: string;
  meetupAt: number;
  location: string;
};

const getGoogleCalendarUrl = ({ listingTitle, meetupAt, location }: MeetupCalendarEvent) => {
  const start = new Date(meetupAt);
  const end = new Date(meetupAt + 60 * 60 * 1000);
  const formatDate = (date: Date) => date.toISOString().replace(/[-:]|\.\d{3}/g, '');
  const url = new URL('https://calendar.google.com/calendar/render');

  url.searchParams.set('action', 'TEMPLATE');
  url.searchParams.set('text', `Campus meetup: ${listingTitle}`);
  url.searchParams.set('dates', `${formatDate(start)}/${formatDate(end)}`);
  url.searchParams.set('location', location);
  url.searchParams.set('ctz', Intl.DateTimeFormat().resolvedOptions().timeZone);

  return url.toString();
};

export const addMeetupToCalendar = async (meetup: MeetupCalendarEvent) => {
  if (Platform.OS === 'web') {
    await Linking.openURL(getGoogleCalendarUrl(meetup));
    return;
  }

  const permission = await Calendar.requestCalendarPermissions();
  if (!permission.granted) {
    throw new Error('Calendar access is needed to add this meetup.');
  }

  const eventDetails = {
    title: `Campus meetup: ${meetup.listingTitle}`,
    startDate: new Date(meetup.meetupAt),
    endDate: new Date(meetup.meetupAt + 60 * 60 * 1000),
    location: meetup.location,
    notes: `Meetup for ${meetup.listingTitle}.`,
  };

  if (Platform.OS === 'ios') {
    const calendar = await Calendar.presentPicker();
    if (!calendar) {
      return;
    }
    await calendar.addEventWithForm(eventDetails);
    return;
  }

  const calendars = await Calendar.getCalendars(Calendar.EntityTypes.EVENT);
  const writableCalendars = calendars.filter((calendar) => calendar.allowsModifications);
  const targetCalendar =
    writableCalendars.find((calendar) => /google/i.test(calendar.source.name)) ??
    writableCalendars.find((calendar) => calendar.isPrimary) ??
    writableCalendars[0];

  if (!targetCalendar) {
    throw new Error('No writable calendar is available on this device.');
  }

  await targetCalendar.addEventWithForm(eventDetails);
};
