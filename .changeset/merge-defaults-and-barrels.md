---
'@sprocketui-react/button': patch
'@sprocketui-react/input': patch
'@sprocketui-react/label': patch
---

Default options are now filled in with `mergeDefaults` from `@necto/mergers` in place of `defu`, which is no longer a dependency. Input and label gained `hooks`, `components` and `contexts` index files; the exported names are unchanged.
