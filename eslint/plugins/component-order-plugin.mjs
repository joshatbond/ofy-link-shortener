// Component bodies read top to bottom:
// refs, context, state, effects, other statements, the return, then helpers.
// Refs, context, and state are A–Z. Helpers are async, then sync, and A–Z
// within each group. Function declarations stay hoisted, so they can sit
// after the return.

const SECTION_ORDER = [
  'ref',
  'context',
  'state',
  'effect',
  'other',
  'return',
  'helper-async',
  'helper-sync',
]

const SORTABLE = new Set([
  'ref',
  'context',
  'state',
  'helper-async',
  'helper-sync',
])

const TIGHT = new Set(['ref', 'context', 'state'])

const REF_CALLS = new Set(['useRef', 'createRef'])

const CONTEXT_CALLS = new Set(['useContext'])

const EFFECT_CALLS = new Set([
  'onMount',
  'onCleanup',
  'createEffect',
  'createRenderEffect',
  'useEffect',
  'useLayoutEffect',
  'useInsertionEffect',
])

const STATE_CALLS = new Set([
  'createSignal',
  'createStore',
  'createMutable',
  'createMemo',
  'createResource',
  'useState',
  'useReducer',
  'useMemo',
  'useCallback',
  'useSignal',
])

const componentOrder = {
  meta: {
    type: 'layout',
    fixable: 'code',
    docs: {
      description:
        'Order a component as refs, context, state, effects, return, then helpers',
    },
    schema: [],
    messages: {
      order:
        'Order this component as refs, context, state, effects, then the return. Sort refs, context, and state A–Z. Put helpers after the return: async, then sync, and A–Z within each group.',
    },
  },
  create(context) {
    return {
      FunctionDeclaration(node) {
        checkComponent(context, node)
      },
      FunctionExpression(node) {
        checkComponent(context, node)
      },
      ArrowFunctionExpression(node) {
        checkComponent(context, node)
      },
    }
  },
}

const jsxSiblingNewline = {
  meta: {
    type: 'layout',
    fixable: 'code',
    docs: {
      description: 'Require a blank line between sibling JSX elements',
    },
    schema: [],
    messages: {
      newline: 'Leave a blank line between sibling JSX elements.',
    },
  },
  create(context) {
    return {
      JSXElement(node) {
        checkJsxSiblings(context, node)
      },
      JSXFragment(node) {
        checkJsxSiblings(context, node)
      },
    }
  },
}

const componentOrderPlugin = {
  meta: {
    name: 'components',
    version: '1.0.0',
  },
  rules: {
    order: componentOrder,
    'jsx-sibling-newline': jsxSiblingNewline,
  },
}

export default componentOrderPlugin

function checkComponent(context, node) {
  if (!isComponent(node) || node.body.type !== 'BlockStatement') return

  const statements = node.body.body.filter(
    statement => statement.type !== 'EmptyStatement'
  )
  if (statements.length === 0) return

  const sourceCode = context.sourceCode
  const sourceText = sourceCode.getText()
  const desired = orderedStatements(statements)
  const start = statements[0].range[0]
  const end = statements[statements.length - 1].range[1]
  const indent = indentAt(sourceText, start)
  const next = renderBody(desired, sourceCode, indent)
  if (sourceText.slice(start, end) === next) return

  context.report({
    node: statements[0],
    messageId: 'order',
    fix(fixer) {
      return fixer.replaceTextRange([start, end], next)
    },
  })
}

function checkJsxSiblings(context, node) {
  const sourceCode = context.sourceCode
  if (!isReturnedJsx(node, sourceCode)) return

  const children = node.children ?? []
  for (let index = 0; index < children.length; index++) {
    const child = children[index]
    if (!isJsxElement(child)) continue

    const gap = []
    let nextIndex = index + 1
    while (
      nextIndex < children.length &&
      isWhitespaceChild(children[nextIndex])
    ) {
      gap.push(children[nextIndex])
      nextIndex++
    }
    if (nextIndex >= children.length || !isJsxElement(children[nextIndex])) {
      continue
    }

    const next = children[nextIndex]
    const gapText = gap.map(jsxText).join('')
    if (hasBlankLine(gapText)) continue

    context.report({
      node: next,
      messageId: 'newline',
      fix(fixer) {
        const sourceText = sourceCode.getText()
        const indent =
          indentAt(sourceText, next.range[0]) ||
          indentAt(sourceText, child.range[0]) ||
          '  '
        const replacement = `\n\n${indent}`
        if (gap.length === 0) return fixer.insertTextBefore(next, replacement)
        return fixer.replaceTextRange(
          [gap[0].range[0], gap[gap.length - 1].range[1]],
          replacement
        )
      },
    })
  }
}

