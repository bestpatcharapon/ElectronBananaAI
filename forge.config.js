module.exports = {
  packagerConfig: {
  	icon: 'src/assets/img/Sandclock.icns',
    overwrite: true,
    osxSign: {
      identity: 'Developer ID Application: Jirapong Nanta (J2BHJ449XM)'
    }
  },
  makers: [
    {
      name: '@electron-forge/maker-squirrel',
      config: {
        name: 'sandclock'
      }
    },
    {
      name: '@electron-forge/maker-zip',
      platforms: [
        'darwin'
      ]
    },
    {
      name: '@electron-forge/maker-deb',
      config: {}
    },
    {
      name: '@electron-forge/maker-rpm',
      config: {}
    },
    {
		  name: '@electron-forge/maker-dmg',
		  config: {
		  	background: './src/assets/background.jpg',
		    format: 'ULFO',
		    overwrite: true,
		    debug: true
		  }
		}
  ],
  publishers: [
    {
      name: '@electron-forge/publisher-nucleus',
      config: {
        host: 'http://127.0.0.1:8888',
        appId: '1',
        channelId: 'e88c74f24c9f6938b6f71d5211f7894f',
        token: '78b70f1d8e944c414989f1b72b4ea78d'
      }
    }
  ]
}
