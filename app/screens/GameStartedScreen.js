import React from 'react';
import { View, Text, Button } from 'react-native';

export default function GameStartedScreen({ navigation }) {
  return (
    <View>
      <Text>Game Started Screen</Text>
      <Button
        title="Go to Details"
        onPress={() => navigation.navigate('Details', { userId: 42 })}
      />
    </View>
  );
}
