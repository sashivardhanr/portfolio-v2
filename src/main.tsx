import React from 'react'
import ReactDOM from 'react-dom/client'
import App from './App'
import './index.css'
import { firstEntrance } from './lib/entrance'

const compare = import.meta.env.DEV && location.pathname === '/' && location.search === '?c03-compare'
const entrance = firstEntrance()

ReactDOM.createRoot(document.getElementById('root')!).render(
  <React.StrictMode>
    {compare ? <main className="mx-auto grid min-h-svh max-w-md content-center gap-6 px-6">
      <h1 className="font-serif text-4xl">Compare entrances</h1>
      <a className="underline" href="/?c03-replay=short">Play short · 1.80 s</a>
      <a className="underline" href="/?c03-replay=full">Play full · 2.96 s</a>
    </main> : <App entrance={entrance} />}
  </React.StrictMode>,
)
