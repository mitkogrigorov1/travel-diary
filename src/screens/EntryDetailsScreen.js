import { useState, useCallback } from 'react';
import { View, Text, Image, ScrollView, ActivityIndicator, StyleSheet } from 'react-native';
import { useFocusEffect } from '@react-navigation/native';
import { getEntryById } from '../services/entriesService';

export default function EntryDetailsScreen({ route, navigation }) {
  const { id } = route.params;
  const [entry, setEntry] = useState(null);
  const [loading, setLoading] = useState(true);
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
      <Text style={styles.description}>{entry.description || 'No description.'}</Text>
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
});