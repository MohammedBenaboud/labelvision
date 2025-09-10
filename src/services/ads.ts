import { Platform } from 'react-native';
import Constants from 'expo-constants';
import mobileAds, {
  AdsConsent,
  AdsConsentStatus,
  AdsConsentDebugGeography,
  MaxAdContentRating,
  InterstitialAd,
  RewardedAd,
  AdEventType,
  RewardedAdEventType,
  TestIds,
  BannerAd,
  BannerAdSize,
} from 'react-native-google-mobile-ads';
import AsyncStorage from '@react-native-async-storage/async-storage';

// Configure your real Ad Unit IDs here (reads from app.config extra if present)
const EXTRA = (Constants?.expoConfig as any)?.extra || {};
const REAL_BANNER_ID = Platform.select({
  ios: EXTRA?.admob?.ios_banner ?? 'ca-app-pub-xxxxxxxxxxxxxxxx/ios-banner',
  android: EXTRA?.admob?.android_banner ?? 'ca-app-pub-xxxxxxxxxxxxxxxx/android-banner',
  default: '',
});
const REAL_INTERSTITIAL_ID = Platform.select({
  ios: EXTRA?.admob?.ios_interstitial ?? 'ca-app-pub-xxxxxxxxxxxxxxxx/ios-interstitial',
  android: EXTRA?.admob?.android_interstitial ?? 'ca-app-pub-xxxxxxxxxxxxxxxx/android-interstitial',
  default: '',
});
const REAL_REWARDED_ID = Platform.select({
  ios: EXTRA?.admob?.ios_rewarded ?? 'ca-app-pub-xxxxxxxxxxxxxxxx/ios-rewarded',
  android: EXTRA?.admob?.android_rewarded ?? 'ca-app-pub-xxxxxxxxxxxxxxxx/android-rewarded',
  default: '',
});

// Use test IDs in development
export const BANNER_ID = __DEV__ ? TestIds.BANNER : (REAL_BANNER_ID || '');
export const INTERSTITIAL_ID = __DEV__ ? TestIds.INTERSTITIAL : (REAL_INTERSTITIAL_ID || '');
export const REWARDED_ID = __DEV__ ? TestIds.REWARDED : (REAL_REWARDED_ID || '');

// Consent keys
const CONSENT_STATUS_KEY = 'ads_consent_status_v1';
const PERSONALIZED_KEY = 'ads_personalized_v1';
const INTERSTITIAL_LOG_KEY = 'ads_interstitial_log_v1';

export type ConsentState = {
  status: AdsConsentStatus;
  personalized: boolean;
};

export async function requestConsentIfNeeded(): Promise<ConsentState> {
  try {
    // Debug geography can be enabled during development
    // await AdsConsent.requestInfoUpdate({
    //   debugGeography: AdsConsentDebugGeography.EEA,
    // });

    const info = await AdsConsent.requestInfoUpdate();
    let status = info.status;

    if (info.isConsentFormAvailable) {
      const form = await AdsConsent.loadForm();
      const res = await form.show();
      status = res.status;
    }

    const canPersonalize =
      status === AdsConsentStatus.OBTAINED || status === AdsConsentStatus.NOT_REQUIRED;

    const consent: ConsentState = {
      status,
      personalized: canPersonalize,
    };

    await AsyncStorage.setItem(CONSENT_STATUS_KEY, String(status));
    await AsyncStorage.setItem(PERSONALIZED_KEY, JSON.stringify(canPersonalize));

    return consent;
  } catch (e) {
    // If consent fails, default to non-personalized ads
    const fallback: ConsentState = {
      status: AdsConsentStatus.UNKNOWN,
      personalized: false,
    };
    await AsyncStorage.setItem(CONSENT_STATUS_KEY, String(AdsConsentStatus.UNKNOWN));
    await AsyncStorage.setItem(PERSONALIZED_KEY, JSON.stringify(false));
    return fallback;
  }
}

export async function getStoredConsent(): Promise<ConsentState | null> {
  const statusRaw = await AsyncStorage.getItem(CONSENT_STATUS_KEY);
  const personalizedRaw = await AsyncStorage.getItem(PERSONALIZED_KEY);
  if (!statusRaw || personalizedRaw == null) return null;
  return {
    status: Number(statusRaw) as AdsConsentStatus,
    personalized: JSON.parse(personalizedRaw),
  };
}

