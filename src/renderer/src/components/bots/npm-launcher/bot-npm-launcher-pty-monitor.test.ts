import { describe, expect, it } from 'vitest'
import { createLauncherLinkParser } from './bot-npm-launcher-pty-monitor'

describe('createLauncherLinkParser', () => {
  it('strips ANSI, extracts context labels, handles chunk splits, and deduplicates by URL', () => {
    const parser = createLauncherLinkParser()

    parser.feedChunk(
      '\u001b[32m  ➜\u001b[0m  \u001b[1mLocal:\u001b[0m   \u001b[36mhttps://localhost:3000/\u001b[0m\n'
    )
    parser.feedChunk('\u001b[32m  ➜\u001b[0m  Network: https://192.168.1.5:3000/\n')
    parser.feedChunk('\u001b[33m含登录态:\u001b[0m\n')
    parser.feedChunk('  https://page-gateway-local.nioint.com:3000/debug/vmbc/vmbc-fe/data-')
    parser.feedChunk('pipeline\n')
    parser.feedChunk('  https://page-gateway-local.nioint.com:3000/debug/vmbc/vmbc-fe/navbar\n')
    parser.feedChunk(
      '  space-access (含登录态): https://page-gateway-local.nioint.com:3000/debug/vmbc/vmbc-fe/space-access,\n'
    )
    // Duplicate URL should not be added again
    parser.feedChunk('  Local: https://localhost:3000/\n')
    // Trailing line without newline flushed explicitly
    parser.feedChunk(
      '  annotation-tool: https://page-gateway-local.nioint.com:3000/debug/vmbc/vmbc-fe/annotation-tool'
    )
    parser.flushPending()

    expect(parser.getLinks()).toEqual([
      { url: 'https://localhost:3000/', label: 'Local' },
      { url: 'https://192.168.1.5:3000/', label: 'Network' },
      {
        url: 'https://page-gateway-local.nioint.com:3000/debug/vmbc/vmbc-fe/data-pipeline',
        label: 'data-pipeline · 含登录态'
      },
      {
        url: 'https://page-gateway-local.nioint.com:3000/debug/vmbc/vmbc-fe/navbar',
        label: 'navbar · 含登录态'
      },
      {
        url: 'https://page-gateway-local.nioint.com:3000/debug/vmbc/vmbc-fe/space-access',
        label: 'space-access · 含登录态'
      },
      {
        url: 'https://page-gateway-local.nioint.com:3000/debug/vmbc/vmbc-fe/annotation-tool',
        label: 'annotation-tool'
      }
    ])
  })

  it('handles CRLF (\\r\\n) PTY line endings and parenthesized prefix tags like (含登录态)', () => {
    const parser = createLauncherLinkParser()

    parser.feedChunk(
      '  App running at:\r\n' +
        '    - Local:   https://localhost:3002/\r\n' +
        '    - Network: https://10.110.224.154:3002/\r\n' +
        '  微应用页面调试链接列表：\r\n' +
        '  data-pipeline:\r\n' +
        '    (含登录态) https://page-gateway-local.nioint.com:3002/debug/vmbc/vmbc-fe/data-pipeline\r\n' +
        '    (无登录态) https://localhost:3002/debug/vmbc/vmbc-fe/data-pipeline\r\n' +
        '  navbar:\r\n' +
        '    (含登录态) https://page-gateway-local.nioint.com:3002/debug/vmbc/vmbc-fe/navbar\r\n'
    )

    expect(parser.getLinks()).toEqual([
      { url: 'https://localhost:3002/', label: 'Local' },
      { url: 'https://10.110.224.154:3002/', label: 'Network' },
      {
        url: 'https://page-gateway-local.nioint.com:3002/debug/vmbc/vmbc-fe/data-pipeline',
        label: 'data-pipeline · 含登录态'
      },
      {
        url: 'https://localhost:3002/debug/vmbc/vmbc-fe/data-pipeline',
        label: 'data-pipeline · 无登录态'
      },
      {
        url: 'https://page-gateway-local.nioint.com:3002/debug/vmbc/vmbc-fe/navbar',
        label: 'navbar · 含登录态'
      }
    ])
  })
})
