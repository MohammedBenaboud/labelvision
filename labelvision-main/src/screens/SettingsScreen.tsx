import React from 'react';
import { View, Text, Switch, StyleSheet } from 'react-native';

const SettingsScreen = () => {
  const [isDarkTheme, setIsDarkTheme] = React.useState(false);
  const [fontSize, setFontSize] = React.useState(14);

  const toggleTheme = () => {
    setIsDarkTheme(previousState => !previousState);
  };

  const increaseFontSize = () => {
    setFontSize(previousSize => previousSize + 2);
  };

  const decreaseFontSize = () => {
    setFontSize(previousSize => Math.max(previousSize - 2, 10));
  };

  return (
    <View style={styles.container}>
      <Text style={[styles.title, { fontSize }]}>Settings</Text>
      <View style={styles.settingItem}>
        <Text style={[styles.label, { fontSize }]}>Dark Theme</Text>
        <Switch value={isDarkTheme} onValueChange={toggleTheme} />
      </View>
      <View style={styles.settingItem}>
        <Text style={[styles.label, { fontSize }]}>Font Size</Text>
        <View style={styles.fontSizeControls}>
          <Text style={[styles.fontSizeButton, { fontSize }]} onPress={decreaseFontSize}>-</Text>
          <Text style={[styles.fontSizeValue, { fontSize }]}>{fontSize}</Text>
          <Text style={[styles.fontSizeButton, { fontSize }]} onPress={increaseFontSize}>+</Text>
        </View>
      </View>
      <Text style={[styles.infoText, { fontSize }]}>Contact & Privacy Information</Text>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    padding: 20,
    backgroundColor: '#fff',
  },
  title: {
    fontWeight: 'bold',
    marginBottom: 20,
  },
  settingItem: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 15,
  },
  label: {
    fontWeight: '600',
  },
  fontSizeControls: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  fontSizeButton: {
    padding: 10,
    borderWidth: 1,
    borderColor: '#ccc',
    marginHorizontal: 5,
    textAlign: 'center',
    width: 30,
  },
  fontSizeValue: {
    padding: 10,
  },
  infoText: {
    marginTop: 20,
    color: '#888',
  },
});

export default SettingsScreen;