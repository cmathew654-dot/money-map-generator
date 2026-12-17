import { execFileSync } from 'node:child_process'
import crypto from 'node:crypto'
import { readFileSync } from 'node:fs'
import { describe, expect, it } from 'vitest'

const FORBIDDEN_DIR_HASHES = new Set([
  '2b6873defee36f13',
  'e026f56c08dcdea4',
  'a1d1128ffe5a2849',
  'ab46b6dc9792b7de',
  '887b04759e2583a7',
  'ac7148ee4d01e3ae',
  '29c68ebd2540fafd',
  '3672100d780398d5',
])

const hash16 = (s) => crypto.createHash('sha256').update(s).digest('hex').slice(0, 16)

describe('public repository boundary', () => {
  it('does not track internal artifacts', () => {
    const tracked = execFileSync('git', ['ls-files'], { encoding: 'utf8' })
      .split(/\r?\n/)
      .filter(Boolean)
    const hits = tracked.filter((p) => {
      const parts = p.split('/')
      return (
        FORBIDDEN_DIR_HASHES.has(hash16(parts[0])) ||
        (parts.length > 1 && FORBIDDEN_DIR_HASHES.has(hash16(`${parts[0]}/${parts[1]}`)))
      )
    })

    expect(hits).toEqual([])
  })

  it('keeps the README free of employer, deployment, and time-savings claims', () => {
    const readme = readFileSync('README.md', 'utf8')
    const forbidden = [
      /\b(?:internally deployed|firm-approved|production-ready)\b/i,
      /\b15[–-]30 minutes?\b/i,
      /\b2[–-]3 hours?\b/i,
    ]

    for (const pattern of forbidden) expect(readme).not.toMatch(pattern)
  })
})
