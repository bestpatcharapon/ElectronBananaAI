import { app, BrowserWindow, screen, powerMonitor, autoUpdater, dialog, Tray, nativeImage } from 'electron';
import * as path from 'path';
import * as url from 'url';
import { AppConfig } from './src/environments/environment';
import { init } from '@sentry/electron';
const { ipcMain, Menu, MenuItem } = require('electron')
const moment = require('moment');


init({
  dsn: "https://1eff1162d9d54149a73b607071fe4a73@o206587.ingest.us.sentry.io/1456732",
});

// let win, serve, tray;
let win, serve;
const args = process.argv.slice(1);
serve = args.some(val => val === '--serve');

const icon =  nativeImage.createFromDataURL('data:image/png;base64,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');
const DOMAIN = AppConfig.environment == 'PROD' ?
  'https://pastel-sandclock-s3.s3.ap-southeast-1.amazonaws.com/sandclock' :
  'https://pastel-sandclock-uat-s3.s3.ap-southeast-1.amazonaws.com/sandclock';
const suffix = process.platform === 'darwin' ? `/release.json?method=JSON&version=${app.getVersion()}` : '';

function createWindow() {

  app.commandLine.appendSwitch('ignore-certificate-errors');

  if (require('electron-squirrel-startup')) return;

  // this should be placed at top of main.js to handle setup events quickly
  if (handleSquirrelEvent()) {
    // squirrel event handled and app will exit in 1000ms, so don't do anything else
    return;
  }
  const electronScreen = screen;
  const size = electronScreen.getPrimaryDisplay().workAreaSize;

  // Create the browser window.
  win = new BrowserWindow({
    title: '',
    resizable: false,
    width: 450,
    height: 700,
    center: true,
    maximizable: false,
    fullscreen: false,
    webPreferences: {
      nodeIntegration: true,
      // contextIsolation: true,
      enableRemoteModule: true,
      spellcheck: true
    },
  });

  // win.on('minimize',function(event){
  //     event.preventDefault();
  //     if (win != null) {
  //       win.hide();
  //     }
  // });

  // win.on('close', function (event) {
  //   if (win != null && tray != null) {
  //     event.preventDefault();
  //     win.hide();
  //     return false;
  //   }
  // });

  // tray = new Tray(icon.resize({ width: 32, height: 32 }))
  // tray.setIgnoreDoubleClickEvents(true)
  // tray.setTitle('Sandclock')

  // var trayMenu = Menu.buildFromTemplate([
  //     {
  //         label: 'Quit',
  //         click: _ => {
  //             const dialogOpts = {
  //               type: 'info',
  //               buttons: ['Quit', 'Cancel'],
  //               title: 'Quit Application',
  //               message: "Are you sure to quit application?"
  //             }
        
  //             dialog.showMessageBox(null, dialogOpts).then((response) => {
  //               if (response.response === 0) {
  //                 tray.destroy();
  //                 win.webContents.send('app-close');
  //               }
  //             })
  //         }
  //     }
  // ]);
  // tray.setContextMenu(trayMenu)

  // Prevent menu from being shown on left click
  // Instead make main window visible (if it had been invisible)
  // tray.on('click', event => {
  //     win.show()
  // })

  // Sets the spellchecker to check English US and French
  win.webContents.session.setSpellCheckerLanguages(['en-US', 'fr'])

  if (serve) {
    require('electron-reload')(__dirname, {
      electron: require(`${__dirname}/node_modules/electron`)
    });
    win.loadURL('http://localhost:4200');
  } else {
    win.loadURL(url.format({
      pathname: path.join(__dirname, 'dist/index.html'),
      protocol: 'file:',
      slashes: true
    }));
  }

  if (serve) {
    win.webContents.session.clearCache(() => {
      console.log("Cache cleared!");
    });

    // win.webContents.openDevTools();
  }
  win.webContents.openDevTools();

  // Emitted when the window is closed.
  win.on('close', (e) => {
    // Dereference the window object, usually you would store window
    // in an array if your app supports multi windows, this is the time
    // when you should delete the corresponding element.
    // win = null
    if (win) {
      e.preventDefault();
      const dialogOpts = {
        type: 'info',
        buttons: ['Quit', 'Cancel'],
        title: 'Quit Application',
        message: "Are you sure to quit application?"
      }
      dialog.showMessageBox(null, dialogOpts).then((response) => {
        if (response.response === 0) win.webContents.send('app-close');
      })
    }
  });

  win.webContents.on('context-menu', (event, params) => {
    const menu = new Menu()
  
    // Add each spelling suggestion
    for (const suggestion of params.dictionarySuggestions) {
      menu.append(new MenuItem({
        label: suggestion,
        click: () => win.webContents.replaceMisspelling(suggestion)
      }))
    }
  
    // Allow users to add the misspelled word to the dictionary
    if (params.misspelledWord) {
      menu.append(
        new MenuItem({
          label: 'Add to dictionary',
          click: () => win.webContents.session.addWordToSpellCheckerDictionary(params.misspelledWord)
        })
      )
    }
  
    menu.popup()
  })

  if (process.platform === 'darwin') {
    require('./menu/mainmenu');
  } else {
    win.setMenu(null);
  }

  getSettingIdleTime();
}

