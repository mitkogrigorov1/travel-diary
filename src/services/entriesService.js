
import { File } from 'expo-file-system';
import { supabase } from '../lib/supabase';

export async function getEntries() {
  const { data, error } = await supabase
    .from('entries')
    .select('*')
    .order('trip_date', { ascending: false });
  if (error) throw error;
  return data;
}

export async function getEntryById(id) {
  const { data, error } = await supabase
    .from('entries')
    .select('*')
    .eq('id', id)
    .single();
  if (error) throw error;
  return data;
}

export async function createEntry(entry) {
  const { data, error } = await supabase
    .from('entries')
    .insert(entry)
    .select()
    .single();
  if (error) throw error;
  return data;
}

export async function updateEntry(id, changes) {
  const { data, error } = await supabase
    .from('entries')
    .update(changes)
    .eq('id', id)
    .select()
    .single();
  if (error) throw error;
  return data;
}

export async function deleteEntry(id) {
  const { error } = await supabase.from('entries').delete().eq('id', id);
  if (error) throw error;
}

export async function uploadPhoto(uri, userId) {
  const response = new File(uri);
  const arrayBuffer = await response.arrayBuffer();

  const ext = (uri.split('?')[0].split('.').pop() || 'jpg').toLowerCase();
  const contentType = `image/${ext === 'jpg' ? 'jpeg' : ext}`;
  const path = `${userId}/${Date.now()}.${ext}`;

  const { error } = await supabase.storage
    .from('photos')
    .upload(path, arrayBuffer, { contentType });
  if (error) throw error;

  const { data } = supabase.storage.from('photos').getPublicUrl(path);
  return data.publicUrl;
}

export async function getStats() {
  const entries = await getEntries();
  const places = new Set(entries.map((e) => e.place).filter(Boolean));
  return {
    total: entries.length,
    favorites: entries.filter((e) => e.is_favorite).length,
    places: places.size,
    withPhotos: entries.filter((e) => e.image_url).length,
    latest: entries[0] ?? null, 
  };
}