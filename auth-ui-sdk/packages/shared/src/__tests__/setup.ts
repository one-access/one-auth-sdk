/**
 * Test setup and global mocks
 */

import { vi } from 'vitest';

// Mock Web APIs that aren't available in test environment
Object.defineProperty(global, 'crypto', {
  value: {
    getRandomValues: vi.fn((array: Uint8Array) => {
      for (let i = 0; i < array.length; i++) {
        array[i] = Math.floor(Math.random() * 256);
      }
      return array;
    }),
    subtle: {
      importKey: vi.fn().mockResolvedValue({}),
      deriveKey: vi.fn().mockResolvedValue({}),
      encrypt: vi.fn().mockResolvedValue(new ArrayBuffer(32)),
      decrypt: vi.fn().mockResolvedValue(new TextEncoder().encode('test-token')),
      digest: vi.fn().mockResolvedValue(new ArrayBuffer(32)),
    },
  },
  configurable: true,
});

// Mock localStorage and sessionStorage
const createStorageMock = () => ({
  getItem: vi.fn(),
  setItem: vi.fn(),
  removeItem: vi.fn(),
  clear: vi.fn(),
  length: 0,
  key: vi.fn(),
});

Object.defineProperty(global, 'localStorage', {
  value: createStorageMock(),
  configurable: true,
});

Object.defineProperty(global, 'sessionStorage', {
  value: createStorageMock(),
  configurable: true,
});

// Mock window object
Object.defineProperty(global, 'window', {
  value: {
    location: {
      origin: 'https://test.example.com',
      hostname: 'test.example.com',
      pathname: '/test',
      search: '',
      hash: '',
      href: 'https://test.example.com/test',
    },
    open: vi.fn(),
    close: vi.fn(),
    addEventListener: vi.fn(),
    removeEventListener: vi.fn(),
    setTimeout: vi.fn((fn, delay) => setTimeout(fn, delay)),
    clearTimeout: vi.fn((id) => clearTimeout(id)),
    setInterval: vi.fn((fn, delay) => setInterval(fn, delay)),
    clearInterval: vi.fn((id) => clearInterval(id)),
    navigator: {
      userAgent: 'Mozilla/5.0 (Test) Test/1.0',
    },
  },
  configurable: true,
});

// Mock document object
Object.defineProperty(global, 'document', {
  value: {
    cookie: '',
    createElement: vi.fn(() => ({
      addEventListener: vi.fn(),
      removeEventListener: vi.fn(),
    })),
  },
  configurable: true,
});

// Mock btoa and atob for base64 operations
global.btoa = vi.fn((str: string) => {
  return Buffer.from(str, 'binary').toString('base64');
});

global.atob = vi.fn((str: string) => {
  return Buffer.from(str, 'base64').toString('binary');
});

// Mock fetch
global.fetch = vi.fn().mockResolvedValue({
  ok: true,
  status: 200,
  statusText: 'OK',
  json: vi.fn().mockResolvedValue({}),
  text: vi.fn().mockResolvedValue(''),
  headers: new Map(),
});

// Mock console methods to reduce noise in tests
vi.spyOn(console, 'log').mockImplementation(() => {});
vi.spyOn(console, 'warn').mockImplementation(() => {});
vi.spyOn(console, 'error').mockImplementation(() => {});
vi.spyOn(console, 'info').mockImplementation(() => {});

// Reset all mocks before each test
beforeEach(() => {
  vi.clearAllMocks();
});