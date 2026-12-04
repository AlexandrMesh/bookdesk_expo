import { StyleSheet } from 'react-native';

import { ThemeColors } from '~theme/types';

export default (colors: ThemeColors) =>
  StyleSheet.create({
    container: {
      flex: 1,
      backgroundColor: colors.primary_dark,
    },
    content: {
      padding: 16,
      paddingBottom: 32,
    },
    hint: {
      color: colors.neutral_medium,
      fontSize: 15,
      marginBottom: 16,
      lineHeight: 21,
    },
    empty: {
      color: colors.neutral_light,
      fontSize: 16,
      lineHeight: 22,
    },
    card: {
      borderWidth: 1,
      borderColor: colors.neutral_medium,
      borderRadius: 12,
      padding: 14,
      marginBottom: 12,
    },
    title: {
      color: colors.neutral_light,
      fontSize: 17,
      fontWeight: '600',
      marginBottom: 4,
    },
    meta: {
      color: colors.neutral_medium,
      fontSize: 14,
      marginBottom: 10,
    },
    row: {
      flexDirection: 'row',
      gap: 10,
    },
    field: {
      flex: 1,
    },
    result: {
      color: colors.neutral_light,
      fontSize: 15,
      marginTop: 10,
      lineHeight: 21,
    },
  });
