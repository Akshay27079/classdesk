import { describe, it, expect, beforeAll } from 'vitest';
import { JSDOM } from 'jsdom';
import fs from 'fs';
import path from 'path';

let document;

beforeAll(() => {
  const html = fs.readFileSync(path.resolve(__dirname, '../index.html'), 'utf-8');
  document = new JSDOM(html).window.document;
});

describe('ClassDesk marketing site', () => {
  it('index.html exists', () => {
    expect(fs.existsSync(path.resolve(__dirname, '../index.html'))).toBe(true);
  });

  it('brands the product as ClassDesk', () => {
    expect(document.title).toContain('ClassDesk');
    expect(document.querySelector('nav').textContent).toContain('ClassDesk');
    expect(document.querySelector('#hero h1').textContent).toContain('ClassDesk');
  });

  it('links plans, features, contact, and the app', () => {
    const hrefs = Array.from(document.querySelectorAll('a[href]')).map(a => a.getAttribute('href'));
    expect(hrefs).toEqual(expect.arrayContaining(['#courses', '#features', '#contact', 'app.html']));
  });

  it('has a Font Awesome stylesheet', () => {
    const links = Array.from(document.querySelectorAll('link[rel="stylesheet"]'));
    expect(links.some(l => l.href.includes('font-awesome'))).toBe(true);
  });
});
