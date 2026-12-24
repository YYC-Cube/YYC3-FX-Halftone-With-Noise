'use client'
/**
 * file: index.tsx
 * description: YYC³ 运行时双语国际化层（@yyc3/i18n-core，默认中文 / English）
 * author: YYC³ Team <admin@0379.email>
 * version: v1.0.0
 * created: 2026-12-25
 * updated: 2026-12-25
 * status: active
 * tags: [i18n, react, runtime]
 * copyright: YanYuCloudCube Team
 * license: MIT
 */
import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
  type ReactNode,
} from 'react'
import {
  I18nEngine,
  setupDocumentDirection,
  type Locale,
  type TranslationMap,
} from '@yyc3/i18n-core/browser'
import { EN_BUNDLE, SOURCE_INDEX, ZH_BUNDLE } from './catalog'

export const DEFAULT_LOCALE: Locale = 'zh-CN'
export const SUPPORTED_LOCALES: readonly Locale[] = ['zh-CN', 'en'] as const
export const LOCALE_LABELS: Record<string, string> = {
  'zh-CN': '简体中文',
  en: 'English',
}
const STORAGE_KEY = 'yyc3.i18n.locale'
const ATTR_NAMES = ['placeholder', 'aria-label', 'title', 'alt'] as const
const SKIP_SELECTOR = 'script,style,noscript,code,pre,textarea,[data-yyc3-no-i18n]'

function readStoredLocale(): Locale {
  try {
    if (typeof localStorage !== 'undefined') {
      const saved = localStorage.getItem(STORAGE_KEY)
      if (saved === 'zh-CN' || saved === 'en') return saved
    }
  } catch {
    /* 隐私模式下 localStorage 不可用，回退默认中文 */
  }
  return DEFAULT_LOCALE
}

export const i18nEngine = new I18nEngine({
  locale: readStoredLocale(),
  fallbackLocale: DEFAULT_LOCALE,
  cache: { enabled: true, maxSize: 512, ttl: 60 * 60 * 1000 },
  debug: false,
})
i18nEngine.registerTranslation('zh-CN', ZH_BUNDLE as TranslationMap)
i18nEngine.registerTranslation('en', EN_BUNDLE as TranslationMap)

export function getLocale(): Locale {
  return i18nEngine.getLocale()
}

export async function setLocale(locale: Locale): Promise<void> {
  await i18nEngine.setLocale(locale)
}

export function translate(key: string, params?: Record<string, string>): string {
  return i18nEngine.t(key, params)
}

function normalizeSource(text: string): string {
  return text.replace(/\s+/g, ' ').trim()
}

function lookupTranslation(source: string): string | null {
  const id = SOURCE_INDEX[source]
  if (!id) return null
  const key = `ui.${id}`
  const translated = i18nEngine.t(key)
  if (!translated || translated === key || translated === source) return null
  return translated
}

interface TextRecord {
  raw: string
  source: string
  applied: string
}
interface AttrRecord {
  raw: string
  source: string
  applied: string
}

let textRecords = new WeakMap<Text, TextRecord>()
let attrRecords = new WeakMap<Element, Map<string, AttrRecord>>()
const trackedText = new Set<Text>()
const trackedAttrs = new Set<Element>()
let applying = false
let runtimeCleanup: (() => void) | null = null
let runtimeMounts = 0

function splitWhitespace(raw: string): { lead: string; inner: string; trail: string } | null {
  const match = raw.match(/^(\s*)([\s\S]*?)(\s*)$/)
  if (!match) return null
  return { lead: match[1], inner: match[2], trail: match[3] }
}

function translateTextNode(node: Text): void {
  if (typeof document === 'undefined' || !node.isConnected) return
  const parent = node.parentElement
  if (parent?.closest(SKIP_SELECTOR)) return
  const raw = node.nodeValue ?? ''
  const record = textRecords.get(node)
  if (record && raw === record.applied) return
  const parts = splitWhitespace(raw)
  if (!parts) return
  const source = normalizeSource(parts.inner)
  if (!source) return
  const translated = lookupTranslation(source)
  if (!translated) {
    if (record) textRecords.delete(node)
    return
  }
  const next = `${parts.lead}${translated}${parts.trail}`
  if (next === raw) return
  applying = true
  node.nodeValue = next
  applying = false
  textRecords.set(node, { raw, source, applied: next })
  trackedText.add(node)
}

