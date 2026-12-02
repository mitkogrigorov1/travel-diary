import { useState, useCallback } from 'react';
import {
  View, Text, FlatList, RefreshControl, ActivityIndicator,
  TouchableOpacity, StyleSheet,
} from 'react-native';
import { useFocusEffect } from '@react-navigation/native';
import { getEntries } from '../services/entriesService';
import EntryCard from '../components/EntryCard';

export default function FavoritesScreen({ navigation }) {
  const [entries, setEntries] = useState([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [error, setError] = useState('');

  const load = useCallback(async () => {
    try {
      setError('');
      const data = await getEntries();
      setEntries(data.filter((e) => e.is_favorite));
    } catch (e) {
      setError(e.message || 'Something went wrong');
    }
  }, []);

  useFocusEffect(
    useCallback(() => {
      setLoading(true);
      load().finally(() => setLoading(false));
    }, [load])
  );

  const onRefresh = async () => {
    setRefreshing(true);
    await load();
    setRefreshing(false);
  };

  if (loading && !refreshing) {
    return <View style={styles.center}><ActivityIndicator size="large" color="#2f80ed" /></View>;
  }

  if (error) {
    return (
      <View style={styles.center}>
        <Text style={styles.error}>⚠️ {error}</Text>
        <TouchableOpacity style={styles.retry} onPress={() => { setLoading(true); load().finally(() => setLoading(false)); }}>
          <Text style={styles.retryText}>Try again</Text>
        </TouchableOpacity>
      </View>
    );
  }

  return (
    <FlatList
      style={styles.list}
      contentContainerStyle={styles.content}
      data={entries}
      keyExtractor={(item) => item.id}
      renderItem={({ item }) => (
        <EntryCard
          entry={item}
          onPress={() =>
            navigation.navigate('Entries', { screen: 'EntryDetails', params: { id: item.id } })
          }
        />
      )}
      refreshControl={<RefreshControl refreshing={refreshing} onRefresh={onRefresh} />}
      ListEmptyComponent={
        <Text style={styles.empty}>No favorites yet.{'\n'}Turn on "Favorite trip" when editing a trip ⭐</Text>
      }
    />
  );
}

const styles = StyleSheet.create({
  list: { flex: 1, backgroundColor: '#f5f7fa' },
  content: { padding: 16, flexGrow: 1 },
  center: { flex: 1, justifyContent: 'center', alignItems: 'center', padding: 24 },
  empty: { textAlign: 'center', color: '#888', marginTop: 80, fontSize: 16, lineHeight: 24 },
  error: { color: '#d9534f', fontSize: 16, textAlign: 'center', marginBottom: 16 },
  retry: { backgroundColor: '#2f80ed', paddingVertical: 10, paddingHorizontal: 24, borderRadius: 8 },
  retryText: { color: '#fff', fontWeight: '600' },
});