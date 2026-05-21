const PREC = {
  // Formulas
  iff: 1,
  implies: 2,
  or: 3,
  and: 4,
  compare: 5,

  // Relational expressions
  override: 6, // ++
  union: 7, // + and -
  intersect: 8, // &
  product: 9, // ->
  join: 10, // .
  call: 11, // [...]
  unary: 12,
};

module.exports = grammar({
  name: "alloy6",

  word: $ => $.identifier,

  extras: $ => [
    /\s/,
    $.line_comment,
    $.block_comment,
  ],

  rules: {
    source_file: $ => repeat($._definition),

    _definition: $ => choice(
      $.module_declaration,
      $.open_declaration,
      $.sig_definition,
      $.fact_definition,
      $.pred_definition,
      $.fun_definition,
      $.assert_definition,
      $.command,
    ),

    sig_definition: $ => seq(
      optional($.var),
      optional($.abstract),
      optional($.multiplicity),
      "sig",
      field("names", $.name_list),
      optional(choice($.sig_extends, $.sig_in)),
      "{",
      field("fields", optional($.field_list)),
      "}",
      optional($.block),
    ),

    abstract: _ => "abstract",
    var: _ => "var",

    name_list: $ => $._name_list,
    _name_list: $ => choice(
      $.identifier,
      seq($.identifier, ",", $._name_list),
    ),

    sig_extends: $ => seq(
      "extends",
      field("extends", $.qualified_name),
    ),

    sig_in: $ => seq(
      "in",
      field("in_list", $.sig_in_list),
    ),

    sig_in_list: $ => seq(
      $.qualified_name,
      optional(repeat(seq("+", $.qualified_name))),
    ),

    field_list: $ => $._field_list,
    _field_list: $ => seq(
      choice(
        $.field_declaration,
        seq($.field_declaration, ",", $._field_list),
      ),
      optional(","),
    ),

    field_declaration: $ => seq(
      optional($.var),
      optional("disj"),
      $.name_list,
      ":",
      optional("disj"),
      $.type_expression,
    ),

    // --- Declarations ---

    module_declaration: $ => seq(
      "module",
      field("name", $.qualified_name),
    ),

    open_declaration: $ => seq(
      "open",
      field("module", $.qualified_name),
      optional(seq(
        "as",
        field("alias", $.identifier),
      )),
    ),

    fact_definition: $ => seq(
      "fact",
      optional(field("name", $.identifier)),
      $.block,
    ),

    pred_definition: $ => seq(
      "pred",
      field("name", $.identifier),
      optional($.param_list),
      $.block,
    ),

    fun_definition: $ => seq(
      "fun",
      field("name", $.identifier),
      optional($.param_list),
      optional(seq(
        ":",
        field("return", $.type_expression),
      )),
      choice(
        $.block,
        // Function bodies can also be a single expression in braces.
        seq("{", field("body", $.rel_expression), "}"),
      ),
    ),

    assert_definition: $ => seq(
      "assert",
      field("name", $.identifier),
      $.block,
    ),

    command: $ => seq(
      choice("run", "check"),
      field("target", $.identifier),
      optional(seq(
        "for",
        field("scope", $.number),
      )),
    ),

    param_list: $ => seq(
      "[",
      optional($.decl_list),
      "]",
    ),

    decl_list: $ => seq(
      $.decl,
      repeat(seq(",", $.decl)),
      optional(","),
    ),

    decl: $ => seq(
      optional("disj"),
      field("names", $.name_list),
      ":",
      field("type", $.type_expression),
    ),

    // --- Types ---

    // Type contexts in Alloy allow multiplicity prefixes as part of
    // expressions (e.g. `A -> one B`). Keep a dedicated expression grammar for
    // types to avoid ambiguity with formula-level `some/no/one/lone`.
    type_expression: $ => $.type_rel_expression,

    type_rel_expression: $ => choice(
      $.type_rel_primary,
      $.type_rel_unary_expression,
      $.type_rel_binary_expression,
      $.type_join_expression,
      $.type_apply_expression,
    ),

    type_rel_primary: $ => choice(
      $.constant,
      $.identifier,
      $.number,
      seq("(", $.type_rel_expression, ")"),
    ),

    type_rel_unary_expression: $ => prec(PREC.unary, choice(
      seq(choice("~", "^", "*"), $.type_rel_expression),
      seq(
        field("multiplicity", choice("set", "some", "lone", "one")),
        field("expr", $.type_rel_expression),
      ),
    )),

    type_rel_binary_expression: $ => choice(
      prec.left(PREC.override, seq($.type_rel_expression, "++", $.type_rel_expression)),
      prec.left(PREC.union, seq($.type_rel_expression, choice("+", "-"), $.type_rel_expression)),
      prec.left(PREC.intersect, seq($.type_rel_expression, "&", $.type_rel_expression)),
      prec.left(PREC.product, seq($.type_rel_expression, "->", $.type_rel_expression)),
    ),

    type_join_expression: $ => prec.left(PREC.join, seq(
      $.type_rel_expression,
      ".",
      $.identifier,
    )),

    type_apply_expression: $ => prec.left(PREC.call, seq(
      field("function", $.type_rel_expression),
      "[",
      optional($.argument_list),
      "]",
    )),

    // --- Formulas ---

    block: $ => seq(
      "{",
      repeat($.formula),
      "}",
    ),

    formula: $ => choice(
      $.quantified_formula,
      $.conditional_formula,
      $.binary_formula,
      $.not_formula,
      $.paren_formula,
      $.comparison_formula,
      $.multiplicity_formula,
      // Predicate/function calls can appear as formulas.
      $.apply_expression,
    ),

    paren_formula: $ => seq("(", $.formula, ")"),

    not_formula: $ => prec(PREC.unary, seq("!", $.formula)),

    quantified_formula: $ => seq(
      field("quantifier", choice("all", "some", "no", "lone", "one")),
      field("decls", $.decl_list),
      "|",
      field("body", $.formula),
    ),

    multiplicity_formula: $ => prec(PREC.unary, seq(
      field("op", choice("some", "no", "lone", "one")),
      field("expr", $.rel_expression),
    )),

    conditional_formula: $ => prec.right(PREC.implies, seq(
      field("condition", $.formula),
      "implies",
      field("then", $.formula),
      "else",
      field("else", $.formula),
    )),

    binary_formula: $ => choice(
      prec.left(PREC.and, seq($.formula, "and", $.formula)),
      prec.left(PREC.or, seq($.formula, "or", $.formula)),
      prec.right(PREC.implies, seq($.formula, "implies", $.formula)),
      prec.left(PREC.iff, seq($.formula, "iff", $.formula)),
    ),

    comparison_formula: $ => prec.left(PREC.compare, seq(
      $.rel_expression,
      field("op", choice("=", "!=" , "in", "!in")),
      $.rel_expression,
    )),

    // --- Relational expressions ---

    rel_expression: $ => choice(
      $.rel_primary,
      $.rel_unary_expression,
      $.rel_binary_expression,
      $.join_expression,
      $.apply_expression,
    ),

    rel_primary: $ => choice(
      $.constant,
      $.identifier,
      $.number,
      $.parenthesized_rel_expression,
    ),

    parenthesized_rel_expression: $ => seq("(", $.rel_expression, ")"),

    rel_unary_expression: $ => prec(PREC.unary, seq(
      choice("~", "^", "*"),
      $.rel_expression,
    )),

    rel_binary_expression: $ => choice(
      prec.left(PREC.override, seq($.rel_expression, "++", $.rel_expression)),
      prec.left(PREC.union, seq($.rel_expression, choice("+", "-"), $.rel_expression)),
      prec.left(PREC.intersect, seq($.rel_expression, "&", $.rel_expression)),
      prec.left(PREC.product, seq($.rel_expression, "->", $.rel_expression)),
    ),

    join_expression: $ => prec.left(PREC.join, seq(
      $.rel_expression,
      ".",
      $.identifier,
    )),

    apply_expression: $ => prec.left(PREC.call, seq(
      field("function", $.rel_expression),
      "[",
      optional($.argument_list),
      "]",
    )),

    argument_list: $ => seq(
      $.rel_expression,
      repeat(seq(",", $.rel_expression)),
      optional(","),
    ),

    constant: _ => choice(
      "none",
      "univ",
      "iden",
    ),

    number: _ => choice(
      /[0-9]+/,
      seq("-", /[0-9]+/),
    ),

    multiplicity: _ => choice(
      "one",
      "lone",
      "some",
      "set",
    ),

    qualified_name: $ => seq(
      $.identifier,
      repeat(choice(
        seq("/", $.identifier),
        seq(".", $.identifier),
      )),
    ),

    line_comment: _ => token(seq("//", /[^\n]*/)),
    block_comment: _ => token(seq(
      "/*",
      /[^*]*\*+([^/*][^*]*\*+)*/,
      "*/",
    )),

    identifier: _ => token(prec(-1, /[a-zA-Z][a-zA-Z0-9_"]*/)),
  },

  conflicts: $ => [
    [$._field_list],
    // Without type info, a call/index expression can be both a formula and a
    // relational expression; allow GLR here.
    [$.formula, $.rel_expression],
  ],
});
