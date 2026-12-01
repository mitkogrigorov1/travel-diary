import { useState } from 'react';
import { View, Text, TouchableOpacity, ActivityIndicator, Alert, StyleSheet } from 'react-native';
import * as Location from 'expo-location';

export default function LocationField({ value, onChange, onPlaceFound }) {
  const [loading, setLoading] = useState(false);

  const getLocation = async () => {
    setLoading(true);
    try {
      const perm = await Location.requestForegroundPermissionsAsync();
      if (!perm.granted) {
        Alert.alert('Permission needed', 'Please allow access to your location.');
        return;
      }
      const pos = await Location.getCurrentPositionAsync({
        accuracy: Location.Accuracy.Balanced,
      });
      const { latitude, longitude } = pos.coords;
      onChange({ latitude, longitude });

      try {
        const [addr] = await Location.reverseGeocodeAsync({ latitude, longitude });
        const name = [addr?.city || addr?.region, addr?.country].filter(Boolean).join(', ');
        if (name) onPlaceFound?.(name);
      } catch {
        
      }
    } catch (e) {
      Alert.alert('Error', e.message || 'Could not get your location');
    } finally {
      setLoading(false);
    }
  };

  return (
    <View style={styles.wrapper}>
      <Text style={styles.label}>Location</Text>
      <TouchableOpacity style={styles.button} onPress={getLocation} disabled={loading}>
        {loading ? (
          <ActivityIndicator color="#2f80ed" />
        ) : (
          <Text style={styles.buttonText}>📍 Use my current location</Text>
        )}
      </TouchableOpacity>
      {value && (
        <View style={styles.row}>
          <Text style={styles.coords}>
            {value.latitude.toFixed(5)}, {value.longitude.toFixed(5)}
          </Text>
          <TouchableOpacity onPress={() => onChange(null)}>
            <Text style={styles.remove}>Clear</Text>
          </TouchableOpacity>
        </View>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  wrapper: { marginBottom: 16 },
  label: { fontSize: 14, fontWeight: '600', marginBottom: 6, color: '#333' },
  button: {
    borderWidth: 1, borderColor: '#2f80ed', borderRadius: 8,
    padding: 12, alignItems: 'center', backgroundColor: '#fff',
  },
  buttonText: { color: '#2f80ed', fontSize: 16, fontWeight: '600' },
  row: { flexDirection: 'row', justifyContent: 'space-between', marginTop: 8 },
  coords: { color: '#555' },
  remove: { color: '#d9534f' },
});