const { existsSync } = require('node:fs');
const { resolve } = require('node:path');

function configuration(variable, fallback) {
  const specified = process.env[variable];
  const path = resolve(__dirname, '..', specified || fallback);
  if (existsSync(path)) return path;
  if (specified) throw new Error(`Couldn't find the Firebase configuration specified by ${variable}.`);
  return undefined;
}

module.exports = {
  adMobTest: process.env.GONGGUMOAH_ADMOB_TEST === '1',
  firebaseIos: configuration('GONGGUMOAH_FIREBASE_IOS_FILE', 'env/GoogleService-Info.plist'),
  firebaseAndroid: configuration('GONGGUMOAH_FIREBASE_ANDROID_FILE', 'env/google-services.json'),
};
