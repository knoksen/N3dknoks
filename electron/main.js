const fs = require('node:fs');
const http = require('node:http');
const path = require('node:path');
const { app, BrowserWindow, dialog } = require('electron');
const { autoUpdater } = require('electron-updater');

const HOST = '127.0.0.1';
const MIME_TYPES = {
  '.css': 'text/css; charset=utf-8',
  '.gltf': 'model/gltf+json',
  '.glb': 'model/gltf-binary',
  '.html': 'text/html; charset=utf-8',
  '.jpeg': 'image/jpeg',
  '.jpg': 'image/jpeg',
  '.js': 'text/javascript; charset=utf-8',
  '.json': 'application/json; charset=utf-8',
  '.png': 'image/png',
  '.svg': 'image/svg+xml',
  '.webp': 'image/webp'
};

let httpServer;
let appUrl;
let mainWindow;
let isClosingServer = false;

function createStaticServer(rootDirectory) {
  const root = path.resolve(rootDirectory);
  const rootPrefix = root.endsWith(path.sep) ? root : `${root}${path.sep}`;

  return http.createServer(async (request, response) => {
    if (request.method !== 'GET' && request.method !== 'HEAD') {
      response.writeHead(405, { Allow: 'GET, HEAD' });
      response.end('Method not allowed');
      return;
    }

    let filePath;
    try {
      const requestUrl = new URL(request.url, `http://${HOST}`);
      const pathname = decodeURIComponent(requestUrl.pathname);
      filePath = path.resolve(root, `.${pathname === '/' ? '/index.html' : pathname}`);
    } catch {
      response.writeHead(400);
      response.end('Bad request');
      return;
    }

    if (filePath !== root && !filePath.startsWith(rootPrefix)) {
      response.writeHead(403);
      response.end('Forbidden');
      return;
    }

    try {
      const file = await fs.promises.stat(filePath);
      if (!file.isFile()) {
        response.writeHead(404);
        response.end('Not found');
        return;
      }

      response.writeHead(200, {
        'Content-Length': file.size,
        'Content-Type': MIME_TYPES[path.extname(filePath).toLowerCase()] ?? 'application/octet-stream',
        'X-Content-Type-Options': 'nosniff'
      });

      if (request.method === 'HEAD') {
        response.end();
        return;
      }

      const stream = fs.createReadStream(filePath);
      stream.on('error', error => {
        console.error('Could not stream app file:', error);
        if (!response.headersSent) response.writeHead(500);
        response.destroy();
      });
      stream.pipe(response);
    } catch (error) {
      if (error.code === 'ENOENT' || error.code === 'ENOTDIR') {
        response.writeHead(404);
        response.end('Not found');
        return;
      }
      console.error('Could not serve app file:', error);
      response.writeHead(500);
      response.end('Internal server error');
    }
  });
}

// Fast port gir samme origin hver gang, slik at localStorage (notater og
// innstillinger) blir med mellom økter. Er porten opptatt, brukes en ledig port.
const PREFERRED_PORT = 47831;

function listenOn(server, port) {
  return new Promise((resolve, reject) => {
    const handleError = error => reject(error);
    server.once('error', handleError);
    server.listen(port, HOST, () => {
      server.removeListener('error', handleError);
      const { port: actualPort } = server.address();
      resolve(`http://${HOST}:${actualPort}`);
    });
  });
}

async function listenOnAvailablePort(server) {
  try {
    return await listenOn(server, PREFERRED_PORT);
  } catch (error) {
    if (error.code !== 'EADDRINUSE') throw error;
    console.warn(`Port ${PREFERRED_PORT} er opptatt; bruker en ledig port (lokale data fra forrige økt er ikke tilgjengelige nå).`);
    return listenOn(server, 0);
  }
}

async function createWindow() {
  if (!appUrl) return;

  mainWindow = new BrowserWindow({
    width: 1400,
    height: 900,
    webPreferences: {
      contextIsolation: true,
      nodeIntegration: false,
      sandbox: true
    }
  });

  mainWindow.on('closed', () => {
    mainWindow = null;
  });

  await mainWindow.loadURL(`${appUrl}/index.html`);
}

function configureAutoUpdater() {
  if (!app.isPackaged) return;

  autoUpdater.autoDownload = true;
  autoUpdater.autoInstallOnAppQuit = true;
  autoUpdater.on('error', error => {
    console.error('Auto-update failed:', error);
  });
  autoUpdater.on('update-downloaded', async update => {
    const options = {
      type: 'info',
      title: 'Oppdatering klar',
      message: `Norge i 3D ${update.version} er lastet ned.`,
      detail: 'Vil du installere oppdateringen og starte appen på nytt nå?',
      buttons: ['Start på nytt', 'Senere'],
      defaultId: 0,
      cancelId: 1
    };
    const result = mainWindow
      ? await dialog.showMessageBox(mainWindow, options)
      : await dialog.showMessageBox(options);

    if (result.response === 0) autoUpdater.quitAndInstall();
  });

  setTimeout(() => {
    autoUpdater.checkForUpdates().catch(error => {
      console.error('Could not check for updates:', error);
    });
  }, 1000);
}

app.whenReady().then(async () => {
  try {
    const appRoot = app.isPackaged ? app.getAppPath() : path.resolve(__dirname, '..');
    httpServer = createStaticServer(appRoot);
    appUrl = await listenOnAvailablePort(httpServer);
    await createWindow();
    configureAutoUpdater();
  } catch (error) {
    console.error('Could not start Norge i 3D:', error);
    dialog.showErrorBox('Oppstartsfeil', 'Norge i 3D kunne ikke starte. Se appens logg for detaljer.');
    app.quit();
  }
});

app.on('activate', () => {
  if (BrowserWindow.getAllWindows().length === 0) createWindow().catch(console.error);
});

app.on('window-all-closed', () => {
  if (process.platform !== 'darwin') app.quit();
});

app.on('before-quit', event => {
  if (!httpServer?.listening || isClosingServer) return;

  event.preventDefault();
  isClosingServer = true;
  httpServer.close(() => {
    httpServer = null;
    app.quit();
  });
  httpServer.closeAllConnections?.();
});
