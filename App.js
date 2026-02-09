import { StatusBar } from 'expo-status-bar';
import { StyleSheet, Text, SafeAreaView, Button, Platform, View, Dimensions } from 'react-native';
import WelcomeScreen from './app/screens/WelcomeScreen';
export default function App() {

  return (
    <View style={styles.container}>
      <WelcomeScreen style={styles.container} />
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#fff',
    paddingTop: Platform.OS === 'android' ? StatusBar.currentHeight : 50,
  },
});
