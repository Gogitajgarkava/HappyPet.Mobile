const appConfig = require('../app.config')

// Set the variables in place: Expo's Babel preset keeps a reference to process.env.
afterEach(() => {
  delete process.env.EAS_BUILD_PROFILE
  delete process.env.EXPO_PUBLIC_API_URL
})

const build = (profile, url) => {
  process.env.EAS_BUILD_PROFILE = profile
  process.env.EXPO_PUBLIC_API_URL = url
  return () => appConfig({ config: { name: 'HappyPet' } })
}

test('a production build refuses a missing or plain-HTTP server address', () => {
  expect(build('production', '')).toThrow('https://')
  expect(build('production', 'http://192.168.1.10:5246')).toThrow('https://')
})

test('other builds, and a proper production build, keep app.json as it is', () => {
  expect(build('production', 'https://api.example.test')()).toEqual({ name: 'HappyPet' })
  expect(build('preview', '')()).toEqual({ name: 'HappyPet' })
})
