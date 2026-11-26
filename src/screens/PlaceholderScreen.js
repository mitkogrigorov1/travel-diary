import { View, Text } from 'react-native';

export default function PlaceholderScreen({ route }) {
  return (
    <View style={{ flex: 1, justifyContent: 'center', alignItems: 'center' }}>
      <Text>{route.name}</Text>
    </View>
  );
}