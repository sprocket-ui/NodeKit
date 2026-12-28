---
'@sprocketui-react/button': patch
'@sprocketui-react/checkbox': patch
'@sprocketui-react/input': patch
'@sprocketui-react/label': patch
'@sprocketui-react/popover': patch
'@sprocketui-react/progress': patch
'@sprocketui-react/tabs': patch
'@sprocketui-react/tooltip': patch
---

Updated `@necto-react/hooks` to 3.2.1, so presses, hovers and tooltips work on elements inside an iframe. Before, clicking a tab or button in an iframe did nothing, and a tooltip opened in an iframe could stay open after the pointer left.