function translateElementAttributes(el: Element): void {
  if (typeof document === 'undefined' || el.closest(SKIP_SELECTOR)) return
  for (const attr of ATTR_NAMES) {
    const raw = el.getAttribute(attr)
    if (!raw) continue
    const records = attrRecords.get(el)
    const record = records?.get(attr)
    if (record && raw === record.applied) continue
    const source = normalizeSource(raw)
    if (!source) continue
    const translated = lookupTranslation(source)
    if (!translated) {
      if (records) records.delete(attr)
      continue
    }
    if (translated === raw) continue
    const nextRecords = records ?? new Map<string, AttrRecord>()
    applying = true
    el.setAttribute(attr, translated)
    applying = false
    nextRecords.set(attr, { raw, source, applied: translated })
    attrRecords.set(el, nextRecords)
    trackedAttrs.add(el)
  }
}

function processSubtree(root: Node): void {
  if (typeof document === 'undefined') return
  if (root.nodeType === Node.TEXT_NODE) {
    translateTextNode(root as Text)
    return
  }
  if (root.nodeType !== Node.ELEMENT_NODE) return
  const element = root as Element
  if (element.closest(SKIP_SELECTOR)) return
  translateElementAttributes(element)
  element.querySelectorAll('[placeholder],[aria-label],[title],[alt]').forEach((node) => {
    translateElementAttributes(node)
  })
  const walker = document.createTreeWalker(element, NodeFilter.SHOW_TEXT)
  let current = walker.nextNode()
  while (current) {
    translateTextNode(current as Text)
    current = walker.nextNode()
  }
}

function resetTracked(): void {
  applying = true
  for (const node of trackedText) {
    if (!node.isConnected) continue
    const record = textRecords.get(node)
    if (record && node.nodeValue === record.applied) node.nodeValue = record.raw
  }
  for (const el of trackedAttrs) {
    if (!el.isConnected) continue
    const records = attrRecords.get(el)
    if (!records) continue
    for (const [attr, record] of records) {
      if (el.getAttribute(attr) === record.applied) el.setAttribute(attr, record.raw)
    }
  }
  trackedText.clear()
  trackedAttrs.clear()
  textRecords = new WeakMap<Text, TextRecord>()
  attrRecords = new WeakMap<Element, Map<string, AttrRecord>>()
  applying = false
}

function updateToggle(locale: Locale): void {
  if (typeof document === 'undefined') return
  const btn = document.getElementById('yyc3-i18n-toggle')
  if (!btn) return
  btn.textContent = locale === 'zh-CN' ? '中文' : 'EN'
  const label =
    locale === 'zh-CN'
      ? '当前语言：中文，点击切换 English'
      : 'Current language: English, click for 中文'
  btn.setAttribute('title', label)
  btn.setAttribute('aria-label', label)
}

function ensureToggle(): HTMLButtonElement | null {
  if (typeof document === 'undefined' || !document.body) return null
  const existing = document.getElementById('yyc3-i18n-toggle') as HTMLButtonElement | null
  if (existing) return existing
  const btn = document.createElement('button')
  btn.id = 'yyc3-i18n-toggle'
  btn.type = 'button'
  btn.setAttribute('data-yyc3-no-i18n', 'true')
  btn.style.cssText =
    'position:fixed;right:12px;bottom:12px;z-index:2147483647;padding:6px 10px;border-radius:999px;border:1px solid rgba(255,255,255,.35);background:rgba(15,23,42,.82);color:#fff;font:600 12px/1.2 system-ui,sans-serif;cursor:pointer;backdrop-filter:blur(6px);box-shadow:0 2px 10px rgba(0,0,0,.25)'
  btn.addEventListener('click', () => {
    const next: Locale = i18nEngine.getLocale() === 'zh-CN' ? 'en' : 'zh-CN'
    void i18nEngine.setLocale(next)
  })
  document.body.appendChild(btn)
  return btn
}

