const path = require('node:path');

async function build() {
  const {packager} = await import('@electron/packager');
  const output = await packager({
    dir: __dirname,
    name: 'NEXUS',
    platform: 'win32',
    arch: 'x64',
    out: process.env.NEXUS_BUILD_OUTPUT || path.join(__dirname, '../release'),
    electronZipDir: process.env.NEXUS_ELECTRON_CACHE || undefined,
    overwrite: true,
    asar: {unpack: '**/*.{ps1,node}'},
    // Development checks and the legacy simulated backend are not runtime files.
    ignore: [/^\/check-[^/]+\.cjs$/, /\.test\.cjs$/, /^\/build\.cjs$/,
      /^\/device-service\.cjs$/, /^\/README\.md$/],
  });
  console.log('Built:', output.join('\n'));
}
build().catch(error => {console.error(error);process.exitCode = 1});
