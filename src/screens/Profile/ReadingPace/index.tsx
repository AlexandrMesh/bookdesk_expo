import React, { useEffect, useState } from 'react';

import { ScrollView, Text, View } from 'react-native';

import { useTranslation } from 'react-i18next';

import { IN_PROGRESS } from '~constants/boardType';
import { useThemedStyles } from '~theme/useThemedStyles';
import { IBook } from '~types/books';
import Input from '~UI/TextInput';
import { loadBooksByStatus } from '~utils/database/books';
import { daysUntilFinish, finishDateFromDays, loadPaceMap, PaceEntry, savePaceEntry } from '~utils/readingPace';

import createStyles from './styles';

const ReadingPace = () => {
  const { t, i18n } = useTranslation('profile');
  const styles = useThemedStyles(createStyles);
  const [books, setBooks] = useState<IBook[]>([]);
  const [pace, setPace] = useState<Record<string, PaceEntry>>({});

  useEffect(() => {
    let active = true;
    Promise.all([loadBooksByStatus(IN_PROGRESS), loadPaceMap()]).then(([loaded, saved]) => {
      if (!active) return;
      setBooks(loaded.filter((book) => book.title));
      setPace(saved);
    });
    return () => {
      active = false;
    };
  }, []);

  const update = (bookId: string, patch: Partial<PaceEntry>) => {
    const next: PaceEntry = {
      currentPage: pace[bookId]?.currentPage ?? '',
      perDay: pace[bookId]?.perDay ?? '',
      ...patch,
    };
    setPace((prev) => ({ ...prev, [bookId]: next }));
    savePaceEntry(bookId, next).catch((error) => console.error('Failed to save reading pace', error));
  };

  return (
    <ScrollView style={styles.container} contentContainerStyle={styles.content} keyboardShouldPersistTaps='handled'>
      <Text style={styles.hint}>{t('readingPaceHint')}</Text>
      {books.length === 0 ? <Text style={styles.empty}>{t('readingPaceEmpty')}</Text> : null}
      {books.map((book) => {
        const entry = pace[book.bookId] ?? { currentPage: '', perDay: '' };
        const total = Number(book.pages) || 0;
        const current = Number(entry.currentPage);
        const perDay = Number(entry.perDay);
        const days = daysUntilFinish(total, current, perDay);
        let result = t('readingPaceNeedPages');
        if (!total) {
          result = t('readingPaceMissingTotal');
        } else if (days === 0) {
          result = t('readingPaceDone');
        } else if (days !== null) {
          const date = finishDateFromDays(days).toLocaleDateString(i18n.language);
          result = t('readingPaceFinish', { date, days });
        }
        return (
          <View key={book.bookId} style={styles.card}>
            <Text style={styles.title}>{book.title}</Text>
            <Text style={styles.meta}>{total ? t('readingPaceTotal', { count: total }) : t('readingPaceMissingTotal')}</Text>
            <View style={styles.row}>
              <View style={styles.field}>
                <Input
                  value={entry.currentPage}
                  inputMode='numeric'
                  placeholder={t('readingPaceCurrent')}
                  onChangeText={(value) => update(book.bookId, { currentPage: value.replace(/[^\d]/g, '') })}
                />
              </View>
              <View style={styles.field}>
                <Input
                  value={entry.perDay}
                  inputMode='numeric'
                  placeholder={t('readingPacePerDay')}
                  onChangeText={(value) => update(book.bookId, { perDay: value.replace(/[^\d]/g, '') })}
                />
              </View>
            </View>
            <Text style={styles.result}>{result}</Text>
          </View>
        );
      })}
    </ScrollView>
  );
};

export default ReadingPace;
