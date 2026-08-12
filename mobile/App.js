import React, { useEffect, useState, useRef } from 'react';
import { StyleSheet, View, Text, Platform } from 'react-native';
import MapView, { Marker, PROVIDER_GOOGLE } from 'react-native-maps';
import * as Location from 'expo-location';
import io from 'socket.io-client';
import { API_URL } from '@env';

const API_BASE = API_URL || 'http://10.0.2.2:4000';

export default function App() {
  const [location, setLocation] = useState(null);
  const [errorMsg, setErrorMsg] = useState(null);
  const [stations, setStations] = useState([]);
  const socketRef = useRef(null);

  useEffect(() => {
    (async () => {
      try {
        const { status } = await Location.requestForegroundPermissionsAsync();
        if (status !== 'granted') {
          setErrorMsg('Permission to access location was denied');
          return;
        }
        const loc = await Location.getCurrentPositionAsync({});
        setLocation(loc.coords);
        fetchStations(loc.coords);

        const socket = io(API_BASE, { transports: ['websocket'] });
        socketRef.current = socket;
        socket.on('connect', () => console.log('socket connected'));
        socket.on('station_update', (updated) => {
          setStations(prev => prev.map(s => s.id === updated.id ? updated : s));
        });
      } catch (err) {
        console.error(err);
      }
    })();

    return () => {
      socketRef.current?.disconnect();
    };
  }, []);

  const fetchStations = async (coords) => {
    try {
      const res = await fetch(`${API_BASE}/api/stations/nearby?lat=${coords.latitude}&lng=${coords.longitude}&radius=5`);
      const json = await res.json();
      setStations(json);
      const regionName = `region:${Math.round(coords.latitude*10)/10}:${Math.round(coords.longitude*10)/10}`;
      socketRef.current?.emit('join_region', regionName);
    } catch (err) {
      console.error(err);
    }
  };

  if (!location) {
    return (
      <View style={styles.center}>
        <Text>{errorMsg || 'Fetching location...'}</Text>
      </View>
    );
  }

  return (
    <View style={styles.container}>
      <MapView
        style={styles.map}
        provider={PROVIDER_GOOGLE}
        initialRegion={{
          latitude: location.latitude,
          longitude: location.longitude,
          latitudeDelta: 0.05,
          longitudeDelta: 0.05,
        }}
      >
        <Marker coordinate={{ latitude: location.latitude, longitude: location.longitude }} title="You" pinColor="blue" />
        {stations.map(st => (
          <Marker
            key={st.id}
            coordinate={{ latitude: parseFloat(st.lat), longitude: parseFloat(st.lng) }}
            title={st.name}
            description={`${st.available_chargers}/${st.total_chargers} chargers`}
          />
        ))}
      </MapView>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1 },
  map: { flex: 1 },
  center: { flex: 1, justifyContent: 'center', alignItems: 'center' }
});
