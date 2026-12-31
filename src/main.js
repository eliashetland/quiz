import { mount } from 'svelte'
import '@fontsource-variable/archivo/wdth.css'
import './app.css'
import App from './App.svelte'
import { restore } from './lib/state.svelte.js'

await restore()
mount(App, { target: document.getElementById('app') })
