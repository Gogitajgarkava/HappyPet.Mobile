// The API issues 43-character base64url tokens and stores at most 64.
const TOKEN = /^[A-Za-z0-9_-]{1,64}$/
const RAW_TOKEN = /^[A-Za-z0-9_-]{20,64}$/

// The app scheme, the web profile page, and the API address the QR code falls
// back to when the server has no web address configured.
const LINK = /^(?:happypet:\/\/p\/|https?:\/\/[^/?#]+\/(?:p|api\/v1\/public\/pets)\/)([^/?#]+)\/?(?:[?#].*)?$/i

/** The public profile token in a scanned QR code, or null if it is not a HappyPet one. */
export function parsePetToken(data: string) {
  const text = data.trim()
  const linked = text.match(LINK)?.[1]
  if (linked) return TOKEN.test(linked) ? linked : null
  return RAW_TOKEN.test(text) ? text : null
}
