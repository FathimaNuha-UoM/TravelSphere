import type { NativeStackScreenProps } from '@react-navigation/native-stack';
import { useState } from 'react';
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
import { colors, spacing, typography } from '../../../theme';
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
      key={`${countryId}:${entry?.updatedAt ?? 'new'}`}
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
  const dispatch = useAppDispatch();
  const [note, setNote] = useState(entry?.note ?? '');
  const [selectedPhoto, setSelectedPhoto] = useState<PickedJournalPhoto | null>(null);
  const [photoRemoved, setPhotoRemoved] = useState(false);
  const [isEditing, setIsEditing] = useState(false);
  const [isPickingPhoto, setIsPickingPhoto] = useState(false);
  const [isSaving, setIsSaving] = useState(false);
  const [photoError, setPhotoError] = useState<string | null>(null);
  const savedPhotoUri = entry?.photoUri ?? null;
  const previewUri = selectedPhoto?.uri ?? (photoRemoved ? null : savedPhotoUri);
  const hasPhoto = previewUri !== null;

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
    if (userId === null) {
      return;
    }

    setIsSaving(true);
    try {
      await dispatch(
        saveJournalEntry({
          userId,
          countryId,
          note,
          photo: selectedPhoto,
          removePhoto: photoRemoved,
        }),
      ).unwrap();
      setIsEditing(false);
    } catch {
      // The rejected thunk updates journal.error, which is displayed below.
    } finally {
      setIsSaving(false);
    }
  };

  const handleDelete = async () => {
    if (userId === null) {
      return;
    }

    try {
      await dispatch(deleteJournalEntry({ userId, countryId })).unwrap();
      navigation.goBack();
    } catch {
      // The rejected thunk updates journal.error, which is displayed below.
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
    if (!entry) {
      navigation.goBack();
      return;
    }
    setNote(entry.note);
    setSelectedPhoto(null);
    setPhotoRemoved(false);
    setPhotoError(null);
    setIsEditing(false);
  };

  return (
    <KeyboardAvoidingView
      behavior={Platform.OS === 'ios' ? 'padding' : undefined}
      keyboardVerticalOffset={Platform.OS === 'ios' ? 88 : 0}
      style={styles.keyboardAvoiding}
    >
      <Screen
        edges={['left', 'right', 'bottom']}
        scrollable
        contentContainerStyle={styles.content}
        scrollViewProps={{ keyboardDismissMode: 'on-drag' }}
      >
        <Button
          icon="arrow-left"
          onPress={() => navigation.goBack()}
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
            {photoError ? <ErrorState message={photoError} title="Could not open photos" /> : null}

            {isEditing ? (
              <Card style={styles.editorCard}>
                <Input
                  accessibilityLabel="Personal travel note"
                  label="Your note"
                  maxLength={JOURNAL_NOTE_LIMIT}
                  multiline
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
                    disabled={isPickingPhoto}
                    icon="camera"
                    loading={isPickingPhoto}
                    onPress={() => void choosePhoto('camera')}
                    style={styles.photoButton}
                    title={previewUri ? 'Replace with Camera' : 'Take Photo'}
                    variant="outline"
                  />
                  <Button
                    disabled={isPickingPhoto}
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
                <Button
                  disabled={!note.trim() && !hasPhoto}
                  icon="save"
                  loading={isSaving}
                  onPress={() => void handleSave()}
                  title="Save Travel Journal"
                />
                {entry ? (
                  <Button
                    disabled={isSaving}
                    onPress={cancelEditing}
                    title="Cancel"
                    variant="ghost"
                  />
                ) : null}
              </Card>
            ) : entry ? (
              <Card style={styles.entryCard}>
                {entry.note ? <Text style={styles.note}>{entry.note}</Text> : null}
                {entry.photoUri ? (
                  <JournalPhotoPreview
                    key={entry.photoUri}
                    style={styles.photoPreview}
                    uri={entry.photoUri}
                  />
                ) : null}
                <Text style={styles.updatedAt}>
                  Updated {new Date(entry.updatedAt).toLocaleDateString()}
                </Text>
                <Button
                  icon="edit-3"
                  onPress={() => setIsEditing(true)}
                  title="Edit Travel Journal"
                  variant="outline"
                />
                <Button
                  icon="trash-2"
                  onPress={confirmDelete}
                  title="Delete Travel Journal"
                  variant="ghost"
                />
              </Card>
            ) : (
              <EmptyState
                actionLabel="Create your journal"
                icon="book-open"
                message="Keep a personal note or a photo from your travels here."
                onAction={() => setIsEditing(true)}
                title="No journal entry yet"
              />
            )}
          </>
        )}
      </Screen>
    </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({
  keyboardAvoiding: {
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
    color: colors.primary,
    fontSize: typography.fontSize.xs,
    fontWeight: typography.fontWeight.bold,
    letterSpacing: 0.8,
  },
  title: {
    color: colors.secondary,
    fontSize: typography.fontSize.xl,
    fontWeight: typography.fontWeight.bold,
  },
  subtitle: {
    color: colors.mutedText,
    fontSize: typography.fontSize.sm,
  },
  editorCard: {
    gap: spacing.md,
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
  entryCard: {
    gap: spacing.md,
  },
  note: {
    color: colors.secondary,
    fontSize: typography.fontSize.md,
    lineHeight: typography.lineHeight.normal,
  },
  updatedAt: {
    color: colors.mutedText,
    fontSize: typography.fontSize.xs,
  },
});
