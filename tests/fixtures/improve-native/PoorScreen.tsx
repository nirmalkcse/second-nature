import React, { useRef } from 'react';
import { Animated, Image, Pressable, StyleSheet, Text, TouchableOpacity, View } from 'react-native';

// A settings card with the usual problems: tiny text, low contrast, small unlabelled touchables.
export function SettingsCard({ onClose }: { onClose: () => void }) {
  const fade = useRef(new Animated.Value(0)).current;
  const open = () => Animated.timing(fade, { toValue: 1, duration: 300, useNativeDriver: true }).start();
  return (
    <View style={styles.card}>
      <Text style={styles.caption} allowFontScaling={false}>Last synced</Text>
      <Text maxFontSizeMultiplier={1.2}>Notifications</Text>
      <TouchableOpacity onPress={onClose} style={styles.icon}>
        <Image source={require('./close.png')} />
      </TouchableOpacity>
      <Pressable onPress={open} hitSlop={4} style={{ width: 36, height: 36 }}>
        <Text>Open</Text>
      </Pressable>
    </View>
  );
}

const styles = StyleSheet.create({
  card: { padding: 13, backgroundColor: '#ffffff' },
  caption: { fontSize: 10, color: '#aaaaaa', backgroundColor: '#ffffff' },
  icon: { width: 24, height: 24 },
});
