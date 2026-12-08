import React, { useState, useEffect } from 'react';
import { View, Text, TextInput, TouchableOpacity, StyleSheet, ActivityIndicator, Alert, Image } from 'react-native';
import KeyboardAwareLayout from '../components/KeyboardAwareLayout';
import { Ionicons } from '@expo/vector-icons';
import { useDispatch, useSelector } from 'react-redux';
import { login, reset } from '../store/authSlice';
import type { MobileOtpChallenge } from '../services/authService';
import type { AppDispatch, RootState } from '../store';

export default function LoginScreen({ navigation }: any) {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [mobileOtp, setMobileOtp] = useState<MobileOtpChallenge>();
  const [otpCode, setOtpCode] = useState('');
  const [showPassword, setShowPassword] = useState(false);

  const dispatch = useDispatch<AppDispatch>();
  const { user, isLoading, isError, isSuccess, message } = useSelector((state: RootState) => state.auth);

  useEffect(() => {
    if (isError) {
      Alert.alert('Error', message);
      dispatch(reset());
    }

    if (isSuccess || user) {
      Alert.alert('Success', 'You are logged in!');
      // Navigate to Home or Dashboard (create later)
      dispatch(reset());
    }
  }, [user, isError, isSuccess, message, dispatch]);

  const handleLogin = async (resend = false) => {
    if (!email || !password) {
      Alert.alert('Error', 'Please fill in all fields');
      return;
    }
    if (mobileOtp && !resend && otpCode.length !== 6) {
      Alert.alert('Mobile verification', 'Enter the 6-digit OTP sent to your mobile number.');
      return;
    }
    const result = await dispatch(login({
      email,
      password,
      ...(mobileOtp && !resend && { otpChallenge: mobileOtp.challenge, otpCode }),
    }));
    if (login.fulfilled.match(result) && result.payload.otpRequired === true) {
      setMobileOtp(result.payload as MobileOtpChallenge);
      setOtpCode('');
    }
  };

  return (
    <KeyboardAwareLayout style={{ flex: 1, backgroundColor: '#f8fafc' }} contentContainerStyle={{ flexGrow: 1, justifyContent: 'center', padding: 24 }}>
      <View style={styles.logoContainer}>
        <Image
          source={require('../../assets/fast_logo.png')}
          style={styles.logo}
          resizeMode="contain"
        />
      </View>
      <Text style={styles.subtitle}>Welcome back! Please login.</Text>

      <View style={styles.inputContainer}>
        <Text style={styles.label}>Email Address</Text>
        <TextInput
          style={styles.input}
          value={email}
          editable={!mobileOtp}
          onChangeText={setEmail}
          keyboardType="email-address"
          autoCapitalize="none"
          placeholder="Enter your email"
        />
      </View>

      <View style={styles.inputContainer}>
        <Text style={styles.label}>Password</Text>
        <View style={styles.passwordContainer}>
          <TextInput
            style={styles.passwordInput}
            value={password}
            editable={!mobileOtp}
            onChangeText={setPassword}
            secureTextEntry={!showPassword}
            placeholder="Enter your password"
          />
          <TouchableOpacity style={styles.eyeIcon} onPress={() => setShowPassword(!showPassword)}>
            <Ionicons name={showPassword ? 'eye-off' : 'eye'} size={20} color="#64748b" />
          </TouchableOpacity>
        </View>
      </View>

      {mobileOtp && (
        <View style={styles.inputContainer}>
          <Text style={styles.label}>SMS code for mobile ending in {mobileOtp.phoneLastFour}</Text>
          <TextInput
            style={styles.input}
            value={otpCode}
            onChangeText={value => setOtpCode(value.replace(/\D/g, '').slice(0, 6))}
            keyboardType="number-pad"
            autoComplete="sms-otp"
            maxLength={6}
            placeholder="6-digit OTP"
          />
          <TouchableOpacity onPress={() => void handleLogin(true)} disabled={isLoading}>
            <Text style={styles.linkText}>Resend OTP</Text>
          </TouchableOpacity>
        </View>
      )}

      <TouchableOpacity style={styles.button} onPress={() => void handleLogin()} disabled={isLoading}>
        {isLoading ? (
          <ActivityIndicator color="#fff" />
        ) : (
          <Text style={styles.buttonText}>{mobileOtp ? 'Verify and log in' : 'Log In'}</Text>
        )}
      </TouchableOpacity>

      <TouchableOpacity onPress={() => navigation.navigate('Register')} style={styles.linkContainer}>
        <Text style={styles.linkText}>Don't have an account? <Text style={styles.linkBold}>Register</Text></Text>
      </TouchableOpacity>
    </KeyboardAwareLayout>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#f8fafc', // slate-50 equivalent
    padding: 24,
    justifyContent: 'center',
  },
  logoContainer: {
    alignItems: 'center',
    marginBottom: 12,
  },
  logo: {
    width: 220,
    height: 75,
  },
  title: {
    fontSize: 28,
    fontWeight: 'bold',
    color: '#0f172a', // slate-900
    marginBottom: 8,
    textAlign: 'center',
  },
  subtitle: {
    fontSize: 14,
    color: '#64748b', // slate-500
    marginBottom: 28,
    textAlign: 'center',
  },
  inputContainer: {
    marginBottom: 16,
  },
  label: {
    fontSize: 14,
    fontWeight: '600',
    color: '#334155', // slate-700
    marginBottom: 8,
  },
  
  passwordContainer: { flexDirection: 'row', alignItems: 'center', backgroundColor: '#ffffff', borderWidth: 1, borderColor: '#e2e8f0', borderRadius: 12 },
  passwordInput: { flex: 1, paddingHorizontal: 16, paddingVertical: 12, fontSize: 16, color: '#0f172a' },
  eyeIcon: { padding: 12 },

  input: {
    backgroundColor: '#ffffff',
    borderWidth: 1,
    borderColor: '#e2e8f0', // slate-200
    borderRadius: 12,
    paddingHorizontal: 16,
    paddingVertical: 12,
    fontSize: 16,
    color: '#0f172a',
  },
  button: {
    backgroundColor: '#034b71', // primary FAST logo teal-navy
    borderRadius: 12,
    paddingVertical: 14,
    alignItems: 'center',
    marginTop: 16,
  },
  buttonText: {
    color: '#ffffff',
    fontSize: 16,
    fontWeight: 'bold',
  },
  linkContainer: {
    marginTop: 24,
    alignItems: 'center',
  },
  linkText: {
    color: '#64748b',
    fontSize: 14,
  },
  linkBold: {
    color: '#034b71',
    fontWeight: 'bold',
  },
});
