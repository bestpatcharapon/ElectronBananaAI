import { app, BrowserWindow, screen, powerMonitor } from 'electron';
import * as path from 'path';
import * as url from 'url';
const { ipcMain } = require('electron')

let win, serve;
const args = process.argv.slice(1);
serve = args.some(val => val === '--serve');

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

  getSettingIdleTime();
}

function getSettingIdleTime() {
  let settingStatus: boolean;
  let settingDetectTime: number;
  let idletime = 0;
  let idleLoop: any;
  global['countIdleTime'] = idletime;

  ipcMain.on("setDetectTime", (event, time) => {
    settingDetectTime = time * 60; // convert to second
  });

  ipcMain.on("setStatus", (event, status) => {
    settingStatus = status;
    clearInterval(idleLoop);

    if (status) {
      idleLoop = setInterval(() => {
        powerMonitor.querySystemIdleTime((idleTime) => {
          if (idleTime > settingDetectTime) {
            idletime = idleTime;
            console.log(idletime);
          } else if (idleTime === 0 && idletime != 0) {
            global['countIdleTime'] = idletime; // use global variable in main process
            idletime = idleTime;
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

} catch (e) {
  // Catch Error
  // throw e;
}
