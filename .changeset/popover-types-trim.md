---
'@sprocketui-types/popover': major
---

Removed the re-exports of `@necto/popper` types (`PopoverMiddleware`, the middleware option types, `PopoverAutoUpdateOptions`, `PopoverStrategy`, `PopoverPadding`, `PopoverRootBoundary`, `PopoverBoundary`) and the `PopoverOptions` interface. Import those types from `@necto/popper` directly. The package now exports `PopoverPlacement`.
