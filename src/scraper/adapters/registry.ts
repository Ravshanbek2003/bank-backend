import { genericAdapter, renderedAdapter } from './generic.adapter'
import { nbuAdapter } from './nbu.adapter'
import { trustbankAdapter } from './trustbank.adapter'
import { pdfLinkAdapter } from './pdf-link.adapter'
import { ScrapeAdapter } from './types'

/**
 * Adapterlar registri. Bank manbasidagi `adapter` maydoni bo'yicha tanlanadi.
 * Topilmasa — generic adapter ishlatiladi.
 */
const ADAPTERS: Record<string, ScrapeAdapter> = {
   generic: genericAdapter,
   rendered: renderedAdapter,
   nbu: nbuAdapter,
   trustbank: trustbankAdapter,
   'pdf-link': pdfLinkAdapter,
}

export const getAdapter = (name?: string): ScrapeAdapter =>
   (name && ADAPTERS[name]) || genericAdapter

export const registerAdapter = (adapter: ScrapeAdapter): void => {
   ADAPTERS[adapter.name] = adapter
}

export const listAdapters = (): string[] => Object.keys(ADAPTERS)
