import * as ImagePicker from 'expo-image-picker';
import { Alert, Linking, type AlertButton } from 'react-native';

export interface PickedJournalPhoto {
  uri: string;
  mimeType: string | null;
}

type PhotoSource = 'camera' | 'gallery';

async function ensurePermission(source: PhotoSource): Promise<boolean> {
  const current =
    source === 'camera'
      ? await ImagePicker.getCameraPermissionsAsync()
      : await ImagePicker.getMediaLibraryPermissionsAsync();
  const permission =
    current.granted || !current.canAskAgain
      ? current
      : source === 'camera'
        ? await ImagePicker.requestCameraPermissionsAsync()
        : await ImagePicker.requestMediaLibraryPermissionsAsync();

  if (permission.granted) {
    return true;
  }

  const sourceLabel = source === 'camera' ? 'camera' : 'photo library';
  const buttons: AlertButton[] = [{ text: 'OK', style: 'cancel' }];
  if (!permission.canAskAgain) {
    buttons.unshift({
      text: 'Open Settings',
      style: 'default',
      onPress: () => {
        void Linking.openSettings().catch(() => {
          Alert.alert('Settings unavailable', 'Please enable access in your device settings.');
        });
      },
    });
  }

  Alert.alert(
    `${sourceLabel === 'camera' ? 'Camera' : 'Photo library'} permission required`,
    `Allow TravelSphere to access your ${sourceLabel} to attach a journal photo.`,
    buttons,
  );
  return false;
}

export async function pickJournalPhoto(
  source: PhotoSource,
): Promise<PickedJournalPhoto | null> {
  if (!(await ensurePermission(source))) {
    return null;
  }

  const options: ImagePicker.ImagePickerOptions = {
    mediaTypes: ['images'],
    allowsEditing: true,
    aspect: [4, 3] as [number, number],
    quality: 0.85,
    base64: false,
  };
  const result =
    source === 'camera'
      ? await ImagePicker.launchCameraAsync(options)
      : await ImagePicker.launchImageLibraryAsync(options);

  if (result.canceled || !result.assets[0]) {
    return null;
  }

  return {
    uri: result.assets[0].uri,
    mimeType: result.assets[0].mimeType ?? null,
  };
}
