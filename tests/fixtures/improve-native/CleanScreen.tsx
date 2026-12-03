import React from 'react';
import { Image, Pressable, StyleSheet, Text, View } from 'react-native';

// The same card: scalable text, readable contrast, labelled 48 dp touchables with roles.
export function SettingsCard({ onClose }: { onClose: () => void }) {
  return (
    <View style={styles.card}>
      <Text style={styles.caption}>Last synced</Text>
      <Text maxFontSizeMultiplier={2}>Notifications</Text>
      <Pressable onPress={onClose} accessibilityRole="button" accessibilityLabel="Close" hitSlop={12} style={styles.icon}>
        <Image source={require('./close.png')} />
      </Pressable>
    </View>
  );
}

const styles = StyleSheet.create({
  card: { padding: 16, backgroundColor: '#ffffff' },
  caption: { fontSize: 13, color: '#595959', backgroundColor: '#ffffff' },
  icon: { width: 24, height: 24 },
});
