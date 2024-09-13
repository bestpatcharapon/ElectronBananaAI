module.exports = {
  packagerConfig: {
  	icon: 'src/assets/img/Sandclock.icns',
    overwrite: true,
    osxSign: {
      identity: 'Developer ID Application: Jirapong Nanta (J2BHJ449XM)'
    },
    asar:true
  },
  makers: [
    {
      name: '@electron-forge/maker-squirrel',
      config: (arch) => ({
        name: 'sandclock',
        exe: 'sandclock.exe',
        iconUrl: 'src/assets/img/Sandclock.ico',
        setupExe: 'sandclock_Setup.exe',
        setupIcon: 'src/assets/img/Sandclock.ico',
        remoteReleases: `https://pastel-sandclock-s3.s3.ap-southeast-1.amazonaws.com/Sandclock/win32/${arch}`
      })
    },
    {
      name: '@electron-forge/maker-zip',
      platforms: [
        'darwin',
        'win32'
      ],
      config: (arch) => ({
        // Note that we must provide this S3 URL here
        // in order to support smooth version transitions
        // especially when using a CDN to front your updates
        macUpdateManifestBaseUrl: `https://pastel-sandclock-s3.s3.ap-southeast-1.amazonaws.com/Sandclock/darwin/${arch}`
      })
    },
    {
		  name: '@electron-forge/maker-dmg',
		  config: {
		  	background: './src/assets/background.jpg',
		    format: 'ULFO',
		    overwrite: true,
		    debug: true
		  }
		},
    {
		  name: '@electron-forge/maker-deb',
		  config: {
		  	options: {
          maitainer: 'Banana Coding',
          homepage: 'https://bananabreaking.com'
        }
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
    },
    {
      name: '@electron-forge/publisher-s3',
      config: {
        bucket: 'pastel-sandclock-s3',
        public: true
      }
    }
  ]
}
