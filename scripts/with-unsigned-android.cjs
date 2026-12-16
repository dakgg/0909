const { withAppBuildGradle } = require('expo/config-plugins');

module.exports = (config) => withAppBuildGradle(config, (mod) => {
  const releaseSigning = /(\brelease\s*\{[\s\S]*?\bsigningConfig) signingConfigs\.debug\b/;
  const contents = mod.modResults.contents;
  if (contents.includes("project.hasProperty('gonggumoahTestSigning')")) return mod;
  if (!releaseSigning.test(contents)) {
    throw new Error('Expo Android template changed. Check the release signing configuration.');
  }
  mod.modResults.contents = contents.replace(releaseSigning,
    "$1 (project.hasProperty('gonggumoahTestSigning') ? signingConfigs.debug : null)");
  return mod;
});
