import { useState, useCallback } from 'react';
import { View, Text, Image, ScrollView, ActivityIndicator, TouchableOpacity, Alert, StyleSheet, Linking } from 'react-native';
import { useFocusEffect } from '@react-navigation/native';
import { getEntryById, deleteEntry } from '../services/entriesService';

export default function EntryDetailsScreen({ route, navigation }) {
  const { id } = route.params;
  const [entry, setEntry] = useState(null);
  const [loading, setLoading] = useState(true);
  const [deleting, setDeleting] = useState(false);
  const [error, setError] = useState('');

  useFocusEffect(
    useCallback(() => {
      let active = true;
      (async () => {
        try {
          setError('');
          const data = await getEntryById(id);
          if (active) {
            setEntry(data);
            navigation.setOptions({ title: data.title });
          }
        } catch (e) {
          if (active) setError(e.message || 'Could not load entry');
        } finally {
          if (active) setLoading(false);
        }
      })();
      return () => { active = false; };
    }, [id, navigation])
  );

  const confirmDelete = () => {
    Alert.alert('Delete trip', 'This cannot be undone. Are you sure?', [
      { text: 'Cancel', style: 'cancel' },
      {
        text: 'Delete',
        style: 'destructive',
        onPress: async () => {
          try {
            setDeleting(true);
            await deleteEntry(id);
            navigation.goBack();
          } catch (e) {
            setDeleting(false);
            Alert.alert('Error', e.message || 'Could not delete entry');
          }
        },
      },
    ]);
  };

  if (loading) {
    return <View style={styles.center}><ActivityIndicator size="large" color="#2f80ed" /></View>;
  }

  if (error || !entry) {
    return <View style={styles.center}><Text style={styles.error}>⚠️ {error || 'Entry not found'}</Text></View>;
  }

  return (
    <ScrollView style={styles.container} contentContainerStyle={styles.content}>
      {entry.image_url && <Image source={{ uri: entry.image_url }} style={styles.image} />}
      <Text style={styles.title}>{entry.is_favorite ? '⭐ ' : ''}{entry.title}</Text>
      <Text style={styles.meta}>📍 {entry.place || 'No place'}</Text>
      <Text style={styles.meta}>📅 {entry.trip_date}</Text>
      {entry.latitude != null && (
        <TouchableOpacity
          onPress={() =>
            Linking.openURL(
              `https://www.google.com/maps/search/?api=1&query=${entry.latitude},${entry.longitude}`
            )
          }
        >
          <Text style={styles.mapLink}>
            🗺 {entry.latitude.toFixed(4)}, {entry.longitude.toFixed(4)} · Open in Maps
          </Text>
        </TouchableOpacity>
      )}
      <Text style={styles.description}>{entry.description || 'No description.'}</Text>

      <View style={styles.actions}>
        <TouchableOpacity
          style={[styles.btn, styles.edit]}
          onPress={() => navigation.navigate('EntryForm', { id })}
        >
          <Text style={styles.btnText}>✏️ Edit</Text>
        </TouchableOpacity>

        <TouchableOpacity
          style={[styles.btn, styles.delete, deleting && styles.disabled]}
          onPress={confirmDelete}
          disabled={deleting}
        >
          {deleting ? <ActivityIndicator color="#fff" /> : <Text style={styles.btnText}>🗑 Delete</Text>}
        </TouchableOpacity>
      </View>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#fff' },
  content: { padding: 16 },
  center: { flex: 1, justifyContent: 'center', alignItems: 'center', padding: 24 },
  image: { width: '100%', height: 220, borderRadius: 12, marginBottom: 16 },
  title: { fontSize: 26, fontWeight: 'bold', marginBottom: 8 },
  meta: { fontSize: 15, color: '#555', marginBottom: 4 },
  description: { fontSize: 16, lineHeight: 24, marginTop: 16, color: '#333' },
  error: { color: '#d9534f', fontSize: 16, textAlign: 'center' },
  actions: { flexDirection: 'row', gap: 12, marginTop: 32 },
  btn: { flex: 1, padding: 14, borderRadius: 8, alignItems: 'center' },
  edit: { backgroundColor: '#2f80ed' },
  delete: { backgroundColor: '#d9534f' },
  disabled: { opacity: 0.6 },
  btnText: { color: '#fff', fontSize: 16, fontWeight: '600' },
  mapLink: { fontSize: 15, color: '#2f80ed', marginTop: 4 },
});