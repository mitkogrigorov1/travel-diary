import { useState, useCallback } from 'react';
import { View, Text, FlatList, RefreshControl, ActivityIndicator,TouchableOpacity, StyleSheet } from 'react-native';
import { useFocusEffect } from '@react-navigation/native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { getEntries } from '../services/entriesService';
import EntryCard from '../components/EntryCard';

export default function EntriesListScreen({ navigation }) {
  const [entries, setEntries] = useState([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [error, setError] = useState('');

  const loadEntries = useCallback(async () => {
    try {
      setError('');
      const data = await getEntries();
      setEntries(data);
    } catch (e) {
      setError(e.message || 'Something went wrong');
    }
  }, []);

  
  useFocusEffect(
    useCallback(() => {
      setLoading(true);
      loadEntries().finally(() => setLoading(false));
    }, [loadEntries])
  );

  const onRefresh = async () => {
    setRefreshing(true);
    await loadEntries();
    setRefreshing(false);
  };

  if (loading && !refreshing) {
    return (
      <View style={styles.center}>
        <ActivityIndicator size="large" color="#2f80ed" />
      </View>
    );
  }

  return (
    <SafeAreaView style={styles.safe} edges={['left', 'right']}>
      {error !== '' ? (
        <View style={styles.center}>
          <Text style={styles.errorText}>⚠️ {error}</Text>
          <TouchableOpacity style={styles.retry} onPress={() => { setLoading(true); loadEntries().finally(() => setLoading(false)); }}>
            <Text style={styles.retryText}>Try again</Text>
          </TouchableOpacity>
        </View>
      ) : (
        <FlatList
          data={entries}
          keyExtractor={(item) => item.id}
          contentContainerStyle={styles.list}
          renderItem={({ item }) => (
            <EntryCard
              entry={item}
              onPress={() => navigation.navigate('EntryDetails', { id: item.id })}
            />
          )}
          refreshControl={<RefreshControl refreshing={refreshing} onRefresh={onRefresh} />}
          ListEmptyComponent={
            <Text style={styles.empty}>No trips yet.{'\n'}Add your first one! ✈️</Text>
          }
        />
      )}

      <TouchableOpacity
        style={styles.fab}
        onPress={() => navigation.navigate('EntryForm')}
      >
        <Text style={styles.fabText}>＋</Text>
      </TouchableOpacity>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: { flex: 1, backgroundColor: '#f5f7fa' },
  center: { flex: 1, justifyContent: 'center', alignItems: 'center', padding: 24 },
  list: { padding: 16, flexGrow: 1 },
  empty: { textAlign: 'center', color: '#888', marginTop: 80, fontSize: 16, lineHeight: 24 },
  errorText: { color: '#d9534f', fontSize: 16, textAlign: 'center', marginBottom: 16 },
  retry: { backgroundColor: '#2f80ed', paddingVertical: 10, paddingHorizontal: 24, borderRadius: 8 },
  retryText: { color: '#fff', fontWeight: '600' },
  fab: {
    position: 'absolute', right: 20, bottom: 24,
    width: 58, height: 58, borderRadius: 29,
    backgroundColor: '#2f80ed', justifyContent: 'center', alignItems: 'center',
    elevation: 5,
  },
  fabText: { color: '#fff', fontSize: 30, marginTop: -2 },
});