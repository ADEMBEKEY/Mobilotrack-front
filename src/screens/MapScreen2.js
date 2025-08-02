import React, { useState, useEffect } from 'react';
import { View, StyleSheet, Text, TouchableOpacity, Alert } from 'react-native';
import * as Location from 'expo-location';
import MapComponent from '../components/MapComponent';

export default function MapScreen2() {
  const [location, setLocation] = useState(null);
  const [errorMsg, setErrorMsg] = useState(null);
  const [markers, setMarkers] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    getLocationPermission();
  }, []);

  const getLocationPermission = async () => {
    try {
      setLoading(true);
      let { status } = await Location.requestForegroundPermissionsAsync();

      if (status !== 'granted') {
        setErrorMsg('Permission d\'accès à la localisation refusée');
        setLoading(false);
        // Utiliser une position par défaut même sans permission
        setLocation({
          coords: {
            latitude: 48.8566,  // Paris - changez ces coordonnées
            longitude: 2.3522,
            accuracy: 0,
            altitude: 0,
            altitudeAccuracy: 0,
            heading: 0,
            speed: 0
          }
        });
        return;
      }

      console.log('Permission accordée, obtention de la position...');
      let location = await Location.getCurrentPositionAsync({
        accuracy: Location.Accuracy.High,
        timeout: 15000,
      });

      console.log('Position obtenue:', location);
      setLocation(location);
      setLoading(false);

    } catch (error) {
      console.error('Erreur géolocalisation:', error);
      setErrorMsg('Erreur lors de l\'obtention de la localisation');
      setLoading(false);
      // Position par défaut en cas d'erreur
      setLocation({
        coords: {
          latitude: 48.8566,  // Paris - changez ces coordonnées
          longitude: 2.3522,
          accuracy: 0,
          altitude: 0,
          altitudeAccuracy: 0,
          heading: 0,
          speed: 0
        }
      });
    }
  };

  const addMarker = (coordinate) => {
    console.log('Ajout marqueur:', coordinate);
    const newMarker = {
      id: Date.now(),
      coordinate,
      title: `Point ${markers.length + 1}`,
      description: `Lat: ${coordinate.latitude.toFixed(6)}, Lng: ${coordinate.longitude.toFixed(6)}`
    };
    setMarkers([...markers, newMarker]);
  };

  const clearMarkers = () => {
    setMarkers([]);
    Alert.alert('Marqueurs effacés', 'Tous les marqueurs ont été supprimés');
  };

  const retryLocation = () => {
    setErrorMsg(null);
    setLoading(true);
    getLocationPermission();
  };

  if (loading) {
    return (
      <View style={styles.loadingContainer}>
        <Text style={styles.loadingText}>Chargement de la localisation...</Text>
        <TouchableOpacity style={styles.retryButton} onPress={retryLocation}>
          <Text style={styles.retryButtonText}>Réessayer</Text>
        </TouchableOpacity>
      </View>
    );
  }

  return (
    <View style={styles.container}>
      <View style={styles.header}>
        <Text style={styles.title}>MobiloTrack</Text>
        <View style={styles.headerButtons}>
          <TouchableOpacity style={styles.button} onPress={retryLocation}>
            <Text style={styles.buttonText}>📍</Text>
          </TouchableOpacity>
          <TouchableOpacity style={styles.clearButton} onPress={clearMarkers}>
            <Text style={styles.clearButtonText}>Effacer</Text>
          </TouchableOpacity>
        </View>
      </View>

      {errorMsg ? (
        <View style={styles.errorContainer}>
          <Text style={styles.errorText}>{errorMsg}</Text>
          <TouchableOpacity style={styles.retryButton} onPress={retryLocation}>
            <Text style={styles.retryButtonText}>Réessayer</Text>
          </TouchableOpacity>
        </View>
      ) : (
        <MapComponent
          location={location}
          markers={markers}
          onMapPress={addMarker}
        />
      )}

      <View style={styles.footer}>
        <Text style={styles.footerText}>
          Marqueurs: {markers.length} | Cliquez sur la carte pour ajouter un point
        </Text>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#fff',
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: 20,
    paddingTop: 50,
    paddingBottom: 15,
    backgroundColor: '#4A90E2',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.25,
    shadowRadius: 3.84,
    elevation: 5,
  },
  title: {
    fontSize: 24,
    fontWeight: 'bold',
    color: '#fff',
  },
  headerButtons: {
    flexDirection: 'row',
    gap: 10,
  },
  button: {
    backgroundColor: '#fff',
    paddingHorizontal: 12,
    paddingVertical: 8,
    borderRadius: 20,
  },
  buttonText: {
    fontSize: 16,
  },
  clearButton: {
    backgroundColor: '#fff',
    paddingHorizontal: 15,
    paddingVertical: 8,
    borderRadius: 20,
  },
  clearButtonText: {
    color: '#4A90E2',
    fontWeight: 'bold',
    fontSize: 14,
  },
  loadingContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    padding: 20,
  },
  loadingText: {
    fontSize: 18,
    color: '#666',
    marginBottom: 20,
  },
  errorContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    padding: 20,
  },
  errorText: {
    fontSize: 16,
    color: '#FF6B6B',
    textAlign: 'center',
    marginBottom: 20,
  },
  retryButton: {
    backgroundColor: '#4A90E2',
    paddingHorizontal: 20,
    paddingVertical: 10,
    borderRadius: 25,
  },
  retryButtonText: {
    color: '#fff',
    fontWeight: 'bold',
    fontSize: 16,
  },
  footer: {
    backgroundColor: '#f5f5f5',
    paddingHorizontal: 20,
    paddingVertical: 10,
    borderTopWidth: 1,
    borderTopColor: '#e0e0e0',
  },
  footerText: {
    fontSize: 12,
    color: '#666',
    textAlign: 'center',
  },
});