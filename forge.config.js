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
        appId: '2',
        channelId: '811e214c8ad9ad7c67346a0d742d2d86',
        token: 'a437e6ce92dd20db92134acfe15f0346'
      }
    }
  ]
}
