import { View, Text, TextInput, StyleSheet } from 'react-native';
import { Controller } from 'react-hook-form';

export default function FormInput({ control, name, label, rules, error, style, ...inputProps }) {
    return (
        <View style={styles.wrapper}>
            <Text style={styles.label}>{label}</Text>
            <Controller
                control={control}
                name={name}
                rules={rules}
                render={({ field: { onChange, onBlur, value } }) => (
                    <TextInput
                        style={[styles.input, style, error && styles.inputError]}
                        onChangeText={onChange}
                        onBlur={onBlur}
                        value={value}
                        autoCapitalize="none"
                        {...inputProps}
                    />
                )}
            />
            {error && <Text style={styles.error}>{error.message}</Text>}
        </View>
    );
}

const styles = StyleSheet.create({
    wrapper: { marginBottom: 16 },
    label: { fontSize: 14, fontWeight: '600', marginBottom: 6, color: '#333' },
    input: {
        borderWidth: 1,
        borderColor: '#ccc',
        borderRadius: 8,
        paddingHorizontal: 12,
        paddingVertical: 10,
        fontSize: 16,
        backgroundColor: '#fff',
    },
    inputError: { borderColor: '#d9534f' },
    error: { color: '#d9534f', marginTop: 4, fontSize: 13 },
});