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