module.exports = {
  packagerConfig: {
  	icon: 'src/assets/img/Sandclock.ico',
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
        iconUrl: '/src/assets/img/Sandclock.ico',
        setupExe: 'sandclock_Setup.exe',
        SetupIcon: '/src/assets/img/Sandclock.ico',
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
		  config: (arch) => ({
		  	background: './src/assets/background.jpg',
		    format: 'ULFO',
		    overwrite: true,
		    debug: true,
        macUpdateManifestBaseUrl: `https://pastel-sandclock-s3.s3.ap-southeast-1.amazonaws.com/Sandclock/darwin/${arch}`
		  })
		},
    {
		  name: '@electron-forge/maker-deb',
		  config:(arch) => ({
		  	background: './src/assets/background.jpg',
		    format: 'ULFO',
		    overwrite: true,
		    debug: true,
        macUpdateManifestBaseUrl: `https://pastel-sandclock-s3.s3.ap-southeast-1.amazonaws.com/Sandclock/darwin/${arch}`
		  })
		}
  ],
  publishers: [
    {
      name: '@electron-forge/publisher-s3',
      config: {
        bucket: 'pastel-sandclock-s3',
        public: true,
        aws_access_key_id: 'AKIAIOSFODNN7EXAMPLE',
        aws_secret_access_key: 'wJalrXUtnFEMI/K7MDENG/bPxRfiCYEXAMPLEKEY'
      }
    }
  ]
}
