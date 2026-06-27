import { StatusBar } from 'expo-status-bar';
import { NavigationContainer } from '@react-navigation/native';
import { createNativeStackNavigator } from '@react-navigation/native-stack';
import { SafeAreaProvider } from 'react-native-safe-area-context';

import GetStarted from './src/screens/getStarted.js';
import SignIn from './src/screens/signin.js';
import Register from './src/screens/register.js';
import Home from './src/screens/Home';
import Meditation from './src/screens/Meditation';
import GoodReads from './src/screens/GoodReads';
import SelfJournal from './src/screens/SelfJournal';
import Track from './src/screens/Track';
import Recommendation from './src/screens/Recommendation';
import ProfileScreen from './src/screens/ProfileScreen';
import Exercise from './src/screens/Exercise';
import ExpertTalk from './src/screens/ExpertTalk';
import Quotes from './src/screens/Quotes';
import Music from './src/screens/Music';

const Stack = createNativeStackNavigator();

export default function App() {
  return (
    <SafeAreaProvider>
      <NavigationContainer>
        <Stack.Navigator 
          initialRouteName="GetStarted"
          screenOptions={{
            headerShown: false
          }}
        >
          <Stack.Screen name="GetStarted" component={GetStarted} />
          <Stack.Screen name="SignIn" component={SignIn} />
          <Stack.Screen name="Register" component={Register} />
          <Stack.Screen name="Home" component={Home} />
          <Stack.Screen name="Meditation" component={Meditation} />
          <Stack.Screen name="GoodReads" component={GoodReads} />
          <Stack.Screen name="SelfJournal" component={SelfJournal} />
          <Stack.Screen name="Track" component={Track} />
          <Stack.Screen name="Recommendation" component={Recommendation} />
          <Stack.Screen name="Profile" component={ProfileScreen} />
          <Stack.Screen name="Exercise" component={Exercise} />
          <Stack.Screen name="ExpertTalk" component={ExpertTalk} />
          <Stack.Screen name="Quotes" component={Quotes} />
          <Stack.Screen name="Music" component={Music} />
        </Stack.Navigator>
        <StatusBar style="auto" />
      </NavigationContainer>
    </SafeAreaProvider>
  );
}
