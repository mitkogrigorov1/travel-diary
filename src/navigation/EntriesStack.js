import { createNativeStackNavigator } from '@react-navigation/native-stack';
import EntriesListScreen from '../screens/EntriesListScreen';
import EntryDetailsScreen from '../screens/EntryDetailsScreen';
import EntryFormScreen from '../screens/EntryFormScreen';

const Stack = createNativeStackNavigator();

export default function EntriesStack() {
  return (
    <Stack.Navigator>
      <Stack.Screen name="EntriesList" component={EntriesListScreen} options={{ title: 'My Trips' }} />
      <Stack.Screen name="EntryDetails" component={EntryDetailsScreen} options={{ title: 'Details' }} />
      <Stack.Screen name="EntryForm" component={EntryFormScreen} options={{ title: 'Trip' }} />
    </Stack.Navigator>
  );
}