function orderedStatements(statements) {
  const groups = new Map(SECTION_ORDER.map(section => [section, []]))
  for (const statement of statements) {
    const info = classify(statement)
    groups.get(info.section).push({ statement, name: info.name })
  }
  for (const section of SORTABLE) {
    const items = groups.get(section)
    if (section === 'helper-async' || section === 'helper-sync') {
      items.sort(compareName)
      continue
    }
    groups.set(section, sortRespectingBindings(items))
  }
  return SECTION_ORDER.flatMap(section =>
    groups.get(section).map(item => item.statement)
  )
}

function classify(statement) {
  if (statement.type === 'ReturnStatement') {
    return { section: 'return', name: '' }
  }
  if (statement.type === 'FunctionDeclaration') {
    return {
      section: statement.async ? 'helper-async' : 'helper-sync',
      name: statement.id?.name ?? '',
    }
  }
  if (statement.type === 'VariableDeclaration') {
    const declarator = statement.declarations[0]
    const name = bindingName(declarator?.id)
    const called = callName(declarator?.init)
    if (called && REF_CALLS.has(called)) return { section: 'ref', name }
    if (called && CONTEXT_CALLS.has(called)) {
      return { section: 'context', name }
    }
    if (called && (EFFECT_CALLS.has(called) || STATE_CALLS.has(called))) {
      return {
        section: EFFECT_CALLS.has(called) ? 'effect' : 'state',
        name,
      }
    }
    if (statement.kind === 'let') return { section: 'ref', name }
    return { section: 'state', name }
  }
  if (
    statement.type === 'ExpressionStatement' &&
    EFFECT_CALLS.has(callName(statement.expression) ?? '')
  ) {
    return { section: 'effect', name: '' }
  }
  return { section: 'other', name: '' }
}

function renderBody(statements, sourceCode, indent) {
  const bodyStart = statements[0].range[0]
  const seen = new Set()
  return statements
    .map((statement, index) => {
      const text = renderStatement(statement, sourceCode, bodyStart, seen)
      const chunk = indentChunk(text, indent, index === 0)
      if (index === 0) return chunk
      const previous = classify(statements[index - 1]).section
      const section = classify(statement).section
      const tight = previous === section && TIGHT.has(section)
      return `${tight ? '\n' : '\n\n'}${chunk}`
    })
    .join('')
}

function renderStatement(statement, sourceCode, bodyStart, seen) {
  const comments = sourceCode
    .getCommentsBefore(statement)
    .filter(comment => comment.range[0] >= bodyStart && !seen.has(comment))
  for (const comment of comments) seen.add(comment)
  const parts = [
    ...comments.map(comment => sourceCode.getText(comment)),
    sourceCode.getText(statement),
  ]
  return parts.join('\n')
}

function indentChunk(text, indent, skipFirst) {
  return text
    .split('\n')
    .map((line, index) => {
      if (line.length === 0 || (skipFirst && index === 0)) return line
      if (/^[ \t]/.test(line)) return line
      return indent + line
    })
    .join('\n')
}

function isComponent(node) {
  const name = componentName(node)
  if (name && /^[A-Z]/.test(name)) return true
  return returnsJsx(node)
}

function componentName(node) {
  if (node.id?.type === 'Identifier') return node.id.name
  const parent = node.parent
  if (
    parent?.type === 'VariableDeclarator' &&
    parent.id?.type === 'Identifier'
  ) {
    return parent.id.name
  }
  return null
}

function returnsJsx(node) {
  if (node.body.type !== 'BlockStatement') return isJsx(node.body)
  return node.body.body.some(
    statement =>
      statement.type === 'ReturnStatement' && isJsx(statement.argument)
  )
}

function isJsx(node) {
  if (!node) return false
  if (node.type === 'JSXElement' || node.type === 'JSXFragment') return true
  if (node.type === 'ConditionalExpression') {
    return isJsx(node.consequent) || isJsx(node.alternate)
  }
  if (node.type === 'LogicalExpression') {
    return isJsx(node.left) || isJsx(node.right)
  }
  if (
    node.type === 'TSAsExpression' ||
    node.type === 'TSSatisfiesExpression' ||
    node.type === 'TSNonNullExpression' ||
    node.type === 'TSTypeAssertion' ||
    node.type === 'ParenthesizedExpression' ||
    node.type === 'ChainExpression'
  ) {
    return isJsx(node.expression)
  }
  return false
}

function isReturnedJsx(node, sourceCode) {
  const ancestors = sourceCode.getAncestors(node)
  for (let index = ancestors.length - 1; index >= 0; index--) {
    const ancestor = ancestors[index]
    if (ancestor.type === 'ReturnStatement') return true
    if (
      ancestor.type === 'ArrowFunctionExpression' ||
      ancestor.type === 'FunctionExpression' ||
      ancestor.type === 'FunctionDeclaration'
    ) {
      const child = index === ancestors.length - 1 ? node : ancestors[index + 1]
      if (ancestor.body === child && child.type !== 'BlockStatement') {
        return true
      }
    }
  }
  return false
}

function isJsxElement(node) {
  return node.type === 'JSXElement' || node.type === 'JSXFragment'
}

function isWhitespaceChild(node) {
  return node.type === 'JSXText' && jsxText(node).trim() === ''
}

