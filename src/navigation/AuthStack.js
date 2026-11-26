import { createNativeStackNavigator } from '@react-navigation/native-stack';
import PlaceholderScreen from '../screens/PlaceholderScreen';

const Stack = createNativeStackNavigator();

export default function AuthStack() {
  return (
    <Stack.Navigator>
      <Stack.Screen name="Login" component={PlaceholderScreen} />
      <Stack.Screen name="Register" component={PlaceholderScreen} />
    </Stack.Navigator>
  );
}