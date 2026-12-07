// Dates are typed and shown in the phone's time zone. Georgia's makes the tests
// give the same result on a developer's computer and on a CI server set to UTC.
module.exports = async () => {
  process.env.TZ = 'Asia/Tbilisi'
}
