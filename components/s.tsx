import React, { useState, useEffect, useRef } from 'react';
import { SafeAreaView, StyleSheet, Button, Animated } from 'react-native';
import { WebView } from 'react-native-webview';
import firebase from 'firebase/compat/app';
import 'firebase/compat/database';
import * as Location from 'expo-location';

const Mapview = () => {
  const [userLocation, setUserLocation] = useState(null);
  const [listings, setListings] = useState([]);
  const bounceValue = useRef(new Animated.Value(1)).current;

  useEffect(() => {
    if (!firebase.apps.length) {
      firebase.initializeApp({
        // Your Firebase config here
        databaseURL: "https://chrome-weft-398411-default-rtdb.asia-southeast1.firebasedatabase.app",
      });
    }

    const fetchListings = async () => {
      try {
        const snapshot = await firebase.database().ref('06-06-24_backup/listings').once('value');
        const data = snapshot.val();
        if (data) {
          const extractedListings = Object.values(data).map(({ latitude, longitude, price, imageURLs,option_type }) => ({
            latitude,
            longitude,
            price,
            imageURLs,
            option_type,
          }));
          setListings(extractedListings);
        }
      } catch (error) {
        console.error('Error fetching listings:', error);
      }
    };

    fetchListings();
  }, []);

  const getUserLocation = async () => {
    try {
      const { status } = await Location.requestForegroundPermissionsAsync();
      if (status !== 'granted') {
        alert('Permission denied', 'Please enable location services to use this feature.');
        return;
      }

      const location = await Location.getCurrentPositionAsync({});
      const { latitude, longitude } = location.coords;

      setUserLocation({ latitude, longitude });

      const address = await reverseGeocode(latitude, longitude);

      // alert('User address:', address);

      Animated.sequence([
        Animated.spring(bounceValue, { toValue: 1.2, friction: 1, useNativeDriver: true }),
        Animated.spring(bounceValue, { toValue: 1, friction: 1, useNativeDriver: true })
      ]).start();

    } catch (error) {
      console.error('Error getting location:', error);
      alert('Error', 'Failed to get user location.');
    }
  };

  const reverseGeocode = async (latitude, longitude) => {
    try {
      const response = await fetch(`https://nominatim.openstreetmap.org/reverse?format=jsonv2&lat=${latitude}&lon=${longitude}`);
      const data = await response.json();
      if (data && data.address) {
        const { road, city, country } = data.address;
        return `${road}, ${city}, ${country}`;
      } else {
        return 'Address not found';
      }
    } catch (error) {
      console.error('Error fetching address:', error);
      return 'Error fetching address';
    }
  };

  const generateMarkers = () => {
    const markers = [];
    // Generate markers for each listing
    listings.forEach(({ latitude, longitude, price, imageURLs,option_type }, index) => {
      markers.push(`
        var marker${index} = L.marker([${latitude}, ${longitude}]).addTo(map)
          .bindPopup('<div><img src="${imageURLs[1]}" style="width: 100px; height: auto;"><br> $ ${price}</div> <br> for  ${option_type}</div> ')
          .on('click', function() {
            this.openPopup();
          });
      `);
    });


    // Add marker for user location with ocean wave effect
    if (userLocation) {
        markers.push(`
          var userMarker = L.marker([${userLocation.latitude}, ${userLocation.longitude}]).addTo(map)
            .bindPopup('Your Location')
            .openPopup();
          map.setView([${userLocation.latitude}, ${userLocation.longitude}], 12);
      
          var userCircle = L.circle([${userLocation.latitude}, ${userLocation.longitude}], {
            fillColor: '#35e',
            fillOpacity: 0.5,
            radius: 950
          }).addTo(map);
      
          // Ocean wave effect
          var keyframes = \`
            @keyframes wave {
              0% { transform: translateY(0); }
              50% { transform: translateY(-100px); }
              100% { transform: translateY(90); }
            }
          \`;
      
          var style = document.createElement('style');
          style.innerHTML = keyframes;
          document.head.appendChild(style);
      
          userMarker.on('add', function() {
            this._icon.style.animation = "wave 1.5s ease-in-out infinite";
          });
      
          // Disable the marker after 10 seconds
          setTimeout(function() {
            map.removeLayer(userMarker);
            map.removeLayer(userCircle);
          }, 5000);
        `);
      }
      
  
      return markers.join('');
    };
  
    const html = `
      <!DOCTYPE html>
      <html>
      <head>
        <title>Leaflet Map</title>
        <meta name="viewport" content="width=device-width, initial-scale=1.0">
        <link rel="stylesheet" href="https://unpkg.com/leaflet/dist/leaflet.css" />
        <style>
          #map {
            width: 100%;
            height: 100%;
          }
          html, body {
            margin: 0;
            padding: 0;
            height: 100%;
            overflow: hidden;
          }
          .popup-content {
            max-width: 200px;
          }
          .popup-image {
            width: 100%;
            height: auto;
          }
        </style>
      </head>
      <body>
        <div id="map"></div>
        <script src="https://unpkg.com/leaflet/dist/leaflet.js"></script>
        <script>
          document.addEventListener('DOMContentLoaded', function() {
            var map = L.map('map').setView([9.005401, 38.763611], 12);
            L.tileLayer('https://mt0.google.com/vt/lyrs=y&j1=en&x={x}&y={y}&z={z}', {
              attribution: '© OpenStreetMap contributors'
            }).addTo(map);
            
            ${generateMarkers()}
          });
        </script>
      </body>
      </html>
    `;
  
    return (
      <SafeAreaView style={styles.container}>
        <Button onPress={getUserLocation} title="Get My Location" />
        <WebView
          originWhitelist={['*']}
          source={{ html }}
          style={styles.webview}
          javaScriptEnabled={true}
          domStorageEnabled={true}
          onMessage={(event) => {
            console.log("WebView message:", event.nativeEvent.data);
          }}
          onError={(syntheticEvent) => {
            const { nativeEvent } = syntheticEvent;
            console.warn('WebView error: ', nativeEvent);
          }}
        />
      </SafeAreaView>
    );
  };
  
  const styles = StyleSheet.create({
    container: {
      flex: 1,
    },
    webview: {
      flex: 1,
    },
  });
  
  export default Mapview;
  