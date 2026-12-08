import type { ProductInput } from '@ecommerce/types';
import { normalizeProductInput } from './product-input.js';

const base: ProductInput = {
  vendorId: 'v1',
  categoryId: 'c1',
  name: 'T-shirt',
  status: 'ACTIVE',
  variants: [{ optionValues: [], price: 500, stock: 3 }],
};

const withOptions = (variants: ProductInput['variants']): ProductInput => ({
  ...base,
  options: [
    { name: 'Color', values: [{ value: 'Red', swatch: '#E53935' }, { value: 'Blue' }] },
    { name: 'Size', values: [{ value: 'M' }, { value: 'L' }] },
  ],
  variants,
});

describe('normalizeProductInput', () => {
  it('accepts a simple product with one variant', () => {
    const result = normalizeProductInput(base);
    expect(result).toMatchObject({ price: 500, variants: [{ title: '', isActive: true }] });
  });

  it('rejects several variants when there are no options', () => {
    const result = normalizeProductInput({ ...base, variants: [base.variants[0], base.variants[0]] });
    expect(result).toEqual({ error: 'A product without options has exactly one variant' });
  });

  it('titles variants from their option values and lists the cheapest active price', () => {
    const result = normalizeProductInput(
      withOptions([
        { optionValues: ['Red', 'M'], price: 450, stock: 1, isActive: false },
        { optionValues: ['Blue', 'L'], price: 520, oldPrice: 600, stock: 2 },
        { optionValues: ['Red', 'L'], price: 500, stock: 0 },
      ]),
    );
    if ('error' in result) throw new Error(result.error);
    expect(result.variants.map((v) => v.title)).toEqual(['Red / M', 'Blue / L', 'Red / L']);
    // 450 is inactive, so the listing price is 500
    expect(result.price).toBe(500);
  });

  it('needs one value per option, from that option', () => {
    expect(normalizeProductInput(withOptions([{ optionValues: ['Red'], price: 1, stock: 1 }]))).toEqual({
      error: 'Each variant needs one value for every option',
    });
    expect(normalizeProductInput(withOptions([{ optionValues: ['Green', 'M'], price: 1, stock: 1 }]))).toEqual({
      error: '"Green" is not a value of "Color"',
    });
  });

  it('rejects the same combination twice and duplicate option values', () => {
    const twice = withOptions([
      { optionValues: ['Red', 'M'], price: 1, stock: 1 },
      { optionValues: ['Red', 'M'], price: 2, stock: 1 },
    ]);
    expect(normalizeProductInput(twice)).toEqual({ error: 'The variant "Red / M" is listed twice' });

    const dupValue = { ...base, options: [{ name: 'Size', values: [{ value: 'M' }, { value: 'm' }] }] };
    expect(normalizeProductInput(dupValue)).toEqual({ error: '"Size" lists "m" twice' });
  });

  it('requires the old price to be higher than the price', () => {
    const result = normalizeProductInput({ ...base, variants: [{ optionValues: [], price: 500, oldPrice: 500, stock: 1 }] });
    expect(result).toEqual({ error: 'Old price must be higher than the price, or left empty' });
  });

  it('cleans lists: trims, drops empty rows, lowercases and de-duplicates tags', () => {
    const result = normalizeProductInput({
      ...base,
      highlights: [' Fast ', ''],
      tags: ['Kitchen', 'kitchen ', ' '],
      images: [{ url: ' https://x.test/a.jpg ' }, { url: '' }],
      specifications: [{ label: 'Material', value: 'Steel' }, { label: '', value: 'x' }],
    });
    expect(result).toMatchObject({
      highlights: ['Fast'],
      tags: ['kitchen'],
      images: [{ url: 'https://x.test/a.jpg' }],
      specifications: [{ label: 'Material', value: 'Steel' }],
    });
  });
});
