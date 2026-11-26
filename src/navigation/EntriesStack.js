import { createNativeStackNavigator } from '@react-navigation/native-stack';
import PlaceholderScreen from '../screens/PlaceholderScreen';

const Stack = createNativeStackNavigator();

export default function EntriesStack() {
  return (
    <Stack.Navigator>
      <Stack.Screen name="EntriesList" component={PlaceholderScreen} options={{ title: 'My Trips' }} />
      <Stack.Screen name="EntryDetails" component={PlaceholderScreen} options={{ title: 'Details' }} />
      <Stack.Screen name="EntryForm" component={PlaceholderScreen} options={{ title: 'Entry' }} />
    </Stack.Navigator>
  );
}