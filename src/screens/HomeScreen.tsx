import React, { useEffect, useState } from 'react';
import { View, Text, StyleSheet, Button } from 'react-native';
import {
  BannerAd,
  BannerAdSize,
  BANNER_ID,
  buildRequestOptions,
  showInterstitialIfAllowed,
} from '../services/ads';

const HomeScreen: React.FC = () => {
  const [requestOptions, setRequestOptions] = useState<any>();

  useEffect(() => {
    (async () => {
      // Load consent-aware ad request options
      const opts = await buildRequestOptions();
      setRequestOptions(opts);
    })();
  }, []);

  return (
    <View style={styles.container}>
      <Text style={styles.title}>LabVision Dashboard</Text>
      <Text style={styles.subtitle}>Your Health Metrics</Text>

      <View style={styles.actions}>
        <Button title="Show Interstitial (test)" onPress={() => showInterstitialIfAllowed()} />
      </View>

      <View style={styles.bannerContainer}>
        <BannerAd
          unitId={BANNER_ID}
          size={BannerAdSize.ANCHORED_ADAPTIVE_BANNER}
          requestOptions={requestOptions}
        />
      </View>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    padding: 16,
  },
  title: {
    fontSize: 24,
    fontWeight: 'bold',
  },
  subtitle: {
    fontSize: 18,
    marginVertical: 10,
  },
  actions: {
    marginTop: 16,
  },
  bannerContainer: {
    position: 'absolute',
    bottom: 0,
    left: 0,
    right: 0,
    alignItems: 'center',
    paddingBottom: 8,
  },
});

export default HomeScreen;