import { useState, useCallback } from 'react';
import {View, Text, TouchableOpacity, ActivityIndicator, Alert, ScrollView, StyleSheet } from 'react-native';
import { useFocusEffect } from '@react-navigation/native';
import { supabase } from '../lib/supabase';
import { useAuth } from '../context/AuthContext';
import { getStats } from '../services/entriesService';

function StatBox({ value, label }) {
  return (
    <View style={styles.statBox}>
      <Text style={styles.statValue}>{value}</Text>
      <Text style={styles.statLabel}>{label}</Text>
    </View>
  );
}

export default function ProfileScreen() {
  const { session } = useAuth();
  const user = session?.user;
  const name = user?.user_metadata?.full_name ?? 'Traveler';

  const [stats, setStats] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useFocusEffect(
    useCallback(() => {
      let active = true;
      (async () => {
        try {
          setError('');
          const s = await getStats();
          if (active) setStats(s);
        } catch (e) {
          if (active) setError(e.message || 'Could not load stats');
        } finally {
          if (active) setLoading(false);
        }
      })();
      return () => { active = false; };
    }, [])
  );

  const confirmLogout = () => {
    Alert.alert('Log out', 'Are you sure you want to log out?', [
      { text: 'Cancel', style: 'cancel' },
      { text: 'Log out', style: 'destructive', onPress: () => supabase.auth.signOut() },
    ]);
  };

  return (
    <ScrollView style={styles.container} contentContainerStyle={styles.content}>
      <View style={styles.avatar}>
        <Text style={styles.avatarText}>{name.charAt(0).toUpperCase()}</Text>
      </View>
      <Text style={styles.name}>{name}</Text>
      <Text style={styles.email}>{user?.email}</Text>

      <Text style={styles.section}>Your travel stats</Text>

      {loading ? (
        <ActivityIndicator color="#2f80ed" style={{ marginVertical: 24 }} />
      ) : error ? (
        <Text style={styles.error}>⚠️ {error}</Text>
      ) : (
        <>
          <View style={styles.grid}>
            <StatBox value={stats.total} label="Trips" />
            <StatBox value={stats.favorites} label="Favorites" />
            <StatBox value={stats.places} label="Places" />
            <StatBox value={stats.withPhotos} label="With photos" />
          </View>

          {stats.latest && (
            <View style={styles.latest}>
              <Text style={styles.latestLabel}>Latest trip</Text>
              <Text style={styles.latestTitle}>{stats.latest.title}</Text>
              <Text style={styles.latestMeta}>
                📍 {stats.latest.place || 'No place'} · 📅 {stats.latest.trip_date}
              </Text>
            </View>
          )}
        </>
      )}

      <TouchableOpacity style={styles.logout} onPress={confirmLogout}>
        <Text style={styles.logoutText}>Log out</Text>
      </TouchableOpacity>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#f5f7fa' },
  content: { alignItems: 'center', padding: 24 },
  avatar: {
    width: 90, height: 90, borderRadius: 45, backgroundColor: '#2f80ed',
    justifyContent: 'center', alignItems: 'center', marginTop: 8,
  },
  avatarText: { color: '#fff', fontSize: 38, fontWeight: 'bold' },
  name: { fontSize: 24, fontWeight: 'bold', marginTop: 12, color: '#222' },
  email: { fontSize: 15, color: '#666', marginTop: 2 },
  section: {
    alignSelf: 'flex-start', fontSize: 16, fontWeight: '700',
    marginTop: 28, marginBottom: 12, color: '#333',
  },
  grid: { flexDirection: 'row', flexWrap: 'wrap', gap: 12, width: '100%' },
  statBox: {
    width: '47.5%', backgroundColor: '#fff', borderRadius: 12,
    paddingVertical: 18, alignItems: 'center', elevation: 2,
    shadowColor: '#000', shadowOpacity: 0.06, shadowRadius: 6,
    shadowOffset: { width: 0, height: 2 },
  },
  statValue: { fontSize: 28, fontWeight: 'bold', color: '#2f80ed' },
  statLabel: { fontSize: 13, color: '#777', marginTop: 2 },
  latest: {
    width: '100%', backgroundColor: '#fff', borderRadius: 12,
    padding: 16, marginTop: 12,
  },
  latestLabel: { fontSize: 12, color: '#999', textTransform: 'uppercase' },
  latestTitle: { fontSize: 18, fontWeight: '700', marginTop: 4, color: '#222' },
  latestMeta: { fontSize: 14, color: '#555', marginTop: 4 },
  error: { color: '#d9534f', marginVertical: 16 },
  logout: {
    width: '100%', backgroundColor: '#d9534f', padding: 14,
    borderRadius: 8, alignItems: 'center', marginTop: 32,
  },
  logoutText: { color: '#fff', fontSize: 16, fontWeight: '600' },
});