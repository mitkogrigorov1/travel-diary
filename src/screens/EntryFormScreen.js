import { useState, useEffect } from 'react';
import {
  View, Text, Switch, TouchableOpacity, ActivityIndicator,
  KeyboardAvoidingView, ScrollView, Platform, StyleSheet,
} from 'react-native';
import { useForm, Controller } from 'react-hook-form';
import DateTimePicker from '@react-native-community/datetimepicker';
import { useHeaderHeight } from '@react-navigation/elements';
import FormInput from '../components/FormInput';
import { createEntry, updateEntry, getEntryById, uploadPhoto } from '../services/entriesService';
import { formatDate, parseDate } from '../utils/date';
import { useAuth } from '../context/AuthContext';
import ImagePickerField from '../components/ImagePickerField';
import LocationField from '../components/LocationField';

export default function EntryFormScreen({ route, navigation }) {
  const id = route.params?.id;
  const isEdit = Boolean(id);
  const headerHeight = useHeaderHeight();

  const { session } = useAuth();

  const [loadingEntry, setLoadingEntry] = useState(isEdit);
  const [saving, setSaving] = useState(false);
  const [serverError, setServerError] = useState('');
  const [showPicker, setShowPicker] = useState(false);

  const {
    control,
    handleSubmit,
    reset,
    setValue,
    getValues,
    formState: { errors }
  } = useForm({
    defaultValues: {
      title: '',
      place: '',
      description: '',
      tripDate: new Date(),
      isFavorite: false,
      image: null,
      location: null,
    },
  });

  useEffect(() => {
    navigation.setOptions({ title: isEdit ? 'Edit trip' : 'New trip' });
    if (!isEdit) return;

    (async () => {
      try {
        const e = await getEntryById(id);
        reset({
          title: e.title,
          place: e.place ?? '',
          description: e.description ?? '',
          tripDate: parseDate(e.trip_date),
          isFavorite: e.is_favorite,
          image: e.image_url ?? null,
          location: e.latitude != null ? { latitude: e.latitude, longitude: e.longitude } : null,
        });
      } catch (err) {
        setServerError(err.message || 'Could not load entry');
      } finally {
        setLoadingEntry(false);
      }
    })();
  }, [id, isEdit, navigation, reset]);

  const onSubmit = async (values) => {
    setSaving(true);
    setServerError('');
    try {
      let imageUrl = values.image;
      if (imageUrl && !imageUrl.startsWith('http')) {
        imageUrl = await uploadPhoto(imageUrl, session.user.id);
      }

      const payload = {
        title: values.title.trim(),
        place: values.place.trim(),
        description: values.description.trim(),
        trip_date: formatDate(values.tripDate),
        is_favorite: values.isFavorite,
        image_url: imageUrl,
        latitude: values.location?.latitude ?? null,
        longitude: values.location?.longitude ?? null,
      };

      if (isEdit) await updateEntry(id, payload);
      else await createEntry(payload);
      navigation.goBack();
    } catch (err) {
      setServerError(err.message || 'Could not save entry');
      setSaving(false);
    }
  };

  if (loadingEntry) {
    return (
      <View style={styles.center}>
        <ActivityIndicator size="large" color="#2f80ed" />
      </View>
    );
  }

  return (
    <KeyboardAvoidingView
      style={styles.flex}
      behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
      keyboardVerticalOffset={headerHeight}
    >
      <ScrollView
        contentContainerStyle={styles.content}
        keyboardShouldPersistTaps="handled"
      >
        <FormInput
          control={control}
          name="title"
          label="Title"
          placeholder="Weekend in Rila"
          autoCapitalize="sentences"
          error={errors.title}
          rules={{
            required: 'Title is required',
            minLength: { value: 3, message: 'Title must be at least 3 characters' },
            maxLength: { value: 60, message: 'Title must be at most 60 characters' },
          }}
        />

        <FormInput
          control={control}
          name="place"
          label="Place"
          placeholder="Rila, Bulgaria"
          autoCapitalize="words"
          error={errors.place}
          rules={{ required: 'Place is required' }}
        />

        <FormInput
          control={control}
          name="description"
          label="Description"
          placeholder="What did you see and feel?"
          autoCapitalize="sentences"
          multiline
          numberOfLines={5}
          textAlignVertical="top"
          style={styles.multiline}
          error={errors.description}
          rules={{
            maxLength: { value: 500, message: 'Description must be at most 500 characters' },
          }}
        />

        <Controller
          control={control}
          name="image"
          render={({ field: { value, onChange } }) => (
            <ImagePickerField uri={value} onChange={onChange} />
          )}
        />

        <Controller
          control={control}
          name="location"
          render={({ field: { value, onChange } }) => (
            <LocationField
              value={value}
              onChange={onChange}
              onPlaceFound={(name) => {
                if (!getValues('place')) setValue('place', name, { shouldValidate: true });
              }}
            />
          )}
        />


        <Text style={styles.label}>Trip date</Text>
        <Controller
          control={control}
          name="tripDate"
          render={({ field: { value, onChange } }) => (
            <>
              <TouchableOpacity style={styles.dateButton} onPress={() => setShowPicker(true)}>
                <Text style={styles.dateText}>📅 {formatDate(value)}</Text>
              </TouchableOpacity>
              {showPicker && (
                <DateTimePicker
                  value={value}
                  mode="date"
                  maximumDate={new Date()}
                  onValueChange={(_event, selected) => {
                    setShowPicker(Platform.OS === 'ios');
                    if (selected) onChange(selected);
                  }}
                />
              )}
            </>
          )}
        />


        <View style={styles.switchRow}>
          <Text style={styles.switchLabel}>⭐ Favorite trip</Text>
          <Controller
            control={control}
            name="isFavorite"
            render={({ field: { value, onChange } }) => (
              <Switch value={value} onValueChange={onChange} />
            )}
          />
        </View>

        {serverError !== '' && <Text style={styles.serverError}>{serverError}</Text>}

        <TouchableOpacity
          style={[styles.button, saving && styles.buttonDisabled]}
          onPress={handleSubmit(onSubmit)}
          disabled={saving}
        >
          {saving ? (
            <ActivityIndicator color="#fff" />
          ) : (
            <Text style={styles.buttonText}>{isEdit ? 'Save changes' : 'Add trip'}</Text>
          )}
        </TouchableOpacity>
      </ScrollView>
    </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({
  flex: { flex: 1, backgroundColor: '#f5f7fa' },
  center: { flex: 1, justifyContent: 'center', alignItems: 'center' },
  content: { padding: 20, paddingBottom: 40 },
  label: { fontSize: 14, fontWeight: '600', marginBottom: 6, color: '#333' },
  multiline: { minHeight: 110 },
  dateButton: {
    borderWidth: 1, borderColor: '#ccc', borderRadius: 8,
    padding: 12, backgroundColor: '#fff', marginBottom: 16,
  },
  dateText: { fontSize: 16 },
  switchRow: {
    flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center',
    marginBottom: 20,
  },
  switchLabel: { fontSize: 16 },
  serverError: { color: '#d9534f', marginBottom: 8 },
  button: { backgroundColor: '#2f80ed', padding: 14, borderRadius: 8, alignItems: 'center' },
  buttonDisabled: { opacity: 0.6 },
  buttonText: { color: '#fff', fontSize: 16, fontWeight: '600' },
});