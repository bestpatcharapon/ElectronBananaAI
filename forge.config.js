const path = require('path');

const isWindows = process.platform === 'win32';
const isMac = process.platform === 'darwin';
const isLinux = process.platform === 'linux';
const s3Bucket = process.env.S3BUCKET ? process.env.S3BUCKET : 'pastel-sandclock-s3';
const macCertName = process.env.macCertName ? process.env.macCertName : 'sandclock-selfsigned';
// const macCertPass = process.env.macCertPass ? process.env.macCertPass : 'sandclock3412!';
// const macCertName = './sandclock-selfsigned.p12';

module.exports = {
  packagerConfig: {
    icon: isWindows ? 'src/assets/img/Sandclock.ico' : 'src/assets/img/Sandclock.icns',
    overwrite: true,
    asar: true,
    ...(isMac && {
      osxSign: {},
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
        outputDirectory: path.resolve(__dirname, 'out/make'), 
        setupIcon: path.resolve(__dirname, 'src/assets/img/Sandclock.ico'),
      }
    },
    {
      name: '@electron-forge/maker-zip',
      platforms: ['darwin', 'win32']
    },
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
        bucket: s3Bucket,
        region: 'ap-southeast-1',
      },
    },
  ],
  hooks: {
    postMake: (forgeConfig, options) => {
      console.log('running postMake hook...')
      console.log('posting to bucket ' + s3Bucket)

      if (!isMac){ return; }
      
      console.log('Signing mac packages...')
      var fs = require("node:fs")
      var exec = require('child_process').exec;
      var aws = require('aws-sdk');

      let zip_out_dir = 'out/make/zip/darwin/' + process.arch + '/';

      fs.readFile('VERSION', 'utf8', (err, data) => {
        let currentversion = data.trim()
        console.log('currentversion: ' + currentversion)
        fs.readdir(zip_out_dir, (err, files) => {
            if (err){ console.log(err); }
            zip_target = ''
            files.forEach(file => {
                if(file.endsWith('.zip')){
                    zip_target = file;
                }
            });
            const now_date = new Date();
            let release_obj = {
              "currentRelease": currentversion,
              "releases": [
                {
                  "version": currentversion,
                  "updateTo": {
                    "version": currentversion,
                    "pub_date": now_date.toISOString(),
                    "notes": "Theses are some release notes innit",
                    "name": currentversion,
                    "url": 'https://' + s3Bucket + '.s3.ap-southeast-1.amazonaws.com/sandclock/darwin/' + process.arch + '/' + zip_target
                  }
                }
              ]
            };
            var release_json = JSON.stringify(release_obj, null, 2);
            console.log(release_json)
            fs.writeFile('./release.json', release_json, 'utf8', (err) => {});
            var s3 = new aws.S3();
            let s3_release_json_path = 'sandclock/darwin/' + process.arch + '/release.json'
            let params = { Bucket: s3Bucket, Key: s3_release_json_path, Body: release_json };
            s3.putObject(params, function(err, data) {
              console.log(err)
              console.log(data)
              if (err) {
                console.log(err)
              } else {
                console.log("Successfully uploaded release.json");
              }
            });
            exec('cd ' + zip_out_dir + ' && unzip -o ' + zip_target, function (error, stdout, stderr) {
                console.log('stdout: ' + stdout);
                console.log('stderr: ' + stderr);
                if (error !== null) {
                    console.log('exec error: ' + error);
                }
                let signcmd = 'codesign -fs ' + macCertName;
                // if(macCertPass){ signcmd += ' -p ' + macCertPass; }
                signcmd += ' --deep --verbose ' + zip_out_dir + 'sandclock.app';
                console.log(signcmd)
                exec(signcmd, function (error, stdout, stderr) {
                    console.log('stdout: ' + stdout);
                    console.log('stderr: ' + stderr);
                    if (error !== null) {
                        console.log('exec error: ' + error);
                    }
                    exec('cd ' + zip_out_dir + ' && 7z a -r ' + zip_target + ' sandclock.app', function (error, stdout, stderr) {
                        console.log('stdout: ' + stdout);
                        console.log('stderr: ' + stderr);
                        if (error !== null) {
                            console.log('exec error: ' + error);
                        }
                        console.log('Finish signing.')
                    });
                });
            });
        });
      });
    }
  }
};
