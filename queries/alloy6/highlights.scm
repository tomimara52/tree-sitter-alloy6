; Keywords
(abstract) @keyword
(var) @keyword
"sig" @keyword
"extends" @keyword
"in" @keyword

; Modifiers / multiplicities
(multiplicity) @keyword.modifier

; Built-in literals and constants
((constant) @number (#match? @number "^-?[0-9]+$"))
((constant) @constant.builtin (#match? @constant.builtin "^(none|univ|iden)$"))

; Type-like names
(sig_definition names: (name_list (identifier) @type.definition))
(qualified_name (identifier) @type)

; Field names
(field_declaration (name_list (identifier) @property))

; Operators / delimiters
"+" @operator
":" @punctuation.delimiter
"," @punctuation.delimiter
"{" @punctuation.bracket
"}" @punctuation.bracket

; Generic identifiers that are not otherwise captured
(identifier) @variable
