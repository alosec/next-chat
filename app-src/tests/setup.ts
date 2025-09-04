import { beforeAll, vi, expect } from 'vitest'
import * as matchers from '@testing-library/jest-dom/matchers'

// Extend vitest expect with jest-dom matchers
expect.extend(matchers)

// Mock environment variables
beforeAll(() => {
  vi.stubEnv('OPENAI_API_KEY', 'test-key')
  vi.stubEnv('DATABASE_URL', ':memory:')
})

// Mock fetch globally
global.fetch = vi.fn()

// Mock next/navigation
vi.mock('next/navigation', () => ({
  useRouter: vi.fn(() => ({
    push: vi.fn(),
    replace: vi.fn(),
    prefetch: vi.fn(),
  })),
  usePathname: vi.fn(() => '/'),
  useSearchParams: vi.fn(() => new URLSearchParams()),
}))