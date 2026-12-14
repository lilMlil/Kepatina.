import type { CapacitorConfig } from "@capacitor/cli";

const config: CapacitorConfig = {
  appId: "lv.kepatina.app",
  appName: "Animora",
  webDir: "dist",
  android: { allowMixedContent: false },
  plugins: {
    SplashScreen: {
      launchShowDuration: 0,
      launchAutoHide: true,
      backgroundColor: "#fcfaf0",
      androidScaleType: "CENTER_INSIDE",
      showSpinner: false,
    },
    LocalNotifications: {
      smallIcon: "ic_stat_animora",
      iconColor: "#2f6b4f",
    },
  },
};

export default config;
