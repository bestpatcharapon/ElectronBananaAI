import { app, BrowserWindow, screen, powerMonitor, autoUpdater, dialog, Tray, nativeImage } from 'electron';
import * as path from 'path';
import * as url from 'url';
import { AppConfig } from './src/environments/environment';
const { ipcMain, Menu, MenuItem } = require('electron')
const moment = require('moment');

let win, serve, tray;
const args = process.argv.slice(1);
serve = args.some(val => val === '--serve');

const icon_name = process.platform === 'darwin' ? 'Sandclock.icns' : 'Sandclock.ico';
const icon = nativeImage.createFromPath('src/assets/img/' + icon_name)
const DOMAIN = AppConfig.environment == 'PROD' ?
  'https://pastel-sandclock-s3.s3.ap-southeast-1.amazonaws.com/sandclock' :
  'https://pastel-sandclock-uat-s3.s3.ap-southeast-1.amazonaws.com/sandclock';
const suffix = process.platform === 'darwin' ? `/release.json?method=JSON&version=${app.getVersion()}` : '';

function createWindow() {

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

  win.on('minimize',function(event){
      event.preventDefault();
      if (win != null) {
        win.hide();
      }
  });

  win.on('close', function (event) {
    if (win != null && tray != null) {
      event.preventDefault();
      win.hide();
      return false;
    }
  });

  tray = new Tray(icon.resize({ width: 32, height: 32 }))
  tray.setIgnoreDoubleClickEvents(true)
  tray.setTitle('Sandclock')

  var trayMenu = Menu.buildFromTemplate([
      {
          label: 'Quit',
          click: _ => {
              const dialogOpts = {
                type: 'info',
                buttons: ['Quit', 'Cancel'],
                title: 'Quit Application',
                message: "Are you sure to quit application?"
              }
        
              dialog.showMessageBox(null, dialogOpts).then((response) => {
                if (response.response === 0) {
                  tray.destroy();
                  win.webContents.send('app-close');
                }
              })
          }
      }
  ]);
  tray.setContextMenu(trayMenu)

  // Prevent menu from being shown on left click
  // Instead make main window visible (if it had been invisible)
  tray.on('click', event => {
      win.show()
  })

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

  // Emitted when the window is closed.
  win.on('close', (e) => {
    // Dereference the window object, usually you would store window
    // in an array if your app supports multi windows, this is the time
    // when you should delete the corresponding element.
    // win = null
    if (win) {
      e.preventDefault();
      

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

  app.on('before-quit', function (evt) {
    console.log('Destroy tray');
    tray.destroy();
  });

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
    if (AppConfig.environment != 'PROD'){
      let dialogOpts = {
        type: 'error',
        buttons: ['Close'],
        title: 'Application Error',
        message: msg.message
      }
      dialog.showMessageBox(null, dialogOpts).then((response) => {})   
    }
  })

} catch (e) {
  // Catch Error
  // throw e;
}
