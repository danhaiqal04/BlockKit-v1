import { createRoot } from 'react-dom/client'
import '@fontsource/dm-sans/latin-400.css'
import '@fontsource/dm-sans/latin-500.css'
import '@fontsource/dm-sans/latin-700.css'
import '@fontsource-variable/jetbrains-mono/wght.css'
import App from './App'
import './style.css'

createRoot(document.getElementById('root')!).render(<App />)
