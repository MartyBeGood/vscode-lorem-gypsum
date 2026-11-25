// Builds a single Zed theme from the resolved upstream theme and its palette. This is used by
// generate-themes.js to build the Zed theme family.
//
// Zed fills any key a theme leaves out from its own default theme (One Dark / One Light), syntax
// included, so every UI key and every syntax capture is set explicitly here.

import { themeMetadata } from '../src/constants.js';
import { extractPaletteForTheme } from '../src/extract-colors.js';

const kindByUiTheme = {
  'vs-dark': 'dark',
  vs: 'light',
  'hc-black': 'hcDark',
  'hc-light': 'hcLight',
};

// VSCode's built-in defaults for the keys used below, so sparse upstream themes (dark_vs, hc_light)
// still map completely. Values follow VSCode's colorRegistry defaults per theme kind.
const vscodeDefaults = {
  dark: {
    foreground: '#CCCCCC',
    descriptionForeground: '#CCCCCCB3',
    disabledForeground: '#CCCCCC80',
    'input.placeholderForeground': '#A6A6A6',
    'textLink.foreground': '#3794FF',
    'icon.foreground': '#C5C5C5',
    focusBorder: '#007FD4',
    'editorGroup.border': '#444444',
    'editor.background': '#1E1E1E',
    'editor.foreground': '#D4D4D4',
    'editorWidget.background': '#252526',
    'input.background': '#3C3C3C',
    'sideBar.background': '#252526',
    'list.hoverBackground': '#2A2D2E',
    'list.inactiveSelectionBackground': '#37373D',
    'list.dropBackground': '#383B3D',
    'statusBar.background': '#007ACC',
    'titleBar.activeBackground': '#3C3C3C',
    'titleBar.inactiveBackground': '#3C3C3C99',
    'editorGroupHeader.tabsBackground': '#252526',
    'tab.inactiveBackground': '#2D2D2D',
    'editor.findMatchHighlightBackground': '#EA5C0055',
    'scrollbarSlider.background': '#79797966',
    'scrollbarSlider.hoverBackground': '#646464B3',
    'editorOverviewRuler.border': '#7F7F7F4D',
    'editor.lineHighlightBorder': '#282828',
    'editor.rangeHighlightBackground': '#FFFFFF0B',
    'editorLineNumber.foreground': '#858585',
    'editorLineNumber.activeForeground': '#C6C6C6',
    'editorWhitespace.foreground': '#E3E4E229',
    'editorRuler.foreground': '#5A5A5A',
    'editorIndentGuide.background1': '#404040',
    'editorIndentGuide.activeBackground1': '#707070',
    'tree.indentGuidesStroke': '#585858',
    'editor.wordHighlightBackground': '#575757B8',
    'editor.wordHighlightStrongBackground': '#004972B8',
    'editorBracketMatch.background': '#0064001A',
    'editorCursor.foreground': '#AEAFAD',
    'editor.selectionBackground': '#264F78',
    'editorInlayHint.foreground': '#969696',
    'editorGhostText.foreground': '#FFFFFF56',
    'editorError.foreground': '#F14C4C',
    'editorWarning.foreground': '#CCA700',
    'editorInfo.foreground': '#3794FF',
    'gitDecoration.addedResourceForeground': '#81B88B',
    'gitDecoration.modifiedResourceForeground': '#E2C08D',
    'gitDecoration.deletedResourceForeground': '#C74E39',
    'gitDecoration.renamedResourceForeground': '#73C991',
    'gitDecoration.ignoredResourceForeground': '#8C8C8C',
    'gitDecoration.conflictingResourceForeground': '#E4676B',
    'terminal.foreground': '#CCCCCC',
    'terminal.ansiBlack': '#000000',
    'terminal.ansiRed': '#CD3131',
    'terminal.ansiGreen': '#0DBC79',
    'terminal.ansiYellow': '#E5E510',
    'terminal.ansiBlue': '#2472C8',
    'terminal.ansiMagenta': '#BC3FBC',
    'terminal.ansiCyan': '#11A8CD',
    'terminal.ansiWhite': '#E5E5E5',
    'terminal.ansiBrightBlack': '#666666',
    'terminal.ansiBrightRed': '#F14C4C',
    'terminal.ansiBrightGreen': '#23D18B',
    'terminal.ansiBrightYellow': '#F5F543',
    'terminal.ansiBrightBlue': '#3B8EEA',
    'terminal.ansiBrightMagenta': '#D670D6',
    'terminal.ansiBrightCyan': '#29B8DB',
    'terminal.ansiBrightWhite': '#E5E5E5',
  },
  light: {
    foreground: '#616161',
    descriptionForeground: '#717171',
    disabledForeground: '#61616180',
    'input.placeholderForeground': '#767676',
    'textLink.foreground': '#006AB1',
    'icon.foreground': '#424242',
    focusBorder: '#0090F1',
    'editorGroup.border': '#E7E7E7',
    'editor.background': '#FFFFFF',
    'editor.foreground': '#000000',
    'editorWidget.background': '#F3F3F3',
    'input.background': '#FFFFFF',
    'sideBar.background': '#F3F3F3',
    'list.hoverBackground': '#E8E8E8',
    'list.inactiveSelectionBackground': '#E4E6F1',
    'list.dropBackground': '#D6EBFF',
    'statusBar.background': '#007ACC',
    'titleBar.activeBackground': '#DDDDDD',
    'titleBar.inactiveBackground': '#DDDDDD99',
    'editorGroupHeader.tabsBackground': '#F3F3F3',
    'tab.inactiveBackground': '#ECECEC',
    'editor.findMatchHighlightBackground': '#EA5C0055',
    'scrollbarSlider.background': '#64646466',
    'scrollbarSlider.hoverBackground': '#646464B3',
    'editorOverviewRuler.border': '#7F7F7F4D',
    'editor.lineHighlightBorder': '#EEEEEE',
    'editor.rangeHighlightBackground': '#FDFF0033',
    'editorLineNumber.foreground': '#237893',
    'editorLineNumber.activeForeground': '#0B216F',
    'editorWhitespace.foreground': '#33333333',
    'editorRuler.foreground': '#D3D3D3',
    'editorIndentGuide.background1': '#D3D3D3',
    'editorIndentGuide.activeBackground1': '#939393',
    'tree.indentGuidesStroke': '#A9A9A9',
    'editor.wordHighlightBackground': '#57575740',
    'editor.wordHighlightStrongBackground': '#0E639C40',
    'editorBracketMatch.background': '#0064001A',
    'editorCursor.foreground': '#000000',
    'editor.selectionBackground': '#ADD6FF',
    'editorInlayHint.foreground': '#969696',
    'editorGhostText.foreground': '#00000077',
    'editorError.foreground': '#E51400',
    'editorWarning.foreground': '#BF8803',
    'editorInfo.foreground': '#1A85FF',
    'gitDecoration.addedResourceForeground': '#587C0C',
    'gitDecoration.modifiedResourceForeground': '#895503',
    'gitDecoration.deletedResourceForeground': '#AD0707',
    'gitDecoration.renamedResourceForeground': '#007100',
    'gitDecoration.ignoredResourceForeground': '#8E8E90',
    'gitDecoration.conflictingResourceForeground': '#AD0707',
    'terminal.foreground': '#333333',
    'terminal.ansiBlack': '#000000',
    'terminal.ansiRed': '#CD3131',
    'terminal.ansiGreen': '#00BC00',
    'terminal.ansiYellow': '#949800',
    'terminal.ansiBlue': '#0451A5',
    'terminal.ansiMagenta': '#BC05BC',
    'terminal.ansiCyan': '#0598BC',
    'terminal.ansiWhite': '#555555',
    'terminal.ansiBrightBlack': '#666666',
    'terminal.ansiBrightRed': '#CD3131',
    'terminal.ansiBrightGreen': '#14CE14',
    'terminal.ansiBrightYellow': '#B5BA00',
    'terminal.ansiBrightBlue': '#0451A5',
    'terminal.ansiBrightMagenta': '#BC05BC',
    'terminal.ansiBrightCyan': '#0598BC',
    'terminal.ansiBrightWhite': '#A5A5A5',
  },
  hcDark: {
    foreground: '#FFFFFF',
    descriptionForeground: '#FFFFFFB3',
    disabledForeground: '#A5A5A5',
    'input.placeholderForeground': '#FFFFFFB3',
    'textLink.foreground': '#21A6FF',
    'icon.foreground': '#FFFFFF',
    focusBorder: '#F38518',
    'editorGroup.border': '#6FC3DF',
    'editor.background': '#000000',
    'editor.foreground': '#FFFFFF',
    'editorWidget.background': '#0C141F',
    'input.background': '#000000',
    'sideBar.background': '#000000',
    'list.hoverBackground': '#FFFFFF1A',
    'list.inactiveSelectionBackground': '#FFFFFF33',
    'list.dropBackground': '#FFFFFF33',
    'statusBar.background': '#000000',
    'titleBar.activeBackground': '#000000',
    'titleBar.inactiveBackground': '#000000',
    'editorGroupHeader.tabsBackground': '#000000',
    'tab.inactiveBackground': '#000000',
    'editor.findMatchHighlightBackground': '#F3851866',
    'scrollbarSlider.background': '#6FC3DF66',
    'scrollbarSlider.hoverBackground': '#6FC3DFCC',
    'editorOverviewRuler.border': '#7F7F7F4D',
    'editor.lineHighlightBorder': '#00000000',
    'editor.rangeHighlightBackground': '#00000000',
    'editorLineNumber.foreground': '#FFFFFF',
    'editorLineNumber.activeForeground': '#F38518',
    'editorWhitespace.foreground': '#7C7C7C',
    'editorRuler.foreground': '#FFFFFF',
    'editorIndentGuide.background1': '#FFFFFF',
    'editorIndentGuide.activeBackground1': '#FFFFFF',
    'tree.indentGuidesStroke': '#A5A5A5',
    'editor.wordHighlightBackground': '#FFFFFF33',
    'editor.wordHighlightStrongBackground': '#FFFFFF4D',
    'editorBracketMatch.background': '#0064001A',
    'editorCursor.foreground': '#FFFFFF',
    'editor.selectionBackground': '#FFFFFF',
    'editorInlayHint.foreground': '#FFFFFF',
    'editorGhostText.foreground': '#FFFFFF80',
    'editorError.foreground': '#F48771',
    'editorWarning.foreground': '#FFD370',
    'editorInfo.foreground': '#3794FF',
    'gitDecoration.addedResourceForeground': '#A1E3AD',
    'gitDecoration.modifiedResourceForeground': '#E2C08D',
    'gitDecoration.deletedResourceForeground': '#C74E39',
    'gitDecoration.renamedResourceForeground': '#73C991',
    'gitDecoration.ignoredResourceForeground': '#A7A8A9',
    'gitDecoration.conflictingResourceForeground': '#C74E39',
    'terminal.foreground': '#FFFFFF',
    'terminal.ansiBlack': '#000000',
    'terminal.ansiRed': '#CD0000',
    'terminal.ansiGreen': '#00CD00',
    'terminal.ansiYellow': '#CDCD00',
    'terminal.ansiBlue': '#0000EE',
    'terminal.ansiMagenta': '#CD00CD',
    'terminal.ansiCyan': '#00CDCD',
    'terminal.ansiWhite': '#E5E5E5',
    'terminal.ansiBrightBlack': '#7F7F7F',
    'terminal.ansiBrightRed': '#FF0000',
    'terminal.ansiBrightGreen': '#00FF00',
    'terminal.ansiBrightYellow': '#FFFF00',
    'terminal.ansiBrightBlue': '#5C5CFF',
    'terminal.ansiBrightMagenta': '#FF00FF',
    'terminal.ansiBrightCyan': '#00FFFF',
    'terminal.ansiBrightWhite': '#FFFFFF',
  },
  hcLight: {
    foreground: '#292929',
    descriptionForeground: '#292929B3',
    disabledForeground: '#7F7F7F',
    'input.placeholderForeground': '#292929B3',
    'textLink.foreground': '#0F4A85',
    'icon.foreground': '#292929',
    focusBorder: '#006BBD',
    'editorGroup.border': '#0F4A85',
    'editor.background': '#FFFFFF',
    'editor.foreground': '#292929',
    'editorWidget.background': '#FFFFFF',
    'input.background': '#FFFFFF',
    'sideBar.background': '#FFFFFF',
    'list.hoverBackground': '#0F4A851A',
    'list.inactiveSelectionBackground': '#0F4A8533',
    'list.dropBackground': '#0F4A8533',
    'statusBar.background': '#FFFFFF',
    'titleBar.activeBackground': '#FFFFFF',
    'titleBar.inactiveBackground': '#FFFFFF',
    'editorGroupHeader.tabsBackground': '#FFFFFF',
    'tab.inactiveBackground': '#FFFFFF',
    'editor.findMatchHighlightBackground': '#0F4A8533',
    'scrollbarSlider.background': '#0F4A8566',
    'scrollbarSlider.hoverBackground': '#0F4A85CC',
    'editorOverviewRuler.border': '#7F7F7F4D',
    'editor.lineHighlightBorder': '#00000000',
    'editor.rangeHighlightBackground': '#00000000',
    'editorLineNumber.foreground': '#292929',
    'editorLineNumber.activeForeground': '#006BBD',
    'editorWhitespace.foreground': '#CCCCCC',
    'editorRuler.foreground': '#292929',
    'editorIndentGuide.background1': '#292929',
    'editorIndentGuide.activeBackground1': '#292929',
    'tree.indentGuidesStroke': '#A5A5A5',
    'editor.wordHighlightBackground': '#0F4A8526',
    'editor.wordHighlightStrongBackground': '#0F4A8540',
    'editorBracketMatch.background': '#0F4A851A',
    'editorCursor.foreground': '#0F4A85',
    'editor.selectionBackground': '#0F4A85',
    'editorInlayHint.foreground': '#292929',
    'editorGhostText.foreground': '#29292980',
    'editorError.foreground': '#B5200D',
    'editorWarning.foreground': '#895503',
    'editorInfo.foreground': '#1A85FF',
    'gitDecoration.addedResourceForeground': '#374E06',
    'gitDecoration.modifiedResourceForeground': '#895503',
    'gitDecoration.deletedResourceForeground': '#AD0707',
    'gitDecoration.renamedResourceForeground': '#007100',
    'gitDecoration.ignoredResourceForeground': '#8E8E90',
    'gitDecoration.conflictingResourceForeground': '#AD0707',
    'terminal.foreground': '#292929',
    'terminal.ansiBlack': '#292929',
    'terminal.ansiRed': '#CD3131',
    'terminal.ansiGreen': '#136C2F',
    'terminal.ansiYellow': '#949800',
    'terminal.ansiBlue': '#0451A5',
    'terminal.ansiMagenta': '#BC05BC',
    'terminal.ansiCyan': '#0598BC',
    'terminal.ansiWhite': '#555555',
    'terminal.ansiBrightBlack': '#666666',
    'terminal.ansiBrightRed': '#CD3131',
    'terminal.ansiBrightGreen': '#00BC00',
    'terminal.ansiBrightYellow': '#B5BA00',
    'terminal.ansiBrightBlue': '#0451A5',
    'terminal.ansiBrightMagenta': '#BC05BC',
    'terminal.ansiBrightCyan': '#0598BC',
    'terminal.ansiBrightWhite': '#A5A5A5',
  },
};

