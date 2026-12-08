import { describe, expect, it } from 'vitest';
import { imageExtension } from './image-type.js';

const pad = (head: number[] | string) =>
  Buffer.concat([typeof head === 'string' ? Buffer.from(head, 'ascii') : Buffer.from(head), Buffer.alloc(16)]);

describe('imageExtension', () => {
  it('recognises the supported image types', () => {
    expect(imageExtension(pad([0xff, 0xd8, 0xff, 0xe0]))).toBe('jpg');
    expect(imageExtension(pad([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a]))).toBe('png');
    expect(imageExtension(pad('RIFF\0\0\0\0WEBP'))).toBe('webp');
    expect(imageExtension(pad('GIF89a'))).toBe('gif');
    expect(imageExtension(pad('\0\0\0\x1cftypavif'))).toBe('avif');
  });

  it('rejects anything else, SVG and short files included', () => {
    expect(imageExtension(pad('<svg xmlns="http://www.w3.org/2000/svg">'))).toBeNull();
    expect(imageExtension(pad('%PDF-1.7'))).toBeNull();
    expect(imageExtension(Buffer.from([0xff, 0xd8, 0xff]))).toBeNull();
  });
});
