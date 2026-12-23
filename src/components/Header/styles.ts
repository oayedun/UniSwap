import { StyleSheet } from 'react-native';

import { radius, spacing, typography } from '../../design-system';

export const styles = StyleSheet.create({
  container: {
    borderRadius: 0,
    borderWidth: 0,
  },
  headerClip: {
    overflow: 'hidden',
  },
  hiddenContainer: {
    backgroundColor: 'transparent',
  },
  iconButton: {
    alignItems: 'center',
    borderRadius: radius.pill,
    justifyContent: 'center',
    minHeight: 40,
    minWidth: 40,
  },
  rneContainer: {
    borderBottomWidth: 0,
    paddingHorizontal: spacing.sm,
  },
  side: {
    minWidth: 44,
  },
  titleSide: {
    flexGrow: 1,
    flexShrink: 1,
    justifyContent: 'center',
    minWidth: 0,
  },
  icon: {
    fontSize: typography.title.fontSize,
  },
  pageTitle: {
    ...typography.title,
    color: '#1F4F40',
  },
  transparentContainer: {
    backgroundColor: 'transparent',
    shadowOpacity: 0,
  },
  title: {
    ...typography.bodyStrong,
  },
});
