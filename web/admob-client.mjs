import { AdMob } from '@capacitor-community/admob';

let initialization;

export function initializeAdMob() {
  initialization ??= AdMob.initialize().catch((error) => {
    initialization = undefined;
    throw error;
  });
  return initialization;
}
