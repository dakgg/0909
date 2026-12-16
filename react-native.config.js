const { adMobTest, firebaseIos, firebaseAndroid } = require('./scripts/native-options.cjs');

const dependencies = {};
if (!adMobTest) {
  dependencies['react-native-google-mobile-ads'] = { platforms: { android: null, ios: null } };
}

const firebasePlatforms = {};
if (!firebaseIos) firebasePlatforms.ios = null;
if (!firebaseAndroid) firebasePlatforms.android = null;
for (const name of ['@react-native-firebase/app', '@react-native-firebase/crashlytics']) {
  dependencies[name] = { platforms: firebasePlatforms };
}

module.exports = { dependencies };