function applyLocale(locale: Locale): void {
  resetTracked()
  if (typeof document !== 'undefined') {
    document.documentElement.lang = locale
    setupDocumentDirection(locale, document)
    if (document.body) processSubtree(document.body)
  }
  updateToggle(locale)
}

export function installRuntime(): () => void {
  if (typeof window === 'undefined' || typeof document === 'undefined') return () => {}
  runtimeMounts += 1
  if (!runtimeCleanup) {
    ensureToggle()
    const observer =
      typeof MutationObserver !== 'undefined'
        ? new MutationObserver((records) => {
            if (applying) return
            for (const record of records) {
              if (record.type === 'characterData' && record.target.nodeType === Node.TEXT_NODE) {
                const node = record.target as Text
                const stored = textRecords.get(node)
                if (stored && node.nodeValue === stored.applied) continue
                translateTextNode(node)
              } else if (record.type === 'attributes' && record.target instanceof Element) {
                const el = record.target
                const attr = record.attributeName ?? ''
                const stored = attrRecords.get(el)?.get(attr)
                if (stored && el.getAttribute(attr) === stored.applied) continue
                translateElementAttributes(el)
              } else if (record.type === 'childList') {
                record.addedNodes.forEach((child) => processSubtree(child))
              }
            }
          })
        : null
    observer?.observe(document.body, {
      childList: true,
      subtree: true,
      characterData: true,
      attributes: true,
      attributeFilter: [...ATTR_NAMES],
    })
    const unsubscribe = i18nEngine.subscribe((next) => applyLocale(next))
    applyLocale(i18nEngine.getLocale())
    runtimeCleanup = () => {
      observer?.disconnect()
      unsubscribe()
      const btn = document.getElementById('yyc3-i18n-toggle')
      btn?.remove()
      resetTracked()
    }
  }
  let disposed = false
  return () => {
    if (disposed) return
    disposed = true
    runtimeMounts -= 1
    if (runtimeMounts <= 0 && runtimeCleanup) {
      const cleanup = runtimeCleanup
      runtimeCleanup = null
      cleanup()
    }
  }
}

declare global {
  interface Window {
    __yyc3I18nReady?: boolean
  }
}

export function I18nRuntime(): null {
  useEffect(() => {
    const dispose = installRuntime()
    if (typeof window !== 'undefined') window.__yyc3I18nReady = true
    return dispose
  }, [])
  return null
}

export interface I18nContextValue {
  locale: Locale
  t: (key: string, params?: Record<string, string>) => string
  setLocale: (locale: Locale) => void
  supportedLocales: readonly Locale[]
}

const I18nContext = createContext<I18nContextValue | null>(null)

export function I18nProvider({ children }: { children: ReactNode }) {
  const [locale, setLocaleState] = useState<Locale>(() => i18nEngine.getLocale())
  useEffect(() => {
    const unsubscribe = i18nEngine.subscribe((next) => setLocaleState(next))
    const dispose = installRuntime()
    setLocaleState(i18nEngine.getLocale())
    return () => {
      unsubscribe()
      dispose()
    }
  }, [])
  const changeLocale = useCallback((next: Locale) => {
    void i18nEngine.setLocale(next)
  }, [])
  const value = useMemo<I18nContextValue>(
    () => ({
      locale,
      t: (key, params) => i18nEngine.t(key, params),
      setLocale: changeLocale,
      supportedLocales: SUPPORTED_LOCALES,
    }),
    [locale, changeLocale],
  )
  return <I18nContext.Provider value={value}>{children}</I18nContext.Provider>
}

export function useI18n(): I18nContextValue {
  const context = useContext(I18nContext)
  if (!context) throw new Error('useI18n must be used within an I18nProvider')
  return context
}
