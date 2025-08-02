import React, { useRef, useEffect } from 'react';
import { View, StyleSheet } from 'react-native';
import { WebView } from 'react-native-webview';

export default function MapComponent({ location, markers = [], onMapPress }) {
  const webViewRef = useRef(null);

  // Vous pouvez changer ces coordonnées par défaut
  const defaultLocation = { lat: 35.8256, lng: 10.6369 }; // Paris
  // Autres exemples :
  // { lat: 33.8869, lng: 9.5375 } // Kairouan, Tunisie
  // { lat: 35.8256, lng: 10.6369 } // Sousse, Tunisie
  // { lat: 36.8190, lng: 10.1658 } // Carthage, Tunisie
  
  const initialLocation = location ? 
    { lat: location.coords.latitude, lng: location.coords.longitude } :
    defaultLocation;

  const htmlContent = `
    <!DOCTYPE html>
    <html>
    <head>
      <meta charset="utf-8">
      <meta name="viewport" content="width=device-width, initial-scale=1.0">
      <link rel="stylesheet" href="https://unpkg.com/leaflet@1.9.4/dist/leaflet.css" />
      <style>
        body { margin: 0; padding: 0; }
        #map { height: 100vh; width: 100vw; }
        .leaflet-control-attribution { display: none; }
      </style>
    </head>
    <body>
      <div id="map"></div>
      <script src="https://unpkg.com/leaflet@1.9.4/dist/leaflet.js"></script>
      <script>
        let map;
        let markersLayer = [];

        function initMap() {
          map = L.map('map').setView([${initialLocation.lat}, ${initialLocation.lng}], 13);
          
          L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png', {
            attribution: '© OpenStreetMap'
          }).addTo(map);

          // Ajouter un marqueur initial si une position est disponible
          if (${location ? 'true' : 'false'}) {
            const marker = L.marker([${initialLocation.lat}, ${initialLocation.lng}]).addTo(map);
            marker.bindPopup('<b>Ma position</b><br>Vous êtes ici').openPopup();
          }

          // Événement de clic sur la carte
          map.on('click', function(e) {
            try {
              window.ReactNativeWebView.postMessage(JSON.stringify({
                type: 'mapClick',
                latitude: e.latlng.lat,
                longitude: e.latlng.lng
              }));
            } catch (error) {
              console.log('Erreur envoi message:', error);
            }
          });

          console.log('Carte initialisée avec succès');
        }

        function addMarker(lat, lng, title, description) {
          const marker = L.marker([lat, lng]).addTo(map);
          if (title && description) {
            marker.bindPopup('<b>' + title + '</b><br>' + description);
          }
          markersLayer.push(marker);
        }

        function clearMarkers() {
          markersLayer.forEach(marker => {
            map.removeLayer(marker);
          });
          markersLayer = [];
        }

        function updateMarkers(markersData) {
          clearMarkers();
          markersData.forEach(markerData => {
            addMarker(
              markerData.coordinate.latitude,
              markerData.coordinate.longitude,
              markerData.title,
              markerData.description
            );
          });
        }

        // Fonction pour recevoir les messages de React Native
        document.addEventListener('message', function(event) {
          try {
            const data = JSON.parse(event.data);
            if (data.type === 'updateMarkers') {
              updateMarkers(data.markers);
            }
          } catch (error) {
            console.log('Erreur traitement message:', error);
          }
        });

        // Initialiser la carte au chargement
        window.addEventListener('load', function() {
          initMap();
        });
      </script>
    </body>
    </html>
  `;

  useEffect(() => {
    if (webViewRef.current && markers.length >= 0) {
      const message = JSON.stringify({
        type: 'updateMarkers',
        markers: markers
      });
      
      setTimeout(() => {
        webViewRef.current.postMessage(message);
      }, 1000);
    }
  }, [markers]);

  const handleMessage = (event) => {
    try {
      const data = JSON.parse(event.nativeEvent.data);
      if (data.type === 'mapClick' && onMapPress) {
        onMapPress({
          latitude: data.latitude,
          longitude: data.longitude
        });
      }
    } catch (error) {
      console.error('Erreur lors du traitement du message:', error);
    }
  };

  return (
    <View style={styles.container}>
      <WebView
        ref={webViewRef}
        source={{ html: htmlContent }}
        style={styles.webview}
        onMessage={handleMessage}
        javaScriptEnabled={true}
        domStorageEnabled={true}
        startInLoadingState={true}
        mixedContentMode="compatibility"
        allowsInlineMediaPlayback={true}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  webview: {
    flex: 1,
  },
});