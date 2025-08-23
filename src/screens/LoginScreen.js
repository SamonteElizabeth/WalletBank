import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  TouchableOpacity,
  StyleSheet,
  Alert,
  Dimensions,
} from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import { useAuth } from '../contexts/AuthContext';

const { width } = Dimensions.get('window');

export default function LoginScreen({ navigation }) {
  const [pin, setPin] = useState('');
  const [isCreatingPin, setIsCreatingPin] = useState(false);
  const [confirmPin, setConfirmPin] = useState('');
  const { login, createPin, isAuthenticated, hasPin, loading } = useAuth();

  useEffect(() => {
    if (loading) return;
    
    if (isAuthenticated) {
      navigation.replace('Main');
    } else if (!hasPin) {
      setIsCreatingPin(true);
    }
  }, [isAuthenticated, hasPin, loading, navigation]);

  const handleNumberPress = async (num) => {
    if (isCreatingPin) {
      if (pin.length < 4) {
        const newPin = pin + num;
        setPin(newPin);
        
        if (newPin.length === 4) {
          // First PIN complete, ask for confirmation
          return;
        }
      } else if (confirmPin.length < 4) {
        const newConfirmPin = confirmPin + num;
        setConfirmPin(newConfirmPin);
        
        if (newConfirmPin.length === 4) {
          if (pin === newConfirmPin) {
            try {
              await createPin(pin);
              Alert.alert('Success', 'PIN created successfully!');
              setIsCreatingPin(false);
              setPin('');
              setConfirmPin('');
            } catch (error) {
              Alert.alert('Error', 'Failed to create PIN');
            }
          } else {
            Alert.alert('Error', 'PINs do not match');
            setPin('');
            setConfirmPin('');
          }
        }
      }
    } else {
      if (pin.length < 4) {
        const newPin = pin + num;
        setPin(newPin);
        
        if (newPin.length === 4) {
          const success = await login(newPin);
          if (!success) {
            Alert.alert('Error', 'Invalid PIN');
            setPin('');
          }
        }
      }
    }
  };

  const handleBackspace = () => {
    if (isCreatingPin && pin.length === 4 && confirmPin.length > 0) {
      setConfirmPin(confirmPin.slice(0, -1));
    } else {
      setPin(pin.slice(0, -1));
    }
  };

  const renderDots = () => {
    const currentPin = isCreatingPin && pin.length === 4 ? confirmPin : pin;
    return (
      <View style={styles.dotsContainer}>
        {[0, 1, 2, 3].map((index) => (
          <View
            key={index}
            style={[
              styles.dot,
              currentPin.length > index && styles.filledDot,
            ]}
          />
        ))}
      </View>
    );
  };

  const renderNumberPad = () => {
    const numbers = [
      ['1', '2', '3'],
      ['4', '5', '6'],
      ['7', '8', '9'],
      ['', '0', 'backspace'],
    ];

    return (
      <View style={styles.numberPad}>
        {numbers.map((row, rowIndex) => (
          <View key={rowIndex} style={styles.numberRow}>
            {row.map((num, colIndex) => (
              <TouchableOpacity
                key={colIndex}
                style={[
                  styles.numberButton,
                  num === '' && styles.emptyButton,
                ]}
                onPress={() => {
                  if (num === 'backspace') {
                    handleBackspace();
                  } else if (num !== '') {
                    handleNumberPress(num);
                  }
                }}
                disabled={num === ''}
              >
                {num === 'backspace' ? (
                  <Ionicons name="backspace-outline" size={24} color="#333" />
                ) : (
                  <Text style={styles.numberText}>{num}</Text>
                )}
              </TouchableOpacity>
            ))}
          </View>
        ))}
      </View>
    );
  };

  const getTitle = () => {
    if (isCreatingPin) {
      if (pin.length === 4) {
        return 'Confirm your PIN';
      }
      return 'Create your PIN';
    }
    return 'Enter your PIN';
  };

  if (loading) {
    return (
      <SafeAreaView style={styles.container}>
        <View style={styles.loadingContainer}>
          <Text>Loading...</Text>
        </View>
      </SafeAreaView>
    );
  }

  return (
    <LinearGradient
      colors={['#667eea', '#764ba2']}
      style={styles.container}
    >
      <SafeAreaView style={styles.container}>
        <View style={styles.content}>
          <View style={styles.header}>
            <View style={styles.iconContainer}>
              <Ionicons name="wallet" size={40} color="white" />
            </View>
            <Text style={styles.title}>BudgetMate</Text>
            <Text style={styles.subtitle}>{getTitle()}</Text>
          </View>

          {renderDots()}
          {renderNumberPad()}
        </View>
      </SafeAreaView>
    </LinearGradient>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  loadingContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
  },
  content: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    paddingHorizontal: 20,
  },
  header: {
    alignItems: 'center',
    marginBottom: 60,
  },
  iconContainer: {
    width: 80,
    height: 80,
    backgroundColor: 'rgba(255, 255, 255, 0.2)',
    borderRadius: 20,
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: 20,
  },
  title: {
    fontSize: 32,
    fontWeight: 'bold',
    color: 'white',
    marginBottom: 8,
  },
  subtitle: {
    fontSize: 16,
    color: 'rgba(255, 255, 255, 0.8)',
  },
  dotsContainer: {
    flexDirection: 'row',
    justifyContent: 'center',
    marginBottom: 60,
  },
  dot: {
    width: 20,
    height: 20,
    borderRadius: 10,
    backgroundColor: 'rgba(255, 255, 255, 0.3)',
    marginHorizontal: 10,
  },
  filledDot: {
    backgroundColor: 'white',
  },
  numberPad: {
    width: width * 0.8,
  },
  numberRow: {
    flexDirection: 'row',
    justifyContent: 'space-around',
    marginBottom: 20,
  },
  numberButton: {
    width: 70,
    height: 70,
    borderRadius: 35,
    backgroundColor: 'white',
    justifyContent: 'center',
    alignItems: 'center',
    elevation: 3,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.25,
    shadowRadius: 3.84,
  },
  emptyButton: {
    backgroundColor: 'transparent',
    elevation: 0,
    shadowOpacity: 0,
  },
  numberText: {
    fontSize: 24,
    fontWeight: '600',
    color: '#333',
  },
});