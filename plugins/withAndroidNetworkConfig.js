const { withAndroidManifest, withDangerousMod } = require('@expo/config-plugins');
const fs = require('fs');
const path = require('path');

const withAndroidNetworkConfig = (config) => {
  // Add network security config to AndroidManifest
  config = withAndroidManifest(config, (config) => {
    const androidManifest = config.modResults;
    
    if (androidManifest.application && androidManifest.application[0]) {
      androidManifest.application[0].$['android:networkSecurityConfig'] = '@xml/network_security_config';
      androidManifest.application[0].$['android:usesCleartextTraffic'] = 'true';
    }
    
    return config;
  });

  // Create network security config file
  config = withDangerousMod(config, [
    'android',
    async (config) => {
      const projectRoot = config.modRequest.projectRoot;
      const androidProjectPath = path.join(projectRoot, 'android');
      const resPath = path.join(androidProjectPath, 'app', 'src', 'main', 'res', 'xml');
      
      // Create directories if they don't exist
      await fs.promises.mkdir(resPath, { recursive: true });
      
      // Create network security config file
      const networkConfigContent = `<?xml version="1.0" encoding="utf-8"?>
<network-security-config>
    <domain-config cleartextTrafficPermitted="true">
        <domain includeSubdomains="true">api.yama-sn.com</domain>
        <domain includeSubdomains="true">admin.yama-sn.com</domain>
        <domain includeSubdomains="true">51.91.255.210</domain>
        <domain includeSubdomains="true">localhost</domain>
        <domain includeSubdomains="true">127.0.0.1</domain>
    </domain-config>
</network-security-config>`;
      
      await fs.promises.writeFile(
        path.join(resPath, 'network_security_config.xml'),
        networkConfigContent
      );
      
      return config;
    }
  ]);

  return config;
};

module.exports = withAndroidNetworkConfig;









