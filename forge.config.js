const path = require('path');

const isWindows = process.platform === 'win32';
const isMac = process.platform === 'darwin';
const isLinux = process.platform === 'linux';

module.exports = {
  packagerConfig: {
    icon: isWindows ? 'src/assets/img/Sandclock.ico' : 'src/assets/img/Sandclock.icns',
    overwrite: true,
    asar: true,
    ...(isMac && {
      osxSign: {
        identity: 'Developer ID Application: Jirapong Nanta (J2BHJ449XM)',
      },
    }),
  },
  makers: [
    {
      name: '@electron-forge/maker-squirrel',
      platforms: ['win32'],
      config: {
        name: 'sandclock',
        exe: 'sandclock.exe',
        setupExe: 'sandclock_Setup.exe',
        outputDirectory: path.resolve(__dirname, 'out/make'), // ✅ กำหนด output
        setupIcon: path.resolve(__dirname, 'src/assets/img/Sandclock.ico'), // ✅ ใช้ absolute path
      }
    },
    {
      name: '@electron-forge/maker-zip',
      platforms: ['darwin', 'win32'],
    },
    ...(isMac
      ? [
          {
            name: '@electron-forge/maker-dmg',
            config: {
              background: path.resolve(__dirname, 'src/assets/background.jpg'),
              format: 'ULFO',
              overwrite: true,
              debug: true,
            },
          },
        ]
      : []),
    ...(isLinux
      ? [
          {
            name: '@electron-forge/maker-deb',
            config: {
              overwrite: true,
              debug: true,
            },
          },
        ]
      : []),
  ],
  publishers: [
    {
      name: '@electron-forge/publisher-s3',
      config: {
        bucket: 'pastel-sandclock-s3',
        public: true,
        region: 'ap-southeast-1',
      },
    },
  ],
};
