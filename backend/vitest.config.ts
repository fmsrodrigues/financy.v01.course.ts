import { defineConfig } from 'vitest/config'

export default defineConfig({
  test: {
    setupFiles: ['./test/setup.ts'],
    pool: 'forks',
    maxWorkers: 1,
    minWorkers: 1,
    sequence: {
      concurrent: false,
    },
  },
})
