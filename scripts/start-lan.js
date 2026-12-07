// Starts Expo advertising the Wi-Fi address. PCs with VirtualBox or Hyper-V have
// extra adapters, and Expo may otherwise put one the phone cannot reach in the QR code.
const os = require('os')
const { spawn } = require('child_process')

const wifi = Object.entries(os.networkInterfaces()).find(([name]) => /wi-?fi|wlan/i.test(name))
const address = process.env.REACT_NATIVE_PACKAGER_HOSTNAME
  || wifi?.[1].find((item) => item.family === 'IPv4' && !item.internal)?.address

if (address) console.log(`Using ${address} (API expected at http://${address}:5246)`)
else console.log('No Wi-Fi address found; letting Expo choose.')

// Expo Go unless a development build is asked for.
const args = process.argv.slice(2)
if (!args.includes('--dev-client')) args.unshift('--go')

spawn('npx', ['expo', 'start', ...args], {
  stdio: 'inherit',
  shell: true,
  env: { ...process.env, ...(address ? { REACT_NATIVE_PACKAGER_HOSTNAME: address } : {}) },
})
