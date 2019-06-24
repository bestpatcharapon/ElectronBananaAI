import { app, BrowserWindow, screen, powerMonitor, autoUpdater, dialog } from 'electron';
import * as path from 'path';
import * as url from 'url';
const { ipcMain } = require('electron')
const moment = require('moment');

let win, serve;
const args = process.argv.slice(1);
serve = args.some(val => val === '--serve');

const DOMAIN = 'http://0.0.0.0:9999';
const suffix = process.platform === 'darwin' ? `/RELEASES.json?method=JSON&version=${app.getVersion()}` : '';

function createWindow() {

  const electronScreen = screen;
  const size = electronScreen.getPrimaryDisplay().workAreaSize;

  // Create the browser window.
  win = new BrowserWindow({
    title: '',
    resizable: false,
    width: 450,
    height: 650,
    center: true,
    maximizable: false,
    fullscreen: false,
    webPreferences: {
      nodeIntegration: true,
    },
  });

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
  win.on('closed', () => {
    // Dereference the window object, usually you would store window
    // in an array if your app supports multi windows, this is the time
    // when you should delete the corresponding element.
    win = null;
  });

  require('./menu/mainmenu');

  autoUpdater.setFeedURL({
    url: `${DOMAIN}/Sandclock/576d93de791f13126b2898aea0a8ee93/${process.platform}/${process.arch}${suffix}`,
    serverType: 'json',
  });

  // Check AutoUpdate When Open Application
  autoUpdater.checkForUpdates();

  // Check AutoUpdate each 1 Minute
  setInterval(() => {
    autoUpdater.checkForUpdates()
  }, 60000)

  getSettingIdleTime();
}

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
        powerMonitor.querySystemIdleTime((idleTime) => {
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
        });
      }, 1000);
    }
  });
}

try {

  // This method will be called when Electron has finished
  // initialization and is ready to create browser windows.
  // Some APIs can only be used after this event occurs.
  app.on('ready', createWindow);

  // Quit when all windows are closed.
  app.on('window-all-closed', () => {
    // On OS X it is common for applications and their menu bar
    // to stay active until the user quits explicitly with Cmd + Q
    if (process.platform !== 'darwin') {
      app.quit();
    }
  });

  app.on('activate', () => {
    // On OS X it's common to re-create a window in the app when the
    // dock icon is clicked and there are no other windows open.
    if (win === null) {
      createWindow();
    }
  });

  autoUpdater.on('update-downloaded', (event, releaseNotes, releaseName) => {
    const dialogOpts = {
      type: 'info',
      buttons: ['Restart', 'Later'],
      title: 'Application Update',
      message: process.platform === 'win32' ? releaseNotes : releaseName,
      detail: 'A new version has been downloaded. Restart the application to apply the updates.'
    }

    dialog.showMessageBox(dialogOpts, (response) => {
      if (response === 0) autoUpdater.quitAndInstall()
    })
  })

  autoUpdater.on('error', message => {
    console.error('There was a problem updating the application')
    console.error(message)
  })

} catch (e) {
  // Catch Error
  // throw e;
}
