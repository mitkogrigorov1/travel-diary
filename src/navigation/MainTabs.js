import { createBottomTabNavigator } from '@react-navigation/bottom-tabs';
import EntriesStack from './EntriesStack';
import PlaceholderScreen from '../screens/PlaceholderScreen';
import ProfileScreen from '../screens/ProfileScreen';

const Tab = createBottomTabNavigator();

export default function MainTabs() {
  return (
    <Tab.Navigator screenOptions={{ headerShown: false }}>
      <Tab.Screen name="Entries" component={EntriesStack} />
      <Tab.Screen name="Map" component={PlaceholderScreen} options={{ headerShown: true }} />
      <Tab.Screen name="Profile" component={ProfileScreen} options={{ headerShown: true }} />
    </Tab.Navigator>
  );
}