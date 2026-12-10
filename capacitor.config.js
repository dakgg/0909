const { dependencies, devDependencies } = require('./package.json');

const testAdsEnabled = process.env.GONGGUMOAH_ADMOB_TEST === '1';

module.exports = {
  appId: 'com.dakgg.gonggumoah',
  appName: '공구모아',
  webDir: 'out',
  includePlugins: Object.keys({ ...dependencies, ...devDependencies }).filter(
    (name) => testAdsEnabled || name !== '@capacitor-community/admob',
  ),
};
