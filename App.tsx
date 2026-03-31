import { NavigationContainer } from '@react-navigation/native';
import { StatusBar, useColorScheme, View } from 'react-native';
import { SafeAreaProvider, SafeAreaView } from 'react-native-safe-area-context';
import MainNavigation from './src/navigation/MainNavigation';
import { useEffect } from 'react';
import messaging from '@react-native-firebase/messaging';

function App() {
  const isDarkMode = useColorScheme() === 'dark';

  useEffect(() => {
    const unsubscribe = messaging().onMessage(async remoteMessage => {
      console.log('Foreground FCM message:', JSON.stringify(remoteMessage));
    });

    return unsubscribe;
  }, []);

  return (
    // <View style={{ backgroundColor: '#264941', flex: 1 }}>
    //   <SafeAreaProvider>
    //     <StatusBar barStyle={'light-content'} />
    //     <SafeAreaView style={{ flex: 1 }}>
    //       <NavigationContainer>
    //         <MainNavigation />
    //       </NavigationContainer>
    //     </SafeAreaView>
    //   </SafeAreaProvider>
    // </View>
    <SafeAreaProvider>
      <StatusBar barStyle="light-content" backgroundColor="#264941" />
      <SafeAreaView
        edges={['top']}
        style={{ flex: 0, backgroundColor: '#264941' }}
      />
      <SafeAreaView
        edges={['left', 'right', 'bottom']}
        style={{ flex: 1, backgroundColor: '#FFFFFF' }}
      >
        <NavigationContainer>
          <MainNavigation />
        </NavigationContainer>
      </SafeAreaView>
    </SafeAreaProvider>
  );
}

export default App;
