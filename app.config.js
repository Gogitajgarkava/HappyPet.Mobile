// The configuration itself lives in app.json. This only stops a production build
// that has no real server address: the app would otherwise ship calling localhost.
module.exports = ({ config }) => {
  // EAS sets this on its build servers; it is not set on a developer's computer.
  if (process.env.EAS_BUILD_PROFILE === 'production') {
    const url = process.env.EXPO_PUBLIC_API_URL ?? ''
    if (!/^https:\/\//i.test(url)) {
      throw new Error(
        'A production build needs EXPO_PUBLIC_API_URL set to an https:// address in the EAS "production" environment.',
      )
    }
  }
  return config
}
