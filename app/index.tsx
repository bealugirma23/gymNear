import {
  View,
  Text,
  StyleSheet,
  Dimensions,
  FlatList,
  TouchableOpacity,
  Animated,
} from "react-native";
import React, { useEffect, useMemo, useRef, useState } from "react";
// import MapView, { Callout, Marker } from "react-native-maps";
import * as Location from "expo-location";
import GymsCard from "@/components/card/GymsCard";
import axios from "axios";
import { router, useNavigation } from "expo-router";
import SearchBar from "@/components/UI/SearchBar";
import WebView from "react-native-webview";
export default function App() {
  const navigation = useNavigation();

  useEffect(() => {
    navigation.setOptions({ headerShown: false });
  }, [navigation]);

  const [location, setLocation] = useState<Location.LocationObject | null>(
    null
  );
  const initialRegion = useMemo(
    () => ({
      latitude: location ? location.coords.latitude : 9.0569282,
      longitude: location ? location.coords.longitude : 38.7085038,
      latitudeDelta: 0.0922,
      longitudeDelta: 0.0421,
    }),
    [location]
  );

  const [errorMsg, setErrorMsg] = useState<string>("");
  const [currentRegion, setCurrentRegion] = useState(initialRegion);
  const [loca, setloca] = useState<Location.LocationObject[]>([]);
  const [userLocation, setUserLocation] = useState(null);
  const bounceValue = useRef(new Animated.Value(1)).current;

  useEffect(() => {
    (async () => {
      let { status } = await Location.requestForegroundPermissionsAsync();
      if (status !== "granted") {
        setErrorMsg("Permission to access location was denied");
        return;
      }

      let location = await Location.getCurrentPositionAsync({});
      setLocation(location);
    })();
  }, []);

  useEffect(() => {
    const fetchmap = async () => {
      const response = await axios.get(
        "https://api.apify.com/v2/datasets/2oysjTs3b5snRLVhG/items?token=apify_api_JRHx6M4cstoR1qEJ62UbOa9DQbXcHb0lP6jP"
      );
      setloca(response.data);
    };
    fetchmap();
  }, []);

  // Filter locations based on the current region
  const filteredLocations = useMemo(() => {
    return loca.filter((gym) => {
      return (
        gym.location.lat >=
          currentRegion.latitude - currentRegion.latitudeDelta / 2 &&
        gym.location.lat <=
          currentRegion.latitude + currentRegion.latitudeDelta / 2 &&
        gym.location.lng >=
          currentRegion.longitude - currentRegion.longitudeDelta / 2 &&
        gym.location.lng <=
          currentRegion.longitude + currentRegion.longitudeDelta / 2
      );
    });
  }, [loca, currentRegion]);

  const generateMarkers = () => {
    const markers = [];
    // Generate markers for each listing
    loca.forEach((gyms, index) => {
      markers.push(`
        var marker${index} = L.marker([${gyms.location.lat}, ${gyms.location.lng}]).addTo(map)
          .bindPopup('<div>${gyms.neighborhood}</div>')
          .on('click', function() {
            this.openPopup();
          });
      `);
    });

    // Add marker for user location with ocean wave effect
    if (location) {
      console.log(location);

      markers.push(`
          var userMarker = L.marker([${location.coords.latitude}, ${location.coords.longitude}]).addTo(map)
          map.setView([${location.coords.latitude}, ${location.coords.longitude}], 12);
      
          var userCircle = L.circle([${location.coords.latitude}, ${location.coords.longitude}], {
            fillColor: '#35e',
            fillOpacity: 0.5,
            radius: 2000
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
        
        `);
    }

    return markers.join("");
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
        L.tileLayer('https://tile.openstreetmap.org/{z}/{x}/{y}.png', {
          attribution: ''
        }).addTo(map);
        
        ${generateMarkers()}
        map.on('moveend', function() {
        var center = map.getCenter();
        var zoom = map.getZoom();
        var bounds = map.getBounds();
        var message = JSON.stringify({
          type: 'regionChangeComplete',
          center: center,
          zoom: zoom,
          bounds: bounds
        });
        window.ReactNativeWebView.postMessage(message);
      });
      });

    </script>
  </body>
  </html>
`;

  return (
    <>
      <View style={styles.containers}>
        <WebView
          originWhitelist={["*"]}
          source={{ html }}
          style={{ flex: 1 }}
          javaScriptEnabled={true}
          domStorageEnabled={true}
          onMessage={(event) => {
            const data = JSON.parse(event.nativeEvent.data);
            if (data.type === "regionChangeComplete") {
              console.log("Region changed:", data);
              setCurrentRegion({
                latitude: data.center.lat,
                longitude: data.center.lng,
                latitudeDelta:
                  data.bounds._northEast.lat - data.bounds._southWest.lat,
                longitudeDelta:
                  data.bounds._northEast.lng - data.bounds._southWest.lng,
              });
            }
          }}
          onError={(syntheticEvent) => {
            const { nativeEvent } = syntheticEvent;
            console.warn("WebView error: ", nativeEvent);
          }}
        />

        {/* <MapView
          style={styles.map}
          showsUserLocation
          initialRegion={initialRegion}
          onRegionChangeComplete={(region) => setCurrentRegion(region)}
        >
          {loca && loca.length > 0 ? (
            loca.map((gyms: any, index: number) => (
              <Marker
                key={index}
                coordinate={{
                  latitude: gyms.location.lat,
                  longitude: gyms.location.lng,
                }}
              >
                <Callout onPress={() => router.push("/details")}>
                  <Text>{gyms.title}</Text>
                  <Text>{gyms.neighborhood}</Text>
                </Callout>
              </Marker>
            ))
          ) : (
            <></>
          )}
        </MapView> */}
        {/* bottom cards */}
        <View style={{ position: "absolute", bottom: 5 }}>
          <FlatList
            horizontal
            data={filteredLocations}
            keyExtractor={(item, index) => item.cid}
            renderItem={({ item }) => <GymsCard gyms={item} />}
            contentContainerStyle={styles.flatListContent}
            showsHorizontalScrollIndicator={false}
          />
        </View>
      </View>
      <TouchableOpacity
        onPress={() => router.push("/search")}
        style={{ position: "absolute", top: 0, width: "90%", right: 0 }}
      >
        <SearchBar disbled={true} />
      </TouchableOpacity>
    </>
  );
}

const styles = StyleSheet.create({
  containers: {
    flex: 1,
    backgroundColor: "transparent",
  },
  contentContainer: {
    flex: 1,
    alignItems: "center",
  },
  title: {
    fontSize: 20,
    fontWeight: "bold",
    color: "#808080",
  },
  flatListContent: {
    paddingHorizontal: 1,
  },
  container: {
    flex: 1,
    backgroundColor: "transparent",
  },
  map: {
    width: "100%",
    height: "100%",
  },
  scrollView: {
    width: "100%",
    height: "30%",
    position: "absolute",
    bottom: 0,
  },
  scrollViewContent: {
    alignItems: "center",
    paddingHorizontal: 10,
  },
  card: {
    width: Dimensions.get("window").width * 0.8,
    backgroundColor: "white",
    borderRadius: 10,
    padding: 10,
    marginHorizontal: 10,
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.8,
    shadowRadius: 2,
    elevation: 5,
  },
  cardTitle: {
    fontSize: 18,
    fontWeight: "bold",
  },
  cardDescription: {
    marginTop: 5,
    fontSize: 14,
  },
});
