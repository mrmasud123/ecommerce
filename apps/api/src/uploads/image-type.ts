// Detect an image's type from its first bytes, not from its name or what the browser claims.
// Returns the file extension to save it with, or null for anything else.
// SVG is left out on purpose: it can carry scripts.
export function imageExtension(buf: Buffer): 'jpg' | 'png' | 'webp' | 'gif' | 'avif' | null {
  if (buf.length < 12) return null;
  if (buf[0] === 0xff && buf[1] === 0xd8 && buf[2] === 0xff) return 'jpg';
  if (buf.subarray(0, 8).equals(Buffer.from([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a]))) return 'png';
  if (buf.toString('ascii', 0, 4) === 'RIFF' && buf.toString('ascii', 8, 12) === 'WEBP') return 'webp';
  if (buf.toString('ascii', 0, 4) === 'GIF8') return 'gif';
  if (buf.toString('ascii', 4, 8) === 'ftyp' && buf.toString('ascii', 8, 12).startsWith('avi')) return 'avif';
  return null;
}
