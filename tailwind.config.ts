import type { Config } from 'tailwindcss'
const config: Config = { content: ['./app/**/*.{ts,tsx}', './components/**/*.{ts,tsx}'], theme: { extend: { colors: { ink: '#111210', panel: '#181916', line: '#2b2d28', gold: '#d7b66a', muted: '#90928b' }, fontFamily: { sans: ['Arial', 'sans-serif'] } } }, plugins: [] }
export default config
