import * as ImagePicker from 'expo-image-picker';
import { useState } from 'react';
import { Image, Linking, Pressable, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { styles } from '../styles/PhotoScreen.styles';
import type { PhotoScreenProps } from '../types/photo';

export default function PhotoScreen({ onClose }: PhotoScreenProps) {
  const [photoUri, setPhotoUri] = useState<string | null>(null);
  const [cameraBlocked, setCameraBlocked] = useState(false);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);

  // Opens the camera or the gallery and keeps the photo unless the user cancelled.
  async function choosePhoto(open: () => Promise<ImagePicker.ImagePickerResult>) {
    const result = await open();
    if (!result.canceled) setPhotoUri(result.assets[0].uri);
  }

  async function takePhoto() {
    setErrorMessage(null);
    try {
      const permission = await ImagePicker.requestCameraPermissionsAsync();
      setCameraBlocked(!permission.granted);
      if (permission.granted) {
        await choosePhoto(() => ImagePicker.launchCameraAsync({ mediaTypes: ['images'] }));
      }
    } catch {
      setErrorMessage('The camera could not be opened. Try again.');
    }
  }

  async function pickPhoto() {
    setErrorMessage(null);
    try {
      await choosePhoto(() => ImagePicker.launchImageLibraryAsync({ mediaTypes: ['images'] }));
    } catch {
      setErrorMessage('The gallery could not be opened. Try again.');
    }
  }

  return (
    <SafeAreaView style={styles.screen}>
      <View style={styles.preview}>
        {photoUri ? (
          <Image
            source={{ uri: photoUri }}
            style={styles.photo}
            resizeMode="contain"
            accessibilityLabel="Selected photo"
          />
        ) : (
          <Text>Take or choose a photo of your groceries.</Text>
        )}
      </View>

      {errorMessage && <Text style={styles.message}>{errorMessage}</Text>}
      {cameraBlocked && (
        <>
          <Text style={styles.message}>Camera access is needed to take a photo.</Text>
          <Pressable style={styles.button} onPress={() => Linking.openSettings()}>
            <Text style={styles.buttonText}>Open settings</Text>
          </Pressable>
        </>
      )}

      <Pressable style={styles.button} onPress={takePhoto}>
        <Text style={styles.buttonText}>Take photo</Text>
      </Pressable>
      <Pressable style={styles.button} onPress={pickPhoto}>
        <Text style={styles.buttonText}>Choose from gallery</Text>
      </Pressable>
      <Pressable style={styles.button} onPress={onClose}>
        <Text style={styles.buttonText}>Close</Text>
      </Pressable>
    </SafeAreaView>
  );
}
