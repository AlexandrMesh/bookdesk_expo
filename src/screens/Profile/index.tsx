import React, { FC, useState } from 'react';

import { Alert, ScrollView, Text, View } from 'react-native';

import { useNavigation } from '@react-navigation/native';
import { useTranslation } from 'react-i18next';

import { useAppDispatch, useAppSelector } from '~hooks';

import { ABOUT_ROUTE, READING_PACE_ROUTE } from '~constants/routes';
import { SECONDARY } from '~constants/themes';
import { useAppUpdates } from '~hooks/useAppUpdates';
import { resetData } from '~redux/actions/authActions';
import { getRegistered, getUserId, getUserEmail } from '~redux/selectors/auth';
import { useThemedStyles } from '~theme/useThemedStyles';
import Button from '~UI/Button';
import { shareDatabaseExcel } from '~utils/exportDatabaseExcel';

import LanguageSettings from './LanguageSettings';
import createStyles from './styles';
import ThemeSettings from './ThemeSettings';

type Props = {
  isUpdateAvailable?: boolean;
  googlePlayUrl: string;
};

const Profile: FC<Props> = ({ isUpdateAvailable }) => {
  const { t, i18n } = useTranslation(['profile', 'common', 'app']);
  const navigation = useNavigation<any>();
  const styles = useThemedStyles(createStyles);

  const { language } = i18n;

  const dispatch = useAppDispatch();
  const _resetData = () => {
    Alert.alert(
      t('resetDataTitle'),
      t('resetDataConfirm'),
      [
        {
          text: t('common:cancel', { defaultValue: 'Отмена' }),
          style: 'cancel',
        },
        {
          text: t('resetData'),
          style: 'destructive',
          onPress: async () => {
            try {
              await dispatch(resetData()).unwrap();
              Alert.alert(t('resetDataTitle'), t('resetDataSuccess'));
            } catch (error) {
              Alert.alert(t('resetDataTitle'), t('resetDataError'));
              console.error('Error resetting data:', error);
            }
          },
        },
      ],
      { cancelable: true },
    );
  };

  const [exportingExcel, setExportingExcel] = useState(false);
  const exportExcel = async () => {
    if (exportingExcel) return;
    setExportingExcel(true);
    try {
      await shareDatabaseExcel(language);
    } catch (error) {
      console.error('Excel export failed', error);
      Alert.alert(t('exportExcelFailedTitle'), t('exportExcelFailed'));
    } finally {
      setExportingExcel(false);
    }
  };

  const email = useAppSelector(getUserEmail);
  const registered = useAppSelector(getRegistered);
  const userId = useAppSelector(getUserId);
  const { handleUpdate, isDownloading, latestVersion, currentVersion } = useAppUpdates();

  // Проверяем, является ли пользователь гостевым (нет email)
  const isGuestUser = !email || email.trim() === '';

  return (
    <View style={styles.container}>
      <View style={styles.profile}>
        <Text style={styles.label}>
          {t('userId')} <Text style={styles.value}>{userId || '—'}</Text>
        </Text>
        {!isGuestUser && (
          <Text style={styles.label}>
            {t('email')} <Text style={styles.value}>{email}</Text>
          </Text>
        )}
        {registered && (
          <Text style={styles.label}>
            {t('registered')} <Text style={styles.value}>{new Date(Number(registered)).toLocaleDateString(language)}</Text>
          </Text>
        )}
        <View>
          <Text style={[styles.label, styles.mTop]}>{t('app:appLanguage')}</Text>
          <LanguageSettings buttonStyle={styles.languageButton} buttonLabelStyle={styles.languageButtonTitle} />
        </View>
        <ThemeSettings buttonStyle={styles.themeButton} buttonLabelStyle={styles.themeButtonTitle} />
      </View>
      <View style={styles.buttonsWrapper}>
        <View style={styles.buttons}>
          <ScrollView>
            {isUpdateAvailable && (
              <View style={styles.marginBottom}>
                <Text style={[styles.updateLabel]}>{t('newVersionAvailable')}</Text>
                {latestVersion && (
                  <Text style={[styles.versionInfo]}>
                    {currentVersion} → {latestVersion}
                  </Text>
                )}
                <Button
                  disabled={isDownloading}
                  style={styles.profileButton}
                  titleStyle={styles.profileButtonTitle}
                  onPress={handleUpdate}
                  title={isDownloading ? t('common:downloading') : t('common:update')}
                />
              </View>
            )}
            <Button
              theme={SECONDARY}
              style={[styles.marginBottom, styles.profileButton]}
              titleStyle={styles.profileButtonTitle}
              onPress={() => navigation.navigate(READING_PACE_ROUTE)}
              title={t('readingPace')}
            />
            <Button
              theme={SECONDARY}
              disabled={exportingExcel}
              style={[styles.marginBottom, styles.profileButton]}
              titleStyle={styles.profileButtonTitle}
              onPress={exportExcel}
              title={exportingExcel ? t('exportExcelBusy') : t('exportExcel')}
            />
            <Button
              theme={SECONDARY}
              style={[styles.marginBottom, styles.profileButton]}
              titleStyle={styles.profileButtonTitle}
              onPress={() => navigation.navigate(ABOUT_ROUTE)}
              title={t('aboutApp')}
            />
            <Button
              theme={SECONDARY}
              style={styles.profileButton}
              titleStyle={styles.profileButtonTitle}
              onPress={_resetData}
              title={t('resetData')}
            />
          </ScrollView>
        </View>
      </View>
    </View>
  );
};

export default Profile;
