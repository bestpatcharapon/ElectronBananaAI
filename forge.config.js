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
        'darwin',
        'win32'
      ]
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
        host: 'https://nucleus.bananabreaking.com',
        appId: '1',
        channelId: '8ee528e997a5f758dfdee8e44a53055d',
        token: 'd94275d21e71809585533538b15b43f2'
      }
    }
  ]
}
