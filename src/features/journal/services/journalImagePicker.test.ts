// Runtime validation coverage for denied permissions and cancelled photo selection.
import * as ImagePicker from 'expo-image-picker';
import { Alert } from 'react-native';
import { pickJournalPhoto } from './journalImagePicker';

jest.mock('expo-image-picker', () => ({
  getCameraPermissionsAsync: jest.fn(),
  getMediaLibraryPermissionsAsync: jest.fn(),
  requestCameraPermissionsAsync: jest.fn(),
  requestMediaLibraryPermissionsAsync: jest.fn(),
  launchCameraAsync: jest.fn(),
  launchImageLibraryAsync: jest.fn(),
  PermissionStatus: { GRANTED: 'granted', DENIED: 'denied' },
}));

const deniedPermission: ImagePicker.PermissionResponse = {
  status: ImagePicker.PermissionStatus.DENIED,
  expires: 'never',
  granted: false,
  canAskAgain: false,
};

describe('journal photo permissions', () => {
  let alertSpy: jest.SpyInstance;

  beforeEach(() => {
    jest.clearAllMocks();
    alertSpy = jest.spyOn(Alert, 'alert').mockImplementation(() => undefined);
  });

  afterEach(() => {
    alertSpy.mockRestore();
  });

  it('does not open the gallery after permission is permanently denied', async () => {
    jest.mocked(ImagePicker.getMediaLibraryPermissionsAsync).mockResolvedValue(deniedPermission);

    await expect(pickJournalPhoto('gallery')).resolves.toBeNull();

    expect(ImagePicker.requestMediaLibraryPermissionsAsync).not.toHaveBeenCalled();
    expect(ImagePicker.launchImageLibraryAsync).not.toHaveBeenCalled();
    expect(alertSpy).toHaveBeenCalledWith(
      'Photo library permission required',
      expect.stringContaining('photo library'),
      expect.arrayContaining([expect.objectContaining({ text: 'Open Settings' })]),
    );
  });

  it('requests camera permission when it can still be requested', async () => {
    jest.mocked(ImagePicker.getCameraPermissionsAsync).mockResolvedValue({
      ...deniedPermission,
      canAskAgain: true,
    });
    jest.mocked(ImagePicker.requestCameraPermissionsAsync).mockResolvedValue(deniedPermission);

    await expect(pickJournalPhoto('camera')).resolves.toBeNull();

    expect(ImagePicker.requestCameraPermissionsAsync).toHaveBeenCalledTimes(1);
    expect(ImagePicker.launchCameraAsync).not.toHaveBeenCalled();
    expect(alertSpy).toHaveBeenCalledWith(
      'Camera permission required',
      expect.stringContaining('camera'),
      expect.arrayContaining([expect.objectContaining({ text: 'Open Settings' })]),
    );
  });

  it('treats a cancelled gallery selection as no photo', async () => {
    jest.mocked(ImagePicker.getMediaLibraryPermissionsAsync).mockResolvedValue({
      ...deniedPermission,
      status: ImagePicker.PermissionStatus.GRANTED,
      granted: true,
    });
    jest.mocked(ImagePicker.launchImageLibraryAsync).mockResolvedValue({
      canceled: true,
      assets: null,
    });

    await expect(pickJournalPhoto('gallery')).resolves.toBeNull();
  });
});
