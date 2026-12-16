const { adMobTest, firebaseIos, firebaseAndroid } = require('./scripts/native-options.cjs');

const appId = 'com.igjg.gonggumoah';
const icon = './docs/design/app-icon/icon-1024.png';
const plugins = [
  './scripts/with-unsigned-android.cjs',
  ['expo-build-properties', {
    android: { minSdkVersion: 26, targetSdkVersion: 37 },
    ios: firebaseIos ? { useFrameworks: 'static' } : {},
  }],
];

if (adMobTest) {
  plugins.push(['react-native-google-mobile-ads', {
    androidAppId: 'ca-app-pub-3940256099942544~3347511713',
    iosAppId: 'ca-app-pub-3940256099942544~1458002511',
    delayAppMeasurementInit: true,
  }]);
}
if (firebaseIos || firebaseAndroid) {
  plugins.push('@react-native-firebase/app', '@react-native-firebase/crashlytics');
}

module.exports = {
  name: '공구모아',
  slug: 'gonggumoah',
  version: '1.0.0',
  icon,
  platforms: ['ios', 'android', 'web'],
  ios: { bundleIdentifier: appId, buildNumber: '2', supportsTablet: false, googleServicesFile: firebaseIos },
  android: { package: appId, versionCode: 2, googleServicesFile: firebaseAndroid },
  web: { bundler: 'metro', output: 'single', favicon: './docs/design/app-icon/icon-192.png' },
  plugins,
  extra: { adMobTest },
};
