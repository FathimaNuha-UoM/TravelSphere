import type { NativeStackScreenProps } from '@react-navigation/native-stack';
import { useEffect, useRef, useState } from 'react';
import {
  Alert,
  KeyboardAvoidingView,
  Platform,
  StyleSheet,
  Text,
  View,
} from 'react-native';
import { Button, Card, EmptyState, ErrorState, Input, LoadingState, Screen } from '../../../components';
import { useAppDispatch, useAppSelector } from '../../auth/state/hooks';
import { spacing, typography } from '../../../theme';
import { useAppTheme } from '../../../theme/hooks';
import type { ThemeColors } from '../../../theme/colors';
import type { DiscoverStackParamList } from '../../../navigation/types';
import { JournalPhotoPreview } from '../components/JournalPhotoPreview';
import { JournalStorageNotice } from '../components/JournalStorageNotice';
import {
  deleteJournalEntry,
  hydrateJournal,
  retryJournalStorage,
  saveJournalEntry,
  type JournalStatus,
} from '../state/journalSlice';
import { selectJournalEntryByCountryId } from '../state/selectors';
import { pickJournalPhoto, type PickedJournalPhoto } from '../services/journalImagePicker';
import { JOURNAL_NOTE_LIMIT, type JournalEntry } from '../types';

type Props = NativeStackScreenProps<DiscoverStackParamList, 'TravelJournal'>;

function createStyles(colors: ThemeColors) {
  return StyleSheet.create({
    keyboardAvoiding: {
      flex: 1,
    },
    screenFrame: {
      flex: 1,
    },
    content: {
      flexGrow: 1,
      paddingBottom: spacing['2xl'],
    },
    backButton: {
      alignSelf: 'flex-start',
      marginBottom: spacing.sm,
      paddingHorizontal: spacing.sm,
    },
    heading: {
      gap: spacing.xs,
    },
    eyebrow: {
      color: colors.primaryText,
      fontSize: typography.fontSize.xs,
      fontWeight: typography.fontWeight.bold,
      letterSpacing: 0.8,
    },
    title: {
      color: colors.secondary,
      fontSize: typography.fontSize.title,
      fontWeight: typography.fontWeight.bold,
    },
    subtitle: {
      color: colors.mutedText,
      fontSize: typography.fontSize.sm,
    },
    editorCard: {
      gap: spacing.md,
    },
    noteInput: {
      minHeight: 176,
    },
    counter: {
      alignSelf: 'flex-end',
      color: colors.mutedText,
      fontSize: typography.fontSize.xs,
    },
    photoSection: {
      gap: spacing.sm,
    },
    photoPreview: {
      width: '100%',
      minHeight: 220,
    },
    photoActions: {
      flexDirection: 'row',
      flexWrap: 'wrap',
      gap: spacing.sm,
    },
    photoButton: {
      flexGrow: 1,
    },
    hint: {
      color: colors.mutedText,
      fontSize: typography.fontSize.sm,
      lineHeight: typography.lineHeight.normal,
    },
    updatedAt: {
      color: colors.mutedText,
      fontSize: typography.fontSize.xs,
    },
    snackbar: {
      position: 'absolute',
      left: spacing.lg,
      right: spacing.lg,
      bottom: spacing.lg,
      paddingHorizontal: spacing.lg,
      paddingVertical: spacing.md,
      borderRadius: 14,
      backgroundColor: colors.secondarySurface,
      shadowColor: colors.shadow,
      shadowOffset: { width: 0, height: 4 },
      shadowOpacity: 0.18,
      shadowRadius: 10,
      elevation: 5,
    },
    snackbarText: {
      color: colors.onSecondarySurface,
      fontSize: typography.fontSize.sm,
      fontWeight: typography.fontWeight.semibold,
      textAlign: 'center',
    },
  });
}

function formatUpdatedDate(timestamp: number): string {
  const date = new Date(timestamp);
  const day = `${date.getDate()}`.padStart(2, '0');
  const month = `${date.getMonth() + 1}`.padStart(2, '0');
  return `Updated ${day}/${month}/${date.getFullYear()}`;
}

