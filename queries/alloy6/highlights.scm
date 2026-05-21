; Keywords
(abstract) @keyword
(var) @keyword
"sig" @keyword
"extends" @keyword
"in" @keyword
"module" @keyword
"open" @keyword
"as" @keyword
"fact" @keyword
"pred" @keyword
"fun" @keyword
"assert" @keyword
"check" @keyword
"run" @keyword
"for" @keyword
"all" @keyword
"some" @keyword
"no" @keyword
"lone" @keyword
"one" @keyword
"set" @keyword
"implies" @keyword
"else" @keyword
"and" @keyword
"or" @keyword
"iff" @keyword
"disj" @keyword

; Modifiers / multiplicities
(multiplicity) @keyword.modifier

; Named declarations
(module_declaration name: (qualified_name) @module)
(open_declaration module: (qualified_name) @module)
(open_declaration alias: (identifier) @namespace)

(pred_definition name: (identifier) @function)
(fun_definition name: (identifier) @function)
(assert_definition name: (identifier) @type)
(command target: (identifier) @function)

; Built-in literals and constants
((constant) @constant.builtin (#match? @constant.builtin "^(none|univ|iden)$"))
(number) @number

; Type-like names
(sig_definition names: (name_list (identifier) @type.definition))
(qualified_name (identifier) @type)

; Field names
(field_declaration (name_list (identifier) @property))
(decl names: (name_list (identifier) @variable.parameter))

; Operators / delimiters
"->" @operator
"++" @operator
"&" @operator
"+" @operator
"-" @operator
"~" @operator
"^" @operator
"*" @operator
"!" @operator
"=" @operator
"!=" @operator
"!in" @operator
"." @punctuation.delimiter
"|" @punctuation.delimiter
":" @punctuation.delimiter
"," @punctuation.delimiter
"[" @punctuation.bracket
"]" @punctuation.bracket
"(" @punctuation.bracket
")" @punctuation.bracket
"{" @punctuation.bracket
"}" @punctuation.bracket

; Generic identifiers that are not otherwise captured
(identifier) @variable

; Comments
(line_comment) @comment
(block_comment) @comment
