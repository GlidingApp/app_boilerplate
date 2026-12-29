import { useEffect, useState } from 'react'
import { gliding } from '../glidingConnector/index.js'

/**
 * This is how your app connects to GlidingApp with the connector in glidingConnector/index.js:
 *
 *   const app = await gliding.connect()   // waits for `init`, then you can call app.request(...) and app.subscribe(...)
 *
 * Customize this hook for your own app: keep the connect call, change what you do with `app`.
 *
 * Returns status: connecting, ready (with `app`) or error (with `error`).
 */
export function useGliding () {
  const [state, setState] = useState({ status: 'connecting' })

  useEffect(() => {
    let current = true

    const connect = async () => {
      try {
        const app = await gliding.connect()
        if (current) setState({ status: 'ready', app })
      } catch (error) {
        if (current) setState({ status: 'error', error })
      }
    }
    connect()

    return () => { current = false }
  }, [])

  return state
}