function jsxText(node) {
  if (typeof node.raw === 'string') return node.raw
  if (typeof node.value === 'string') return node.value
  return ''
}

function hasBlankLine(text) {
  return /\n[ \t]*\n/.test(text)
}

function bindingName(id) {
  if (!id) return ''
  if (id.type === 'Identifier') return id.name
  if (id.type === 'AssignmentPattern') return bindingName(id.left)
  if (id.type === 'RestElement') return bindingName(id.argument)
  if (id.type === 'ArrayPattern') {
    for (const element of id.elements) {
      const name = bindingName(element)
      if (name) return name
    }
  }
  if (id.type === 'ObjectPattern') {
    for (const property of id.properties) {
      if (property.type === 'RestElement') return bindingName(property.argument)
      if (property.type === 'Property') return bindingName(property.value)
    }
  }
  return ''
}

function callName(node) {
  const expression = unwrap(node)
  if (!expression || expression.type !== 'CallExpression') return null
  const callee = unwrap(expression.callee)
  if (callee?.type === 'Identifier') return callee.name
  return null
}

function unwrap(node) {
  let current = node
  while (
    current &&
    (current.type === 'TSAsExpression' ||
      current.type === 'TSSatisfiesExpression' ||
      current.type === 'TSNonNullExpression' ||
      current.type === 'TSTypeAssertion' ||
      current.type === 'ParenthesizedExpression' ||
      current.type === 'ChainExpression')
  ) {
    current = current.expression
  }
  return current
}

function compareName(left, right) {
  return left.name.localeCompare(right.name, 'en', { sensitivity: 'base' })
}

function sortRespectingBindings(items) {
  const declaredBy = new Map()
  items.forEach((item, index) => {
    for (const name of boundNames(item.statement)) {
      if (!declaredBy.has(name)) declaredBy.set(name, index)
    }
  })

  const edges = items.map(() => new Set())
  const indegree = items.map(() => 0)
  items.forEach((item, index) => {
    for (const name of referencedNames(item.statement)) {
      const from = declaredBy.get(name)
      if (from === undefined || from === index || edges[from].has(index)) {
        continue
      }
      edges[from].add(index)
      indegree[index]++
    }
  })

  const ready = []
  items.forEach((_, index) => {
    if (indegree[index] === 0) ready.push(index)
  })
  ready.sort((left, right) =>
    compareIndexed(items[left], items[right], left, right)
  )

  const ordered = []
  while (ready.length > 0) {
    const index = ready.shift()
    ordered.push(items[index])
    for (const next of edges[index]) {
      indegree[next]--
      if (indegree[next] === 0) {
        ready.push(next)
        ready.sort((left, right) =>
          compareIndexed(items[left], items[right], left, right)
        )
      }
    }
  }

  return ordered.length === items.length ? ordered : items
}

function compareIndexed(left, right, leftIndex, rightIndex) {
  const byName = compareName(left, right)
  if (byName !== 0) return byName
  return leftIndex - rightIndex
}

function boundNames(statement) {
  const names = []
  if (statement.type !== 'VariableDeclaration') return names
  for (const declarator of statement.declarations) {
    collectBindings(declarator.id, names)
  }
  return names
}

function collectBindings(id, names) {
  if (!id) return
  if (id.type === 'Identifier') {
    names.push(id.name)
    return
  }
  if (id.type === 'AssignmentPattern') {
    collectBindings(id.left, names)
    return
  }
  if (id.type === 'RestElement') {
    collectBindings(id.argument, names)
    return
  }
  if (id.type === 'ArrayPattern') {
    for (const element of id.elements) collectBindings(element, names)
    return
  }
  if (id.type === 'ObjectPattern') {
    for (const property of id.properties) {
      if (property.type === 'RestElement') {
        collectBindings(property.argument, names)
      } else if (property.type === 'Property') {
        collectBindings(property.value, names)
      }
    }
  }
}

function referencedNames(statement) {
  const names = new Set()
  if (statement.type === 'VariableDeclaration') {
    for (const declarator of statement.declarations) {
      collectIdentifiers(declarator.init, names)
    }
    return names
  }
  collectIdentifiers(statement, names)
  return names
}

function collectIdentifiers(node, names) {
  if (!node || typeof node !== 'object') return
  if (Array.isArray(node)) {
    for (const child of node) collectIdentifiers(child, names)
    return
  }
  if (node.type === 'Identifier') {
    names.add(node.name)
    return
  }
  if (node.type === 'MemberExpression' && !node.computed) {
    collectIdentifiers(node.object, names)
    return
  }
  for (const key of Object.keys(node)) {
    if (key === 'parent' || key === 'range' || key === 'loc') continue
    collectIdentifiers(node[key], names)
  }
}

function indentAt(sourceText, index) {
  const lineStart = sourceText.lastIndexOf('\n', index - 1) + 1
  const prefix = sourceText.slice(lineStart, index)
  return /^[ \t]*$/.test(prefix) ? prefix : ''
}