export function TravelJournalScreen({ navigation, route }: Props) {
  const { countryId } = route.params;
  const userId = useAppSelector((state) => state.auth.user?.id ?? null);
  const journalStatus = useAppSelector((state) => state.journal.status);
  const journalError = useAppSelector((state) => state.journal.error);
  const entry = useAppSelector((state) =>
    selectJournalEntryByCountryId(state, countryId),
  );
  const isFavorite = useAppSelector((state) =>
    state.favourites.countries.some((country) => country.countryId === countryId),
  );

  return (
    <TravelJournalEditor
      countryId={countryId}
      entry={entry}
      isFavorite={isFavorite}
      journalError={journalError}
      journalStatus={journalStatus}
      navigation={navigation}
      userId={userId}
    />
  );
}

interface TravelJournalEditorProps {
  countryId: string;
  entry: JournalEntry | undefined;
  isFavorite: boolean;
  journalError: string | null;
  journalStatus: JournalStatus;
  navigation: Props['navigation'];
  userId: number | null;
}

function TravelJournalEditor({
  countryId,
  entry,
  isFavorite,
  journalError,
  journalStatus,
  navigation,
  userId,
}: TravelJournalEditorProps) {
  const { styles } = useAppTheme(createStyles);
  const dispatch = useAppDispatch();
  const [note, setNote] = useState(entry?.note ?? '');
  const [lastEntry, setLastEntry] = useState(entry);
  const [savedSnapshot, setSavedSnapshot] = useState(() => ({
    note: entry?.note ?? '',
    photoPath: entry?.photoUri ?? null,
  }));
  const [hasSavedJournal, setHasSavedJournal] = useState(Boolean(entry));
  const [savedUpdatedAt, setSavedUpdatedAt] = useState<number | null>(
    entry?.updatedAt ?? null,
  );
  const [selectedPhoto, setSelectedPhoto] = useState<PickedJournalPhoto | null>(null);
  const [photoRemoved, setPhotoRemoved] = useState(false);
  const [isPickingPhoto, setIsPickingPhoto] = useState(false);
  const [isSaving, setIsSaving] = useState(false);
  const [photoError, setPhotoError] = useState<string | null>(null);
  const [actionError, setActionError] = useState<string | null>(null);
  const [snackbarMessage, setSnackbarMessage] = useState<string | null>(null);
  const snackbarTimeout = useRef<ReturnType<typeof setTimeout> | null>(null);
  const savedPhotoUri = entry?.photoUri ?? null;
  const previewUri = selectedPhoto?.uri ?? (photoRemoved ? null : savedPhotoUri);
  const hasPhoto = previewUri !== null;
  const isDirty = note !== savedSnapshot.note || previewUri !== savedSnapshot.photoPath;
  const updatedAt = hasSavedJournal
    ? savedUpdatedAt ?? entry?.updatedAt ?? null
    : null;

  if (entry !== lastEntry) {
    setLastEntry(entry);
    if (entry) {
      const snapshot = { note: entry.note, photoPath: entry.photoUri };
      setNote(snapshot.note);
      setSavedSnapshot(snapshot);
      setHasSavedJournal(true);
      setSavedUpdatedAt(entry.updatedAt);
      setSelectedPhoto(null);
      setPhotoRemoved(false);
    } else if (lastEntry) {
      setNote('');
      setSavedSnapshot({ note: '', photoPath: null });
      setHasSavedJournal(false);
      setSavedUpdatedAt(null);
      setSelectedPhoto(null);
      setPhotoRemoved(false);
    }
  }

  useEffect(
    () => () => {
      if (snackbarTimeout.current) {
        clearTimeout(snackbarTimeout.current);
      }
    },
    [],
  );

  const showSnackbar = (message: string) => {
    if (snackbarTimeout.current) {
      clearTimeout(snackbarTimeout.current);
    }
    setSnackbarMessage(message);
    snackbarTimeout.current = setTimeout(() => {
      setSnackbarMessage(null);
      snackbarTimeout.current = null;
    }, 2_000);
  };

  const retryStorage = () => {
    if (userId === null) {
      return;
    }

    if (journalStatus === 'error') {
      void dispatch(hydrateJournal(userId));
    } else {
      void dispatch(retryJournalStorage(userId));
    }
  };

  const choosePhoto = async (source: 'camera' | 'gallery') => {
    setPhotoError(null);
    setIsPickingPhoto(true);
    try {
      const photo = await pickJournalPhoto(source);
      if (photo) {
        setSelectedPhoto(photo);
        setPhotoRemoved(false);
      }
    } catch (error) {
      setPhotoError(
        error instanceof Error ? error.message : 'Could not open the selected photo source.',
      );
    } finally {
      setIsPickingPhoto(false);
    }
  };

  const handleSave = async () => {
    if (userId === null || !isDirty) {
      return;
    }

    setActionError(null);
    setIsSaving(true);
    try {
      if (!note.trim() && !hasPhoto && hasSavedJournal) {
        await dispatch(deleteJournalEntry({ userId, countryId })).unwrap();
        setNote('');
        setSavedSnapshot({ note: '', photoPath: null });
        setHasSavedJournal(false);
        setSavedUpdatedAt(null);
        setSelectedPhoto(null);
        setPhotoRemoved(false);
        showSnackbar('Travel Journal deleted');
        return;
      }

      const result = await dispatch(
        saveJournalEntry({
          userId,
          countryId,
          note,
          photo: selectedPhoto,
          removePhoto: photoRemoved,
        }),
      ).unwrap();
      if (!result.entry) {
        throw new Error('The saved travel journal could not be refreshed.');
      }

      const snapshot = {
        note: result.entry.note,
        photoPath: result.entry.photoUri,
      };
      setNote(snapshot.note);
      setSavedSnapshot(snapshot);
      setHasSavedJournal(true);
      setSavedUpdatedAt(result.entry.updatedAt);
      setSelectedPhoto(null);
      setPhotoRemoved(false);
      setPhotoError(null);
      showSnackbar('Travel Journal saved');
    } catch (error) {
      if (error instanceof Error) {
        setActionError(error.message);
      }
      // The rejected thunk updates journal.error, which is displayed below.
    } finally {
      setIsSaving(false);
    }
  };

  const handleDelete = async () => {
    if (userId === null) {
      return;
    }

    setActionError(null);
    setIsSaving(true);
    try {
      await dispatch(deleteJournalEntry({ userId, countryId })).unwrap();
      setNote('');
      setSavedSnapshot({ note: '', photoPath: null });
      setHasSavedJournal(false);
      setSavedUpdatedAt(null);
      setSelectedPhoto(null);
      setPhotoRemoved(false);
      setPhotoError(null);
      showSnackbar('Travel Journal deleted');
    } catch (error) {
      if (error instanceof Error) {
        setActionError(error.message);
      }
      // The rejected thunk updates journal.error, which is displayed below.
    } finally {
      setIsSaving(false);
    }
  };

  const confirmDelete = () => {
    Alert.alert(
      'Delete travel journal?',
      'This permanently deletes your note and saved photo for this country.',
      [
        { text: 'Cancel', style: 'cancel' },
        { text: 'Delete', style: 'destructive', onPress: () => void handleDelete() },
      ],
    );
  };

  const cancelEditing = () => {
    setNote(savedSnapshot.note);
    setSelectedPhoto(null);
    setPhotoRemoved(false);
    setPhotoError(null);
    setActionError(null);
  };

  const handleBack = () => {
    if (!isDirty) {
      navigation.goBack();
      return;
    }

    Alert.alert(
      'Discard unsaved changes?',
      'Your unsaved note or photo changes will be lost.',
      [
        { text: 'Cancel', style: 'cancel' },
        { text: 'Discard', style: 'destructive', onPress: () => navigation.goBack() },
      ],
    );
  };

  return (
    <KeyboardAvoidingView
      behavior={Platform.OS === 'ios' ? 'padding' : undefined}
      keyboardVerticalOffset={Platform.OS === 'ios' ? 88 : 0}
      style={styles.keyboardAvoiding}
    >
      <View style={styles.screenFrame}>
        <Screen
          edges={['left', 'right', 'bottom']}
          scrollable
          contentContainerStyle={styles.content}
          scrollViewProps={{ keyboardDismissMode: 'on-drag' }}
        >
          <Button
            disabled={isSaving}
            icon="arrow-left"
            onPress={handleBack}
            style={styles.backButton}
            title="Back to country"
            variant="ghost"
          />

          {!isFavorite ? (
            <EmptyState
              actionLabel="Back to country"
              icon="heart"
              message="Travel journals are available only for countries in your Favourites."
              onAction={() => navigation.goBack()}
              title="Add this country to Favourites first"
            />
          ) : journalStatus === 'loading' ? (
            <LoadingState message="Loading your travel journal..." />
          ) : journalStatus === 'error' ? (
            <ErrorState
              actionLabel="Retry"
              message={journalError ?? 'Could not load your travel journal.'}
              onAction={retryStorage}
              title="Travel journal unavailable"
            />
          ) : (
            <>
              <View style={styles.heading}>
                <Text style={styles.eyebrow}>YOUR TRAVEL JOURNAL</Text>
                <Text style={styles.title}>
                  {entry ? 'Your memories' : 'Start a travel journal'}
                </Text>
                <Text style={styles.subtitle}>Country code · {countryId}</Text>
              </View>

              {journalError ? (
                <JournalStorageNotice
                  error={journalError}
                  onRetry={retryStorage}
                  status={journalStatus}
                />
              ) : null}
              {photoError ? (
                <ErrorState message={photoError} title="Could not open photos" />
              ) : null}
              {actionError ? (
                <ErrorState message={actionError} title="Could not update your journal" />
              ) : null}

              <Card style={styles.editorCard}>
                <Input
                  accessibilityLabel="Personal travel note"
                  editable={!isSaving}
                  inputStyle={styles.noteInput}
                  label="Your personal note"
                  maxLength={JOURNAL_NOTE_LIMIT}
                  multiline
                  numberOfLines={6}
                  onChangeText={setNote}
                  placeholder="What would you like to remember about this place?"
                  textAlignVertical="top"
                  value={note}
                />
                <Text style={styles.counter}>
                  {note.length}/{JOURNAL_NOTE_LIMIT} characters
                </Text>

                {previewUri ? (
                  <View style={styles.photoSection}>
                    <JournalPhotoPreview
                      key={previewUri}
                      style={styles.photoPreview}
                      uri={previewUri}
                    />
                    <Button
                      disabled={isSaving}
                      icon="trash-2"
                      onPress={() => {
                        setSelectedPhoto(null);
                        setPhotoRemoved(true);
                      }}
                      title="Remove photo"
                      variant="ghost"
                    />
                  </View>
                ) : null}
                <View style={styles.photoActions}>
                  <Button
                    disabled={isPickingPhoto || isSaving}
                    icon="camera"
                    loading={isPickingPhoto}
                    onPress={() => void choosePhoto('camera')}
                    style={styles.photoButton}
                    title={previewUri ? 'Replace with Camera' : 'Take Photo'}
                    variant="outline"
                  />
                  <Button
                    disabled={isPickingPhoto || isSaving}
                    icon="image"
                    onPress={() => void choosePhoto('gallery')}
                    style={styles.photoButton}
                    title={previewUri ? 'Replace from Gallery' : 'Choose from Gallery'}
                    variant="outline"
                  />
                </View>

                <Text style={styles.hint}>
                  Save a note, a photo, or both. Your journal is private to your account on this
                  device.
                </Text>
                {updatedAt !== null ? (
                  <Text style={styles.updatedAt}>{formatUpdatedDate(updatedAt)}</Text>
                ) : null}
                {isDirty ? (
                  <Button
                    disabled={isSaving}
                    icon="save"
                    loading={isSaving}
                    onPress={() => void handleSave()}
                    title={hasSavedJournal ? 'Update Travel Journal' : 'Save Travel Journal'}
                  />
                ) : hasSavedJournal ? (
                  <Button disabled icon="save" title="Save Travel Journal" variant="secondary" />
                ) : null}
                {hasSavedJournal ? (
                  <Button
                    disabled={isSaving}
                    icon="trash-2"
                    onPress={confirmDelete}
                    title="Delete Travel Journal"
                    variant="ghost"
                  />
                ) : null}
                {isDirty ? (
                  <Button
                    disabled={isSaving}
                    onPress={cancelEditing}
                    title="Discard unsaved changes"
                    variant="outline"
                  />
                ) : null}
              </Card>
            </>
          )}
        </Screen>
        {snackbarMessage ? (
          <View accessibilityRole="alert" style={styles.snackbar}>
            <Text style={styles.snackbarText}>{snackbarMessage}</Text>
          </View>
        ) : null}
      </View>
    </KeyboardAvoidingView>
  );
}
