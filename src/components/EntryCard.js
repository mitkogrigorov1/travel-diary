import { View, Text, Image, TouchableOpacity, StyleSheet } from 'react-native';

export default function EntryCard({ entry, onPress }) {
  return (
    <TouchableOpacity style={styles.card} onPress={onPress} activeOpacity={0.8}>
      {entry.image_url ? (
        <Image source={{ uri: entry.image_url }} style={styles.image} />
      ) : (
        <View style={[styles.image, styles.placeholder]}>
          <Text style={styles.placeholderText}>🌍</Text>
        </View>
      )}
      <View style={styles.info}>
        <Text style={styles.title} numberOfLines={1}>
          {entry.is_favorite ? '⭐ ' : ''}{entry.title}
        </Text>
        <Text style={styles.place} numberOfLines={1}>{entry.place || 'No place'}</Text>
        <Text style={styles.date}>{entry.trip_date}</Text>
      </View>
    </TouchableOpacity>
  );
}

const styles = StyleSheet.create({
  card: {
    flexDirection: 'row',
    backgroundColor: '#fff',
    borderRadius: 12,
    marginBottom: 12,
    overflow: 'hidden',
    elevation: 2,
    shadowColor: '#000',
    shadowOpacity: 0.08,
    shadowRadius: 6,
    shadowOffset: { width: 0, height: 2 },
  },
  image: { width: 90, height: 90 },
  placeholder: { backgroundColor: '#e8eef7', justifyContent: 'center', alignItems: 'center' },
  placeholderText: { fontSize: 32 },
  info: { flex: 1, padding: 12, justifyContent: 'center' },
  title: { fontSize: 17, fontWeight: '700', color: '#222' },
  place: { fontSize: 14, color: '#555', marginTop: 2 },
  date: { fontSize: 12, color: '#999', marginTop: 4 },
});