import { Text } from '@rneui/themed';
import React from 'react';
import { StyleSheet } from 'react-native';

import { radius, spacing, typography } from '../../design-system';
import MeetupCalendarButton from '../MeetupCalendarButton';
import GlassSurface from '../surfaces/GlassSurface';

type MeetupDetailsCardProps = {
  listingTitle: string;
  meetupAt?: number;
  location?: string;
  pendingMessage?: string;
};

const MeetupDetailsCard = ({
  listingTitle,
  meetupAt,
  location,
  pendingMessage = 'Waiting for the seller to confirm a date, time, and location.',
}: MeetupDetailsCardProps) => (
  <GlassSurface surfaceRole='control' style={styles.card}>
    {meetupAt && location ? (
      <>
        <Text style={styles.confirmed}>Meetup confirmed by seller</Text>
        <Text style={styles.date}>{new Date(meetupAt).toLocaleString()}</Text>
        <Text style={styles.location}>{location}</Text>
        <MeetupCalendarButton listingTitle={listingTitle} meetupAt={meetupAt} location={location} />
      </>
    ) : (
      <>
        <Text style={styles.title}>Meetup details</Text>
        <Text style={styles.pending}>{pendingMessage}</Text>
      </>
    )}
  </GlassSurface>
);

const styles = StyleSheet.create({
  card: {
    borderRadius: radius.lg,
    gap: spacing.sm,
    padding: spacing.lg,
  },
  confirmed: {
    color: '#287A55',
    ...typography.caption,
    fontWeight: '700',
  },
  date: {
    ...typography.bodyStrong,
  },
  location: {
    ...typography.body,
  },
  pending: {
    ...typography.caption,
  },
  title: {
    ...typography.bodyStrong,
  },
});

export default MeetupDetailsCard;
