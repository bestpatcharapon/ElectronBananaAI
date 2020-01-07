[![Angular Logo](https://www.vectorlogo.zone/logos/angular/angular-icon.svg)](https://angular.io/) [![Electron Logo](https://www.vectorlogo.zone/logos/electronjs/electronjs-icon.svg)](https://electronjs.org/)

# Sandclock Desktop applications

Sandclock เป็น Time Tracking Software ที่ถูกพัฒนาขึ้นโดยใช้ Angular 8 ร่วมกับ Electron Framework (Typescript + SASS + Hot Reload) ใช้งานได้บน MacOS / Window 10

เวอร์ชันที่ใช้ในปัจจุบัน:

# check package-lock.json then use npm install

- Angular v8.0.0
- Electron v5.0.13
- Electron Forge/Cli v6.0.0-beta.33

/!\ Angular 8.0 CLI ต้องการ Node 10.9 ขึ้นไปในการทำงาน

## Getting Started

Clone this repository locally :

``` bash
git clone https://bananacoding@dev.azure.com/bananacoding/Pastel/_git/sandclock
```

Install dependencies with npm :

``` bash
npm install
```

/!\ There is an issue with `yarn` and `node_modules` that are only used in electron on the backend when the application is built by the packager. Please use `npm` as dependencies manager.

## Configuration Webpack-plugin 

ปิดการเก็บ cache ของ terser-webpack-plugin ที่ถูกใช้ใน angular เนื่องจาก cache นี้จะทำให้การใช้งานฟังก์ชัน AutoUpdate ของ Squirrel.Mac มีปัญหาได้

``` bash
sed -i.bu 's/cache: true/cache: false/' node_modules/@angular-devkit/build-angular/src/angular-cli-files/models/webpack-configs/common.js
```

## To build for development

เมื่อติดตั้งแพคเกจต่าง ๆ เสร็จแล้ว สามารถใช้คำสั่งใน Terminal Window เพื่อ Start Application ได้

``` bash
npm start
```

ขณะที่ Start Application ด้วย Development
สามารถเรียกใช้ Developer Tools ได้โดยการแก้ไข `win.webContents.openDevTools();` ในไฟล์ `main.ts`

## Package Application

การ Build Application ให้เป็นไฟล์ .app / .exe เพื่อนำไปใช้งานจริง สามารถทำได้โดย

``` bash
npm run package
```

เป็นการเรียกใช้ฟังก์ชัน Package ของ Electron-forge ซึ่งสามารถตั้งค่า Option ต่าง ๆ ในการ Package App ได้ที่ไฟล์ forge.config.js

## Publish Application and AutoUpdate

การ Publish Application ขึ้นไปยัง Nucleus server ที่ใช้สำหรับเป็น Server ของการ AutoUpdate นั้น สามารถทำได้โดย

``` bash
npm run build:prod
npm run publish
```

โดยในการ Publish นั้นจะเป็นการ Package File ขึ้นมาใหม่ จากนั้นจะนำไฟล์ที่ได้ไปสร้างเป็นไฟล์ .zip/.dmg สำหรับใช้ติดตั้งในเครื่องต่าง ๆ แล้วทำการ Upload File เหล่านี้ขึ้นไปยัง [Nucleus Server](https://github.com/atlassian/nucleus)

## Documentation

Electron Forge : https://github.com/electron-userland/electron-forge

Electron Auto Update : https://electronjs.org/docs/tutorial/updates#implementing-updates-in-your-app

Nucleus Server : https://github.com/atlassian/nucleus

Electron Idle Time : https://electronjs.org/docs/api/power-monitor