function handleSquirrelEvent() {
  if (process.argv.length === 1) {
    return false;
  }

  const ChildProcess = require('child_process');
  const path = require('path');

  const appFolder = path.resolve(process.execPath, '..');
  const rootAtomFolder = path.resolve(appFolder, '..');
  const updateDotExe = path.resolve(path.join(rootAtomFolder, 'Update.exe'));
  const exeName = path.basename(process.execPath);

  const spawn = function(command, args) {
    let spawnedProcess, error;

    try {
      spawnedProcess = ChildProcess.spawn(command, args, {detached: true});
    } catch (error) {}

    return spawnedProcess;
  };

  const spawnUpdate = function(args) {
    return spawn(updateDotExe, args);
  };

  const squirrelEvent = process.argv[1];
  switch (squirrelEvent) {
    case '--squirrel-install':
    case '--squirrel-updated':
      // Optionally do things such as:
      // - Add your .exe to the PATH
      // - Write to the registry for things like file associations and
      //   explorer context menus

      // Install desktop and start menu shortcuts
      spawnUpdate(['--createShortcut', exeName]);

      setTimeout(app.quit, 1000);
      return true;

    case '--squirrel-uninstall':
      // Undo anything you did in the --squirrel-install and
      // --squirrel-updated handlers

      // Remove desktop and start menu shortcuts
      spawnUpdate(['--removeShortcut', exeName]);

      setTimeout(app.quit, 1000);
      return true;

    case '--squirrel-obsolete':
      // This is called on the outgoing version of your app before
      // we update to the new version - it's the opposite of
      // --squirrel-updated

      app.quit();
      return true;
  }
};

function getSettingIdleTime() {
  let idleTimeStatus: boolean;
  let idleTimeLimited: number;
  let idletime = 0;
  let idleLoop: any;
  let startSuspendAt: any;
  let resumeAt: any;
  let keepIdleTime: any;
  let resumeStatus = false;
  let lockScreenIdleTime: any;
  global['countIdleTimeLockScreen'] = idletime;
  global['countIdleTime'] = idletime;
  global['idleStatus'] = false;

  powerMonitor.on('suspend', () => {
    keepIdleTime = idletime > idleTimeLimited ? idletime : 0;
    startSuspendAt = moment.utc();
  });
  
  powerMonitor.on('resume', () => {
    resumeAt = moment.utc();
    let diffTime = resumeAt.diff(startSuspendAt, 'seconds');
    lockScreenIdleTime = diffTime + keepIdleTime;

    if (lockScreenIdleTime > idleTimeLimited) {
      resumeStatus = true;
    }
  })

  ipcMain.on("setDetectTime", (event, time) => {
    idleTimeLimited = time * 60; // convert to second
  });

  ipcMain.on("setStatus", (event, status) => {
    idleTimeStatus = status;
    clearInterval(idleLoop);

    if (status) {
      idleLoop = setInterval(() => {
        let idleTime = powerMonitor.getSystemIdleTime()
        if (resumeStatus) {
          global['countIdleTime'] = lockScreenIdleTime; // use global variable in main process
          global['idleStatus'] = true;
          idletime = 0;
          resumeStatus = false;
        } else {
          if (idleTime > idleTimeLimited) {
            idletime = idleTime;
          } else if (idleTime === 0 && idletime != 0) {
            global['countIdleTime'] = idletime; // use global variable in main process
            global['idleStatus'] = true;
            idletime = idleTime;
          } else {
            global['idleStatus'] = false;
            idletime = 0;
          }
        }
      }, 1000);
    }
  });
}

