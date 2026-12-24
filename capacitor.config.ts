import type { CapacitorConfig } from '@capacitor/cli';

const config: CapacitorConfig = {
  appId: 'com.emutamir.app',
  appName: 'Emu Tamir',
  webDir: 'dist',
  backgroundColor: '#86261A',
  ios: { contentInset: 'never', scrollEnabled: false, allowsLinkPreview: false },
  // Oyun açıkken haber gösterilmez.
  plugins: { LocalNotifications: { presentationOptions: [] } },
};

export default config;