export async function initializeMobileAds(): Promise<void> {
  const existing = await getStoredConsent();
  const consent = existing ?? (await requestConsentIfNeeded());

  await mobileAds()
    .setRequestConfiguration({
      // Use non-personalized flag if consent not obtained
      tagForChildDirectedTreatment: false,
      tagForUnderAgeOfConsent: false,
      maxAdContentRating: MaxAdContentRating.PG,
      testDeviceIdentifiers: __DEV__ ? ['EMULATOR'] : [],
    })
    .then(() => mobileAds().initialize());

  // Store consent for other modules
  await AsyncStorage.setItem(PERSONALIZED_KEY, JSON.stringify(consent.personalized));
}

export async function buildRequestOptions() {
  const stored = await getStoredConsent();
  const nonPersonalizedAdsOnly = stored ? !stored.personalized : true;
  return { requestNonPersonalizedAdsOnly: nonPersonalizedAdsOnly };
}

// Frequency capping for interstitials: max 2 per 30 minutes
const CAP_LIMIT = 2;
const CAP_WINDOW_MS = 30 * 60 * 1000;

async function canShowInterstitialNow(): Promise<boolean> {
  const raw = await AsyncStorage.getItem(INTERSTITIAL_LOG_KEY);
  const logs: number[] = raw ? JSON.parse(raw) : [];
  const now = Date.now();
  const recent = logs.filter((t) => now - t < CAP_WINDOW_MS);
  return recent.length < CAP_LIMIT;
}

async function logInterstitialShown(): Promise<void> {
  const raw = await AsyncStorage.getItem(INTERSTITIAL_LOG_KEY);
  const logs: number[] = raw ? JSON.parse(raw) : [];
  const now = Date.now();
  const recent = [
    ...logs.filter((t) => now - t < CAP_WINDOW_MS),
    now,
  ];
  await AsyncStorage.setItem(INTERSTITIAL_LOG_KEY, JSON.stringify(recent));
}

export async function showInterstitialIfAllowed(onClosed?: () => void) {
  if (!(await canShowInterstitialNow())) {
    onClosed?.();
    return;
  }
  const options = await buildRequestOptions();
  const interstitial = InterstitialAd.createForAdRequest(INTERSTITIAL_ID, options);

  return new Promise<void>((resolve) => {
    let loaded = false;

    const unsubscribeLoaded = interstitial.addAdEventListener(
      AdEventType.LOADED,
      async () => {
        loaded = true;
        interstitial.show();
      }
    );

    const unsubscribeClosed = interstitial.addAdEventListener(
      AdEventType.CLOSED,
      async () => {
        if (loaded) await logInterstitialShown();
        unsubscribeLoaded();
        unsubscribeClosed();
        onClosed?.();
        resolve();
      }
    );

    const unsubscribeError = interstitial.addAdEventListener(
      AdEventType.ERROR,
      () => {
        unsubscribeLoaded();
        unsubscribeClosed();
        unsubscribeError();
        onClosed?.();
        resolve();
      }
    );

    interstitial.load();
  });
}

export async function showRewarded(onRewardEarned: () => void, onClosed?: () => void) {
  const options = await buildRequestOptions();
  const rewarded = RewardedAd.createForAdRequest(REWARDED_ID, options);

  return new Promise<void>((resolve) => {
    let rewardedEarned = false;

    const onLoaded = rewarded.addAdEventListener(AdEventType.LOADED, () => {
      rewarded.show();
    });
    const onEarned = rewarded.addAdEventListener(
      RewardedAdEventType.EARNED_REWARD,
      () => {
        rewardedEarned = true;
        onRewardEarned();
      }
    );
    const onClosed = rewarded.addAdEventListener(AdEventType.CLOSED, () => {
      onLoaded();
      onEarned();
      onClosed();
      resolve();
    });
    const onError = rewarded.addAdEventListener(AdEventType.ERROR, () => {
      onLoaded();
      onEarned();
      onClosed();
      resolve();
    });

    rewarded.load();
  });
}

export { BannerAd, BannerAdSize };