try {

  // This method will be called when Electron has finished
  // initialization and is ready to create browser windows.
  // Some APIs can only be used after this event occurs.
  app.on('ready', createWindow);

  app.on('activate', () => {
    // On OS X it's common to re-create a window in the app when the
    // dock icon is clicked and there are no other windows open.
    if (win === null) {
      createWindow();
    }
  });

  app.on('certificate-error', (event, webContents, url, error, certificate, callback) => {
    // Prevent the default error behavior
    event.preventDefault();
    // Continue with the connection despite the error
    callback(true);
  });

  // app.on('before-quit', function (evt) {
  //   console.log('Destroy tray');
  //   tray.destroy();
  // });

  ipcMain.on('closed', () => {
    win = null;
    app.quit();
  });

  ipcMain.on('certificate-error', (event, webContents, url, error, certificate, callback) => {
    console.log('Ignore error');
    // Prevent having error
    event.preventDefault()
    // and continue
    callback(true)
  
  })

  let release_url = `${DOMAIN}/${process.platform}/${process.arch}${suffix}`
  autoUpdater.setFeedURL({
    url: release_url,
    serverType: 'json',
  });

  setInterval(() => {
    autoUpdater.checkForUpdates()
  }, 600000)

  // DEBUG on calling event
  // autoUpdater.on('checking-for-update', () => {
  //   let dialogOpts = {
  //     type: 'info',
  //     buttons: ['Close'],
  //     title: 'Application Update',
  //     message: 'Checking for Update on ' + release_url 
  //   }
  //   dialog.showMessageBox(null, dialogOpts).then((response) => {})
  //   console.log('Checking for update ...');
  // });

  // autoUpdater.on('update-available', () => {
  //   let dialogOpts = {
  //     type: 'info',
  //     buttons: ['Close'],
  //     title: 'Application Update',
  //     message: 'Update available ...'
  //   }
  //   dialog.showMessageBox(null, dialogOpts).then((response) => {})
  //   console.log('Update available ...');
  // });

  // autoUpdater.on('update-not-available', () => {
  //   let dialogOpts = {
  //     type: 'info',
  //     buttons: ['Close'],
  //     title: 'Application Update',
  //     message: 'Update not available ...'
  //   }
  //   dialog.showMessageBox(null, dialogOpts).then((response) => {})
  //   console.log('Update not available ...');
  // });

  autoUpdater.on('update-downloaded', (event, releaseNotes, releaseName) => {
    const dialogOpts = {
      type: 'info',
      buttons: ['Restart', 'Later'],
      title: 'Application Update',
      message: process.platform === 'win32' ? releaseNotes : releaseName,
      detail: 'A new version has been downloaded. Restart the application to apply the updates.'
    }

    dialog.showMessageBox(null, dialogOpts).then((response) => {
      if (response.response === 0) autoUpdater.quitAndInstall()
    })
  })

  autoUpdater.on('error', msg => {
    console.error('There was a problem updating the application')
    console.error(msg)
    // if (AppConfig.environment != 'PROD'){
    //   let dialogOpts = {
    //     type: 'error',
    //     buttons: ['Close'],
    //     title: 'Application Error',
    //     message: msg.message
    //   }
    //   dialog.showMessageBox(null, dialogOpts).then((response) => {})   
    // }
  })

} catch (e) {
  // Catch Error
  // throw e;
}
