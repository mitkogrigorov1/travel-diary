import { View, Text, Image, TouchableOpacity, Alert, StyleSheet } from 'react-native';
import * as ImagePicker from 'expo-image-picker';

export default function ImagePickerField({ uri, onChange }) {
  const pickFromGallery = async () => {
    const perm = await ImagePicker.requestMediaLibraryPermissionsAsync();
    if (!perm.granted) {
      Alert.alert('Permission needed', 'Please allow access to your photos.');
      return;
    }
    const result = await ImagePicker.launchImageLibraryAsync({
      mediaTypes: ['images'],
      allowsEditing: true,
      aspect: [4, 3],
      quality: 0.7,
    });
    if (!result.canceled) onChange(result.assets[0].uri);
  };

  const takePhoto = async () => {
    const perm = await ImagePicker.requestCameraPermissionsAsync();
    if (!perm.granted) {
      Alert.alert('Permission needed', 'Please allow access to your camera.');
      return;
    }
    const result = await ImagePicker.launchCameraAsync({
      allowsEditing: true,
      aspect: [4, 3],
      quality: 0.7,
    });
    if (!result.canceled) onChange(result.assets[0].uri);
  };

  const choose = () => {
    Alert.alert('Add photo', 'Choose a source', [
      { text: 'Camera', onPress: takePhoto },
      { text: 'Gallery', onPress: pickFromGallery },
      { text: 'Cancel', style: 'cancel' },
    ]);
  };

  return (
    <View style={styles.wrapper}>
      <Text style={styles.label}>Photo</Text>
      <TouchableOpacity style={styles.box} onPress={choose} activeOpacity={0.8}>
        {uri ? (
          <Image source={{ uri }} style={styles.image} />
        ) : (
          <Text style={styles.placeholder}>📷 Tap to add a photo</Text>
        )}
      </TouchableOpacity>
      {uri && (
        <TouchableOpacity onPress={() => onChange(null)}>
          <Text style={styles.remove}>Remove photo</Text>
        </TouchableOpacity>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  wrapper: { marginBottom: 16 },
  label: { fontSize: 14, fontWeight: '600', marginBottom: 6, color: '#333' },
  box: {
    height: 180, borderRadius: 12, borderWidth: 1, borderColor: '#ccc',
    borderStyle: 'dashed', backgroundColor: '#fff',
    justifyContent: 'center', alignItems: 'center', overflow: 'hidden',
  },
  image: { width: '100%', height: '100%' },
  placeholder: { color: '#888', fontSize: 16 },
  remove: { color: '#d9534f', marginTop: 8, textAlign: 'center' },
});