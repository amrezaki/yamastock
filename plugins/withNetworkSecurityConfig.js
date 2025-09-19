const { withAndroidManifest } = require('@expo/config-plugins');

const withNetworkSecurityConfig = (config) => {
  return withAndroidManifest(config, (config) => {
    const androidManifest = config.modResults;
    
    // Add network security config
    if (androidManifest.application && androidManifest.application[0]) {
      androidManifest.application[0].$['android:networkSecurityConfig'] = '@xml/network_security_config';
      androidManifest.application[0].$['android:usesCleartextTraffic'] = 'true';
    }
    
    return config;
  });
};

module.exports = withNetworkSecurityConfig;








