import { Terminal } from 'lucide-react'
import { Link } from 'react-router-dom'
import { config } from '../config/app'

export function Brand() {
  return <Link to="/" className="brand" aria-label={config.name + ' startpagina'}>
    <span className="brand-mark"><Terminal size={22} strokeWidth={2.3} /></span>
    <span>{config.name}<small>LEEROMGEVING</small></span>
  </Link>
}
