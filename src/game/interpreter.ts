// 간단한 인터프리터 - while, if, 함수 호출 지원

import type { ASTNode } from '../types'

// 주석 제거
function removeComments(code: string): string {
  return code
    .split('\n')
    .map((line) => {
      const commentIndex = line.indexOf('//')
      return commentIndex >= 0 ? line.substring(0, commentIndex) : line
    })
    .join('\n')
}

// 토큰화
function tokenize(code: string): string[] {
  const cleanCode = removeComments(code)
  const tokens: string[] = []
  let current = ''
  let inString = false
  let stringChar = ''

  for (let i = 0; i < cleanCode.length; i++) {
    const char = cleanCode[i]

    if (inString) {
      current += char
      if (char === stringChar) {
        tokens.push(current)
        current = ''
        inString = false
      }
      continue
    }

    if (char === '"' || char === "'") {
      if (current) tokens.push(current)
      current = char
      inString = true
      stringChar = char
      continue
    }

    if (/\s/.test(char)) {
      if (current) tokens.push(current)
      current = ''
      continue
    }

    if ('(){}!'.includes(char)) {
      if (current) tokens.push(current)
      tokens.push(char)
      current = ''
      continue
    }

    current += char
  }

  if (current) tokens.push(current)
  return tokens
}

// 파싱
export function parse(code: string): { ast: ASTNode; error: string | null } {
  try {
    const tokens = tokenize(code)
    let pos = 0

    function peek(): string | undefined {
      return tokens[pos]
    }

    function consume(): string {
      return tokens[pos++]
    }

    function parseExpression(): ASTNode {
      const token = peek()

      if (token === '!') {
        consume()
        return { type: 'not', expr: parseExpression() }
      }

      if (token && token.match(/^[a-zA-Z_]/)) {
        const name = consume()
        if (peek() === '(') {
          consume() // (
          const args: string[] = []
          while (peek() && peek() !== ')') {
            const arg = consume()
            if (arg !== ',') {
              // 문자열에서 따옴표 제거
              args.push(arg.replace(/^['"]|['"]$/g, ''))
            }
          }
          if (peek() === ')') consume()
          return { type: 'call', name, args }
        }
        return { type: 'identifier', name }
      }

      throw new Error(`Unexpected token: ${token}`)
    }

    function parseBlock(): ASTNode[] {
      const body: ASTNode[] = []
      if (peek() !== '{') {
        throw new Error('Expected {')
      }
      consume() // {

      while (peek() && peek() !== '}') {
        const stmt = parseStatement()
        if (stmt) body.push(stmt)
      }

      if (peek() === '}') consume()
      return body
    }

    function parseStatement(): ASTNode | null {
      const token = peek()

      if (!token) return null

      // 주석 스킵 (// 로 시작하는 토큰들)
      if (token.startsWith('//')) {
        while (peek() && !peek()?.includes('\n')) {
          consume()
        }
        return null
      }

      if (token === 'while') {
        consume()
        if (peek() !== '(') throw new Error('Expected ( after while')
        consume()
        const condition = parseExpression()
        if (peek() === ')') consume()
        const body = parseBlock()
        return { type: 'while', condition, body }
      }

      if (token === 'if') {
        consume()
        if (peek() !== '(') throw new Error('Expected ( after if')
        consume()
        const condition = parseExpression()
        if (peek() === ')') consume()
        const body = parseBlock()

        let elseBody: ASTNode[] | undefined
        if (peek() === 'else') {
          consume()
          elseBody = parseBlock()
        }

        return { type: 'if', condition, body, elseBody }
      }

      // 함수 호출
      if (token.match(/^[a-zA-Z_]/)) {
        return parseExpression()
      }

      // 알 수 없는 토큰은 스킵
      consume()
      return null
    }

    const body: ASTNode[] = []
    while (pos < tokens.length) {
      const stmt = parseStatement()
      if (stmt) body.push(stmt)
    }

    return { ast: { type: 'program', body }, error: null }
  } catch (e) {
    return { ast: { type: 'program', body: [] }, error: (e as Error).message }
  }
}

// 실행 컨텍스트
export interface ExecutionContext {
  harvest: () => boolean
  plant: (type?: string) => boolean
  canHarvest: () => boolean
  move: (direction: string) => boolean
}

// 표현식 평가
export function evaluate(node: ASTNode, ctx: ExecutionContext): boolean {
  switch (node.type) {
    case 'call':
      switch (node.name) {
        case 'canHarvest':
          return ctx.canHarvest()
        case 'harvest':
          return ctx.harvest()
        case 'plant':
          return ctx.plant(node.args[0])
        case 'move':
          return ctx.move(node.args[0])
        default:
          return false
      }
    case 'not':
      return !evaluate(node.expr, ctx)
    case 'identifier':
      if (node.name === 'true') return true
      if (node.name === 'false') return false
      return false
    default:
      return false
  }
}

// 명령어 실행 (부수효과)
export function executeNode(node: ASTNode, ctx: ExecutionContext): void {
  if (node.type === 'call') {
    evaluate(node, ctx)
  }
}
