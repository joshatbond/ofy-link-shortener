import { RuleTester } from 'eslint'
import tseslint from 'typescript-eslint'
import { describe, it } from 'node:test'

import componentOrderPlugin from './component-order-plugin.mjs'

const ruleTester = new RuleTester({
  languageOptions: {
    parser: tseslint.parser,
    parserOptions: {
      ecmaVersion: 'latest',
      sourceType: 'module',
      ecmaFeatures: { jsx: true },
    },
  },
})

describe('components/order', () => {
  it('orders refs, state, effects, the return, then helpers', () => {
    ruleTester.run('order', componentOrderPlugin.rules.order, {
      valid: [
        {
          filename: 'src/Panel.tsx',
          code: `
function Panel() {
  const inputRef = useRef(null)

  const [count, setCount] = useState(0)

  useEffect(() => {}, [])

  return <div>{count}</div>

  function helper() {}
}
`,
        },
      ],
      invalid: [
        {
          filename: 'src/Panel.tsx',
          code: `
function Panel() {
  const [count, setCount] = useState(0)
  const inputRef = useRef(null)
  useEffect(() => {}, [])
  function helper() {}
  return <div>{count}</div>
}
`,
          errors: [{ messageId: 'order' }],
          output: `
function Panel() {
  const inputRef = useRef(null)

  const [count, setCount] = useState(0)

  useEffect(() => {}, [])

  return <div>{count}</div>

  function helper() {}
}
`,
        },
      ],
    })
  })
})

describe('components/order dependencies', () => {
  it('sorts independent state and keeps a value after one it uses', () => {
    ruleTester.run('order', componentOrderPlugin.rules.order, {
      valid: [
        {
          filename: 'src/Panel.tsx',
          code: `
function Panel() {
  const apple = useState(0)
  const name = 'Ada'
  const full = name + '!'
  const zebra = useState(0)

  return <p>{apple}{zebra}{full}</p>
}
`,
        },
      ],
      invalid: [
        {
          filename: 'src/Panel.tsx',
          code: `
function Panel() {
  const zebra = useState(0)
  const full = name + '!'
  const apple = useState(0)
  const name = 'Ada'
  return <p>{apple}{zebra}{full}</p>
}
`,
          errors: [{ messageId: 'order' }],
          output: `
function Panel() {
  const apple = useState(0)
  const name = 'Ada'
  const full = name + '!'
  const zebra = useState(0)

  return <p>{apple}{zebra}{full}</p>
}
`,
        },
      ],
    })
  })
})

describe('components/jsx-sibling-newline', () => {
  it('leaves a blank line between sibling elements', () => {
    ruleTester.run(
      'jsx-sibling-newline',
      componentOrderPlugin.rules['jsx-sibling-newline'],
      {
        valid: [
          {
            filename: 'src/Panel.tsx',
            code: `
function Panel() {
  return (
    <div>
      <span />

      <span />
    </div>
  )
}
`,
          },
        ],
        invalid: [
          {
            filename: 'src/Panel.tsx',
            code: `
function Panel() {
  return (
    <div>
      <span />
      <span />
    </div>
  )
}
`,
            errors: [{ messageId: 'newline' }],
            output: `
function Panel() {
  return (
    <div>
      <span />

      <span />
    </div>
  )
}
`,
          },
        ],
      }
    )
  })
})
