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
        name: 'sandclock',
        certificateFile: './cert.pfx',
        certificatePassword: 'this-is-a-secret'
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
        host: 'https://nucleus.bananabreaking.com',
        appId: '1',
        channelId: 'f0804f83884b4db37ec26138ed6462be',
        token: 'd94275d21e71809585533538b15b43f2'
      }
    }
  ]
}
