import type { ThemeRegistration } from "shiki/core";

const color = (name: string) => `var(--color-syntax-${name})`;

const syntax = {
  background: color("background"),
  foreground: color("foreground"),
  comment: color("comment"),
  punctuation: color("punctuation"),
  keyword: color("keyword"),
  function: color("function"),
  constant: color("constant"),
  string: color("string"),
  regex: color("regex"),
  inserted: color("inserted"),
  deleted: color("deleted"),
  changed: color("changed"),
};

const rule = (scope: string[], foreground: string, fontStyle?: string) => ({
  scope,
  settings: fontStyle ? { foreground, fontStyle } : { foreground },
});

const chizlDark: ThemeRegistration = {
  name: "chizl-dark",
  type: "dark",
  colors: {
    "editor.background": syntax.background,
    "editor.foreground": syntax.foreground,
  },
  tokenColors: [
    rule(["comment", "punctuation.definition.comment"], syntax.comment),
    rule(
      ["keyword", "storage", "keyword.operator", "keyword.control"],
      syntax.keyword,
    ),
    rule(["string", "punctuation.definition.string"], syntax.string),
    rule(["string.regexp", "constant.character.escape"], syntax.regex),
    rule(
      [
        "constant.numeric",
        "constant.language",
        "constant.other",
        "support.constant",
        "variable.other.constant",
      ],
      syntax.constant,
    ),
    rule(
      ["entity.name.function", "support.function", "meta.function-call"],
      syntax.function,
    ),
    rule(
      [
        "entity.name.type",
        "entity.name.class",
        "support.type",
        "support.class",
        "entity.other.inherited-class",
      ],
      syntax.function,
    ),
    rule(
      [
        "variable.other.property",
        "support.type.property-name",
        "meta.object-literal.key",
      ],
      syntax.constant,
    ),
    rule(["variable.parameter"], syntax.foreground),
    rule(["entity.name.tag", "support.class.component"], syntax.constant),
    rule(["entity.other.attribute-name"], syntax.function),
    rule(["punctuation", "meta.brace"], syntax.punctuation),
    rule(["markup.heading", "entity.name.section"], syntax.keyword, "bold"),
    rule(["markup.bold"], syntax.foreground, "bold"),
    rule(["markup.italic"], syntax.foreground, "italic"),
    rule(["markup.underline.link", "markup.inline.raw"], syntax.constant),
    rule(["markup.inserted"], syntax.inserted),
    rule(["markup.deleted", "invalid"], syntax.deleted),
    rule(["markup.changed"], syntax.changed),
  ],
};

export default chizlDark;
