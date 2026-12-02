import { createBottomTabNavigator } from '@react-navigation/bottom-tabs';
import EntriesStack from './EntriesStack';
import ProfileScreen from '../screens/ProfileScreen';
import FavoritesScreen from '../screens/FavoritesScreen';
import { Ionicons } from '@react-native-vector-icons/ionicons';

const Tab = createBottomTabNavigator();

export default function MainTabs() {
  return (
    <Tab.Navigator screenOptions={{ headerShown: false }}>
      <Tab.Screen 
      name="Entries" 
      component={EntriesStack}
      options={{
        tabBarIcon: ({color, size}) => <Ionicons name='journal' color={color} size={size}/>
      }}
      />
      <Tab.Screen 
      name="Favorites" 
      component={FavoritesScreen} 
      options={{ 
        headerShown: true,
        tabBarIcon: ({color, size}) => <Ionicons name='heart' color={color} size={size}/>
       }} 
      />
      <Tab.Screen 
      name="Profile" 
      component={ProfileScreen} 
      options={{ headerShown: true,
        tabBarIcon: ({color, size}) => <Ionicons name='person' color={color} size={size}/>
       }} 
      />
    </Tab.Navigator>
  );
}