import React, { useState, useEffect } from 'react';
import { View, StyleSheet, Alert } from 'react-native';
import { Text, Button, TextInput, Surface } from 'react-native-paper';
import { signInWithEmailAndPassword, createUserWithEmailAndPassword, GoogleAuthProvider, signInWithCredential } from 'firebase/auth';
import * as Google from 'expo-auth-session/providers/google';
import { auth } from '../config/firebase';

export default function LoginScreen({ navigation }) {
    const [email, setEmail] = useState('');
    const [password, setPassword] = useState('');
    const [loading, setLoading] = useState(false);
    const [isLogin, setIsLogin] = useState(true);

    const handleAuth = async () => {
        if (!email || !password) {
            Alert.alert('Error', 'Please fill in all fields');
            return;
        }
        setLoading(true);
        try {
            if (isLogin) {
                await signInWithEmailAndPassword(auth, email, password);
            } else {
                await createUserWithEmailAndPassword(auth, email, password);
                Alert.alert('Success', 'Account created! Logging you in...');
            }
        } catch (error) {
            Alert.alert('Authentication Failed', error.message);
        } finally {
            setLoading(false);
        }
    };

    return (
        <View style={styles.container}>
            <Surface style={styles.card} elevation={4}>
                <Text variant="headlineMedium" style={styles.title}>Business Command</Text>
                <Text variant="bodyMedium" style={styles.subtitle}>
                    {isLogin ? 'Sign in to access your dashboard' : 'Create a new account'}
                </Text>

                <TextInput
                    label="Email"
                    value={email}
                    onChangeText={setEmail}
                    mode="outlined"
                    style={styles.input}
                    autoCapitalize="none"
                    keyboardType="email-address"
                />
                <TextInput
                    label="Password"
                    value={password}
                    onChangeText={setPassword}
                    mode="outlined"
                    secureTextEntry
                    style={styles.input}
                />

                <Button
                    mode="contained"
                    onPress={handleAuth}
                    loading={loading}
                    style={styles.button}
                >
                    {isLogin ? 'Sign In' : 'Create Account'}
                </Button>

                <Button
                    mode="text"
                    onPress={() => setIsLogin(!isLogin)}
                    style={{ marginTop: 8 }}
                >
                    {isLogin ? 'Need an account? Sign Up' : 'Already have an account? Sign In'}
                </Button>

                <Text style={{ textAlign: 'center', marginVertical: 10, color: 'white' }}>OR</Text>

                <Button
                    mode="outlined"
                    onPress={() => Alert.alert('Configuration Needed', 'To enable Google Login, you must add your Google Client ID in LoginScreen.js. For now, please use Email/Password Sign Up.')}
                    style={styles.googleButton}
                    icon="google"
                    textColor="white"
                >
                    Sign in with Google
                </Button>
            </Surface>
        </View>
    );
}

const styles = StyleSheet.create({
    container: {
        flex: 1,
        justifyContent: 'center',
        padding: 20,
        backgroundColor: '#0f172a',
    },
    card: {
        padding: 24,
        borderRadius: 16,
        backgroundColor: '#1e293b',
    },
    title: {
        color: '#f8fafc',
        textAlign: 'center',
        fontWeight: 'bold',
    },
    subtitle: {
        color: '#94a3b8',
        textAlign: 'center',
        marginBottom: 24,
    },
    input: {
        marginBottom: 16,
        backgroundColor: '#0f172a',
    },
    button: {
        marginTop: 8,
        paddingVertical: 6,
    },
    googleButton: {
        marginTop: 16,
    }
});
