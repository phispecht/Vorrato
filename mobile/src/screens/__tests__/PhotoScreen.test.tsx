import { fireEvent, render, screen } from '@testing-library/react-native';
import * as ImagePicker from 'expo-image-picker';
import { Linking } from 'react-native';
import PhotoScreen from '../PhotoScreen';

// Camera and gallery are native phone features, so they are replaced.
jest.mock('expo-image-picker', () => ({
  requestCameraPermissionsAsync: jest.fn(),
  launchCameraAsync: jest.fn(),
  launchImageLibraryAsync: jest.fn(),
}));
jest.mock('react-native-safe-area-context', () =>
  jest.requireActual('react-native-safe-area-context/jest/mock').default,
);

type Result = ImagePicker.ImagePickerResult;
const photo = (uri: string) => ({ canceled: false, assets: [{ uri }] }) as Result;
const cancelled = { canceled: true, assets: null } as Result;

function allowCamera(granted: boolean) {
  jest
    .mocked(ImagePicker.requestCameraPermissionsAsync)
    .mockResolvedValue({ granted } as ImagePicker.CameraPermissionResponse);
}

const press = (label: string) => fireEvent.press(screen.getByText(label));
const shownUri = () => screen.queryByLabelText('Selected photo')?.props.source.uri;

describe('PhotoScreen', () => {
  const onClose = jest.fn();

  beforeEach(async () => {
    jest.resetAllMocks();
    allowCamera(true);
    await render(<PhotoScreen onClose={onClose} />);
  });

  it('starts without a photo', () => {
    expect(shownUri()).toBeUndefined();
    expect(screen.getByText('Take or choose a photo of your groceries.')).toBeOnTheScreen();
  });

  it('shows a photo taken with the camera, without cropping', async () => {
    jest.mocked(ImagePicker.launchCameraAsync).mockResolvedValue(photo('file:///camera.jpg'));
    await press('Take photo');

    expect(shownUri()).toBe('file:///camera.jpg');
    expect(ImagePicker.launchCameraAsync).toHaveBeenCalledWith({ mediaTypes: ['images'] });
  });

  it('shows a photo from the gallery without asking for camera access', async () => {
    jest.mocked(ImagePicker.launchImageLibraryAsync).mockResolvedValue(photo('file:///gallery.jpg'));
    await press('Choose from gallery');

    expect(shownUri()).toBe('file:///gallery.jpg');
    expect(ImagePicker.requestCameraPermissionsAsync).not.toHaveBeenCalled();
  });

  it('replaces the photo with a new one', async () => {
    jest.mocked(ImagePicker.launchImageLibraryAsync).mockResolvedValue(photo('file:///first.jpg'));
    jest.mocked(ImagePicker.launchCameraAsync).mockResolvedValue(photo('file:///second.jpg'));
    await press('Choose from gallery');
    await press('Take photo');

    expect(shownUri()).toBe('file:///second.jpg');
  });

  it('keeps the current photo when the user cancels', async () => {
    jest.mocked(ImagePicker.launchImageLibraryAsync).mockResolvedValue(photo('file:///first.jpg'));
    jest.mocked(ImagePicker.launchCameraAsync).mockResolvedValue(cancelled);
    await press('Choose from gallery');
    await press('Take photo');

    expect(shownUri()).toBe('file:///first.jpg');
  });

  it('explains refused camera access and opens the settings', async () => {
    const openSettings = jest.spyOn(Linking, 'openSettings').mockResolvedValue();
    allowCamera(false);
    await press('Take photo');

    expect(ImagePicker.launchCameraAsync).not.toHaveBeenCalled();
    expect(screen.getByText('Camera access is needed to take a photo.')).toBeOnTheScreen();
    await press('Open settings');
    expect(openSettings).toHaveBeenCalled();
  });

  it('removes the explanation once access is granted', async () => {
    jest.mocked(ImagePicker.launchCameraAsync).mockResolvedValue(cancelled);
    allowCamera(false);
    await press('Take photo');
    allowCamera(true);
    await press('Take photo');

    expect(screen.queryByText('Open settings')).not.toBeOnTheScreen();
  });

  it.each([
    ['Take photo', 'launchCameraAsync', 'The camera could not be opened. Try again.'],
    ['Choose from gallery', 'launchImageLibraryAsync', 'The gallery could not be opened. Try again.'],
  ] as const)('shows an error when "%s" fails, and clears it on retry', async (button, launch, message) => {
    jest.mocked(ImagePicker[launch]).mockRejectedValueOnce(new Error('failed'));
    await press(button);
    expect(screen.getByText(message)).toBeOnTheScreen();

    jest.mocked(ImagePicker[launch]).mockResolvedValue(cancelled);
    await press(button);
    expect(screen.queryByText(message)).not.toBeOnTheScreen();
  });

  it('asks to be closed', async () => {
    await press('Close');
    expect(onClose).toHaveBeenCalled();
  });
});
