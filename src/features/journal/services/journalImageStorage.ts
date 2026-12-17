import { Directory, File, Paths } from 'expo-file-system';
import type { PickedJournalPhoto } from './journalImagePicker';

const journalImagesDirectory = new Directory(Paths.document, 'travel-journal');

function getExtension(mimeType: string | null): string {
  const extension = mimeType?.toLowerCase().split('/')[1]?.replace(/[^a-z0-9]/g, '');
  return extension || 'jpg';
}

function safeCountryId(countryId: string): string {
  return countryId.replace(/[^a-z0-9_-]/gi, '_');
}

export async function copyJournalPhoto(
  photo: PickedJournalPhoto,
  userId: number,
  countryId: string,
): Promise<string> {
  const source = new File(photo.uri);
  if (!source.exists) {
    throw new Error('The selected photo is no longer available. Please choose it again.');
  }

  journalImagesDirectory.create({ idempotent: true, intermediates: true });

  const uniqueName = `${userId}-${safeCountryId(countryId)}-${Date.now()}-${Math.random()
    .toString(36)
    .slice(2, 8)}.${getExtension(photo.mimeType ?? null)}`;
  const destination = new File(journalImagesDirectory, uniqueName);
  try {
    await source.copy(destination);
    if (!destination.exists) {
      throw new Error('The selected photo could not be copied to journal storage.');
    }
    return destination.uri;
  } catch (error) {
    try {
      if (destination.exists) {
        destination.delete();
      }
    } catch (cleanupError) {
      const message = error instanceof Error ? error.message : 'Could not copy the selected photo.';
      const cleanupMessage =
        cleanupError instanceof Error ? cleanupError.message : 'Could not remove the partial photo.';
      throw new Error(`${message} ${cleanupMessage}`);
    }
    throw error;
  }
}

export async function deleteJournalPhoto(uri: string): Promise<void> {
  const directoryUri = journalImagesDirectory.uri.endsWith('/')
    ? journalImagesDirectory.uri
    : `${journalImagesDirectory.uri}/`;
  if (!uri.startsWith(directoryUri)) {
    throw new Error('Refusing to delete a photo outside the journal storage folder.');
  }

  const file = new File(uri);
  if (file.exists) {
    file.delete();
  }
}
