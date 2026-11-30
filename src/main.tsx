import { createRoot } from 'react-dom/client'
import './styles/app.css'
import { App } from './app/App'
import { config } from './config/app'

document.title = config.name
document.documentElement.lang = config.language

const root = document.getElementById('root')
if (!root) throw new Error('Missing application root')
createRoot(root).render(<App />)
