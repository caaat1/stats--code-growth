import { Hwb, WorkbenchColorCustomizations } from '@fibber/hwb-workbench'

const chrome = new Hwb(85, 19.61, 56.84)
const text = new Hwb(0, 100, 0)
const edge = chrome.blacken(-1.55).whiten(5.31)
const shade = chrome.whiten(-12.17).blacken(27.47)

export const colorCustomizations: WorkbenchColorCustomizations =
  new WorkbenchColorCustomizations({
    editorGroupHeader: {
      border: shade,
      noTabsBackground: shade,
      tabsBackground: chrome.whiten(-6.02).blacken(16.49),
      tabsBorder: chrome.blacken(-1.46).whiten(2.86),
    },
    sideBar: {
      background: chrome.whiten(-10.16).blacken(23.03),
    },
    statusBar: {
      background: chrome.whiten(-5.89).blacken(12.61),
      border: edge,
      debuggingBackground: chrome.rotate(180).blacken(-29.39).whiten(7.45),
      foreground: text,
      noFolderBackground: chrome.whiten(-1.31).blacken(4.08),
    },
    tab: {
      activeBackground: chrome,
      unfocusedActiveBackground: chrome.whiten(0.12).blacken(8.26),
      unfocusedInactiveBackground: chrome.whiten(-9.58).blacken(23.94),
    },
    titleBar: {
      activeBackground: chrome,
      activeForeground: text,
      border: edge,
      inactiveBackground: chrome.whiten(-6.85).blacken(17.34),
      inactiveForeground: chrome.blacken(-49.63).whiten(70.74),
    },
  })
