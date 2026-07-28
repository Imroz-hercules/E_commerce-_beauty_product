import { lazy, type ComponentType, type LazyExoticComponent } from 'react'

type AnyComponent = ComponentType<any>

/**
 * Lazy-load a named export from a module (React.lazy only accepts default exports).
 */
export function lazyNamed<TModule extends Record<string, unknown>, TKey extends keyof TModule>(
  factory: () => Promise<TModule>,
  exportName: TKey,
): LazyExoticComponent<AnyComponent> {
  return lazy(async () => {
    const module = await factory()
    const Component = module[exportName] as AnyComponent
    return { default: Component }
  })
}
