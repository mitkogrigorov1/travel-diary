import { useState } from 'react';
import { Text, TouchableOpacity, ActivityIndicator, StyleSheet } from 'react-native';
import { useForm } from 'react-hook-form';
import { supabase } from '../lib/supabase';
import AuthLayout from '../components/AuthLayout';
import FormInput from '../components/FormInput';

const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

export default function RegisterScreen({ navigation }) {
  const [loading, setLoading] = useState(false);
  const [serverError, setServerError] = useState('');

  const {
    control,
    handleSubmit,
    getValues,
    formState: { errors },
  } = useForm({
    defaultValues: { name: '', email: '', password: '', confirmPassword: '' },
  });

  const onSubmit = async ({ name, email, password }) => {
    setLoading(true);
    setServerError('');
    const { error } = await supabase.auth.signUp({
      email,
      password,
      options: { data: { full_name: name } },
    });
    if (error) setServerError(error.message);
    setLoading(false);
  };

  return (
    <AuthLayout>
      <Text style={styles.title}>Create account</Text>

      <FormInput
        control={control}
        name="name"
        label="Name"
        autoCapitalize="words"
        placeholder="Your name"
        error={errors.name}
        rules={{
          required: 'Name is required',
          minLength: { value: 2, message: 'Name is too short' },
        }}
      />

      <FormInput
        control={control}
        name="email"
        label="Email"
        keyboardType="email-address"
        placeholder="you@example.com"
        error={errors.email}
        rules={{
          required: 'Email is required',
          pattern: { value: EMAIL_REGEX, message: 'Enter a valid email' },
        }}
      />

      <FormInput
        control={control}
        name="password"
        label="Password"
        secureTextEntry
        placeholder="••••••"
        error={errors.password}
        rules={{
          required: 'Password is required',
          minLength: { value: 6, message: 'Password must be at least 6 characters' },
          validate: (v) => /\d/.test(v) || 'Password must contain at least one number',
        }}
      />

      <FormInput
        control={control}
        name="confirmPassword"
        label="Confirm password"
        secureTextEntry
        placeholder="••••••"
        error={errors.confirmPassword}
        rules={{
          required: 'Please confirm your password',
          validate: (v) => v === getValues('password') || 'Passwords do not match',
        }}
      />

      {serverError !== '' && <Text style={styles.serverError}>{serverError}</Text>}

      <TouchableOpacity
        style={[styles.button, loading && styles.buttonDisabled]}
        onPress={handleSubmit(onSubmit)}
        disabled={loading}
      >
        {loading ? <ActivityIndicator color="#fff" /> : <Text style={styles.buttonText}>Register</Text>}
      </TouchableOpacity>

      <TouchableOpacity onPress={() => navigation.navigate('Login')}>
        <Text style={styles.link}>Already have an account? Log in</Text>
      </TouchableOpacity>
    </AuthLayout>
  );
}

const styles = StyleSheet.create({
  title: { fontSize: 28, fontWeight: 'bold', marginBottom: 24, color: '#222' },
  button: {
    backgroundColor: '#2f80ed',
    padding: 14,
    borderRadius: 8,
    alignItems: 'center',
    marginTop: 8,
  },
  buttonDisabled: { opacity: 0.6 },
  buttonText: { color: '#fff', fontSize: 16, fontWeight: '600' },
  link: { color: '#2f80ed', textAlign: 'center', marginTop: 20 },
  serverError: { color: '#d9534f', marginBottom: 8 },
});