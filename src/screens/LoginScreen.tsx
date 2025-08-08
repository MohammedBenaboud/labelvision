import React, { useState } from 'react';
import { View, Text, TextInput, TouchableOpacity, StyleSheet, Animated, Easing } from 'react-native';
import { FontAwesome } from '@expo/vector-icons';

const LoginScreen = () => {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [animationValue] = useState(new Animated.Value(0));

  const handleLogin = () => {
    // Add login logic here
    console.log('Login pressed');
  };

  const handleSignUp = () => {
    // Add sign-up logic here
    console.log('Sign Up pressed');
  };

  const startAnimation = () => {
    Animated.timing(animationValue, {
      toValue: 1,
      duration: 500,
      easing: Easing.inOut(Easing.ease),
      useNativeDriver: true,
    }).start(() => {
      Animated.timing(animationValue, {
        toValue: 0,
        duration: 500,
        easing: Easing.inOut(Easing.ease),
        useNativeDriver: true,
      }).start();
    });
  };

  const animatedStyle = {
    transform: [
      {
        scale: animationValue.interpolate({
          inputRange: [0, 1],
          outputRange: [1, 1.1],
        }),
      },
    ],
  };

  return (
    <View style={styles.container}>
      <FontAwesome name="google" size={32} color="white" style={styles.icon} />
      <TouchableOpacity style={[styles.button, animatedStyle]} onPress={startAnimation}>
        <Text style={styles.buttonText}>Sign In With Google</Text>
      </TouchableOpacity>

      <FontAwesome name="apple" size={32} color="white" style={styles.icon} />
      <TouchableOpacity style={[styles.button, animatedStyle]} onPress={startAnimation}>
        <Text style={styles.buttonText}>Sign In With Apple</Text>
      </TouchableOpacity>

      <Text style={styles.orText}>Or continue with</Text>

      <TextInput
        style={styles.input}
        placeholder="Email address"
        placeholderTextColor="#aaa"
        value={email}
        onChangeText={setEmail}
      />
      <TextInput
        style={styles.input}
        placeholder="Password"
        placeholderTextColor="#aaa"
        secureTextEntry
        value={password}
        onChangeText={setPassword}
      />

      <TouchableOpacity style={styles.button} onPress={handleLogin}>
        <Text style={styles.buttonText}>Continue</Text>
      </TouchableOpacity>

      <Text style={styles.footerText}>Don't have an account? <Text style={styles.signUpText} onPress={handleSignUp}>Sign Up</Text></Text>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: '#1E1E2C',
    padding: 20,
  },
  icon: {
    marginBottom: 20,
  },
  button: {
    backgroundColor: '#FFFFFF',
    borderRadius: 25,
    paddingVertical: 15,
    paddingHorizontal: 30,
    marginVertical: 10,
    alignItems: 'center',
    width: '80%',
  },
  buttonText: {
    color: '#1E1E2C',
    fontSize: 16,
    fontWeight: 'bold',
  },
  orText: {
    color: '#FFFFFF',
    marginVertical: 20,
    fontSize: 14,
  },
  input: {
    backgroundColor: '#2E2E3C',
    color: '#FFFFFF',
    borderRadius: 25,
    paddingVertical: 15,
    paddingHorizontal: 20,
    marginVertical: 10,
    width: '80%',
  },
  footerText: {
    color: '#FFFFFF',
    marginTop: 20,
    fontSize: 14,
  },
  signUpText: {
    color: '#FFFFFF',
    fontWeight: 'bold',
    textDecorationLine: 'underline',
  },
});

export default LoginScreen;
