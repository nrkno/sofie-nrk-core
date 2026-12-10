import { interceptLogging, LogEntry } from '../logging.js'

describe('interceptLogging', () => {
	test('routes Node process warnings to structured warn log entries', () => {
		const originalListeners = process.listeners('warning')
		const entries: LogEntry[] = []

		try {
			interceptLogging('test-worker', async (entry) => {
				entries.push(entry)
			})

			const warning = new Error('Test deprecation')
			warning.name = 'DeprecationWarning'
			process.emit('warning', warning)

			expect(entries).toHaveLength(1)
			expect(entries[0]).toEqual({
				level: 'warn',
				source: 'test-worker',
				message: expect.stringContaining('Node process warning:'),
			})
		} finally {
			process.removeAllListeners('warning')
			for (const listener of originalListeners) {
				process.on('warning', listener)
			}
		}
	})
})