const ansiNames = ['black', 'red', 'green', 'yellow', 'blue', 'magenta', 'cyan', 'white'];

// Zed wants #RRGGBB or #RRGGBBAA; VSCode themes also use #RGB and #RGBA.
export function normalizeHex(color) {
  let hex = color.replace(/^#/, '');
  if (hex.length === 3 || hex.length === 4) {
    hex = [...hex].map((c) => c + c).join('');
  }
  if (!/^[0-9a-fA-F]{6}([0-9a-fA-F]{2})?$/.test(hex)) {
    throw new Error(`Not a hex color: ${color}`);
  }
  return '#' + hex.toUpperCase();
}

// Replaces any existing alpha channel.
function withAlpha(color, alphaHex) {
  return normalizeHex(color).slice(0, 7) + alphaHex;
}

export function buildTheme(sourceFilename, resolvedThemes) {
  const metadata = themeMetadata[sourceFilename];
  const kind = kindByUiTheme[metadata.uiTheme];
  const colors = resolvedThemes[sourceFilename].colors || {};
  const palette = extractPaletteForTheme(sourceFilename, resolvedThemes);

  // First VSCode key the theme defines, else VSCode's default for the last key.
  const vs = (...keys) => {
    for (const key of keys) {
      if (colors[key]) return normalizeHex(colors[key]);
    }
    const fallback = vscodeDefaults[kind][keys[keys.length - 1]];
    if (!fallback) throw new Error(`No VSCode default for ${keys.at(-1)} (${kind})`);
    return normalizeHex(fallback);
  };

  const editorBackground = vs('editor.background');
  const editorForeground = vs('editor.foreground');
  const border = vs('panel.border', 'sideBar.border', 'editorGroup.border');
  const text = vs('foreground');
  const textMuted = vs('descriptionForeground');
  const textPlaceholder = vs('input.placeholderForeground');
  const textDisabled = vs('disabledForeground');
  const textAccent = vs('textLink.foreground');
  const hover = vs('list.hoverBackground');
  // The active list selection is a saturated blue meant for white text; Zed keeps the normal
  // text color on selected elements, so use the inactive selection instead.
  const selected = vs('list.inactiveSelectionBackground');
  const sideBar = vs('sideBar.background');
  const terminalBackground = vs('terminal.background', 'panel.background', 'editor.background');
  const terminalForeground = vs('terminal.foreground');
  const hint = vs('editorInlayHint.foreground');
  const predictive = vs('editorGhostText.foreground');
  const created = vs('gitDecoration.addedResourceForeground');
  const ignored = vs('gitDecoration.ignoredResourceForeground');

  let selection = vs('editor.selectionBackground');
  // High contrast VSCode themes pair an opaque selection with editor.selectionForeground, which
  // Zed doesn't have; translucency keeps the text readable.
  if (kind === 'hcDark' || kind === 'hcLight') selection = withAlpha(selection, '66');
  const cursor = vs('editorCursor.foreground');

  const status = {
    conflict: vs('gitDecoration.conflictingResourceForeground'),
    created,
    deleted: vs('gitDecoration.deletedResourceForeground'),
    error: vs('editorError.foreground'),
    hidden: ignored,
    hint,
    ignored,
    info: vs('editorInfo.foreground'),
    modified: vs('gitDecoration.modifiedResourceForeground'),
    predictive,
    renamed: vs('gitDecoration.renamedResourceForeground'),
    success: created,
    unreachable: textMuted,
    warning: vs('editorWarning.foreground'),
  };

  const style = {
    background: sideBar,
    border,
    'border.variant': border,
    'border.focused': vs('focusBorder'),
    'border.selected': vs('focusBorder'),
    'border.transparent': '#00000000',
    'border.disabled': border,
    'elevated_surface.background': vs('editorWidget.background'),
    'surface.background': sideBar,
    'element.background': vs('input.background'),
    'element.hover': hover,
    'element.active': selected,
    'element.selected': selected,
    'element.disabled': vs('input.background'),
    'ghost_element.background': '#00000000',
    'ghost_element.hover': hover,
    'ghost_element.active': selected,
    'ghost_element.selected': selected,
    'ghost_element.disabled': '#00000000',
    'drop_target.background': vs('list.dropBackground'),
    text,
    'text.muted': textMuted,
    'text.placeholder': textPlaceholder,
    'text.disabled': textDisabled,
    'text.accent': textAccent,
    icon: vs('icon.foreground'),
    'icon.muted': textMuted,
    'icon.disabled': textDisabled,
    'icon.placeholder': textPlaceholder,
    'icon.accent': textAccent,
    'status_bar.background': vs('statusBar.background'),
    'title_bar.background': vs('titleBar.activeBackground'),
    'title_bar.inactive_background': vs('titleBar.inactiveBackground'),
    'toolbar.background': editorBackground,
    'tab_bar.background': vs('editorGroupHeader.tabsBackground'),
    'tab.inactive_background': vs('tab.inactiveBackground'),
    'tab.active_background': vs('tab.activeBackground', 'editor.background'),
    'search.match_background': vs('editor.findMatchHighlightBackground'),
    'panel.background': sideBar,
    'panel.focused_border': vs('focusBorder'),
    'panel.indent_guide': vs('tree.indentGuidesStroke'),
    'panel.indent_guide_active': vs('editorIndentGuide.activeBackground1'),
    'panel.indent_guide_hover': vs('editorIndentGuide.activeBackground1'),
    'pane.focused_border': '#00000000',
    'pane_group.border': border,
    'scrollbar.thumb.background': vs('scrollbarSlider.background'),
    'scrollbar.thumb.hover_background': vs('scrollbarSlider.hoverBackground'),
    'scrollbar.thumb.border': '#00000000',
    'scrollbar.track.background': '#00000000',
    'scrollbar.track.border': vs('editorOverviewRuler.border'),
    'editor.foreground': editorForeground,
    'editor.background': editorBackground,
    'editor.gutter.background': vs('editorGutter.background', 'editor.background'),
    'editor.subheader.background': vs('editorWidget.background'),
    'editor.active_line.background': vs('editor.lineHighlightBackground', 'editor.lineHighlightBorder'),
    'editor.highlighted_line.background': vs('editor.rangeHighlightBackground'),
    'editor.line_number': vs('editorLineNumber.foreground'),
    'editor.active_line_number': vs('editorLineNumber.activeForeground'),
    'editor.invisible': vs('editorWhitespace.foreground'),
    'editor.wrap_guide': vs('editorRuler.foreground'),
    'editor.active_wrap_guide': vs('editorRuler.foreground'),
    'editor.indent_guide': vs('editorIndentGuide.background1'),
    'editor.indent_guide_active': vs('editorIndentGuide.activeBackground1'),
    'editor.document_highlight.read_background': vs('editor.wordHighlightBackground'),
    'editor.document_highlight.write_background': vs('editor.wordHighlightStrongBackground'),
    'editor.document_highlight.bracket_background': vs('editorBracketMatch.background'),
    'link_text.hover': vs('textLink.activeForeground', 'textLink.foreground'),
    'terminal.background': terminalBackground,
    'terminal.ansi.background': terminalBackground,
    'terminal.foreground': terminalForeground,
    'terminal.bright_foreground': terminalForeground,
    'terminal.dim_foreground': textMuted,
  };

  for (const name of ansiNames) {
    const capitalized = name[0].toUpperCase() + name.slice(1);
    const normal = vs(`terminal.ansi${capitalized}`);
    style[`terminal.ansi.${name}`] = normal;
    style[`terminal.ansi.bright_${name}`] = vs(`terminal.ansiBright${capitalized}`);
    style[`terminal.ansi.dim_${name}`] = withAlpha(normal, 'B3');
  }

  for (const [name, color] of Object.entries(status)) {
    style[name] = color;
    style[`${name}.background`] = withAlpha(color, '1A');
    style[`${name}.border`] = color;
  }

  style.players = [{ cursor, background: cursor, selection }];
  style.syntax = buildSyntax(palette, { editorForeground, hint, predictive });

  return {
    name: metadata.displayName,
    appearance: kind === 'light' || kind === 'hcLight' ? 'light' : 'dark',
    style,
  };
}

// Mirrors token-colors.json with Zed's tree-sitter capture names. Everything else gets the plain
// editor foreground, so Zed's default theme can't add colors back in.
function buildSyntax(palette, { editorForeground, hint, predictive }) {
  const p = (name) => ({ color: normalizeHex(palette[name]) });
  const plain = { color: editorForeground };

  return {
    comment: p('comment'),
    'comment.doc': p('comment'),
    string: p('string'),
    'string.regex': p('string'),
    'string.special': p('string'),
    'string.special.symbol': p('string'),
    'string.escape': p('escape'),
    number: p('constant'),
    boolean: p('constant'),
    constant: p('constant'),
    'property.json_key': p('constant'),
    keyword: p('keyword'),
    operator: p('keyword'),
    preproc: p('keyword'),
    'function.definition': p('entityName'),
    tag: p('entityName'),
    title: p('entityName'),
    'emphasis.strong': { ...plain, font_weight: 700 },
    attribute: plain,
    constructor: plain,
    embedded: plain,
    emphasis: plain,
    enum: plain,
    function: plain,
    label: plain,
    link_text: plain,
    link_uri: plain,
    primary: plain,
    property: plain,
    punctuation: plain,
    'punctuation.bracket': plain,
    'punctuation.delimiter': plain,
    'punctuation.list_marker': plain,
    'punctuation.special': plain,
    'text.literal': plain,
    type: plain,
    variable: plain,
    'variable.special': plain,
    variant: plain,
    hint: { color: hint },
    predictive: { color: predictive },
  };
}
