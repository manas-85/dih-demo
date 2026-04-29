/**
 * Module: Safe Expression Evaluator
 * Recursive-descent parser for arithmetic expressions used by field formula rules (ruleType 7).
 * Supports: +, -, *, /, parentheses, unary minus, decimal literals.
 * No eval(), no Function(), no dynamic code execution.
 */

// ── Types ────────────────────────────────────────────────────

/** Structured error produced when expression evaluation fails */
export interface ExpressionError {
  type: 'variable_null' | 'division_by_zero' | 'parse_error';
  message: string;
}

/** Discriminated union — check `ok` to narrow to value or error branch */
export type ExpressionResult = { ok: true; value: number } | { ok: false; error: ExpressionError };

// ── Tokenizer ────────────────────────────────────────────────

const enum TokenType {
  NUMBER,
  IDENT,
  PLUS,
  MINUS,
  STAR,
  SLASH,
  LPAREN,
  RPAREN,
  EOF,
}

interface Token {
  type: TokenType;
  value: string;
}

/**
 * Converts an expression string into a list of tokens for the parser.
 * On invalid input, returns a single EOF token with an error message — the parser will surface this as a parse_error.
 * @param expr The expression string to tokenize.
 * @returns An array of tokens.
 */
function tokenize(expr: string): Token[] {
  const tokens: Token[] = [];
  let i = 0;

  while (i < expr.length) {
    const ch = expr[i];

    if (ch === ' ' || ch === '\t' || ch === '\n' || ch === '\r') {
      i++;
      continue;
    }

    if (ch === '+') {
      tokens.push({ type: TokenType.PLUS, value: '+' });
      i++;
    } else if (ch === '-') {
      tokens.push({ type: TokenType.MINUS, value: '-' });
      i++;
    } else if (ch === '*') {
      tokens.push({ type: TokenType.STAR, value: '*' });
      i++;
    } else if (ch === '/') {
      tokens.push({ type: TokenType.SLASH, value: '/' });
      i++;
    } else if (ch === '(') {
      tokens.push({ type: TokenType.LPAREN, value: '(' });
      i++;
    } else if (ch === ')') {
      tokens.push({ type: TokenType.RPAREN, value: ')' });
      i++;
    } else if ((ch >= '0' && ch <= '9') || ch === '.') {
      let num = '';
      while (i < expr.length && ((expr[i] >= '0' && expr[i] <= '9') || expr[i] === '.')) {
        num += expr[i];
        i++;
      }
      tokens.push({ type: TokenType.NUMBER, value: num });
    } else if ((ch >= 'a' && ch <= 'z') || (ch >= 'A' && ch <= 'Z') || ch === '_') {
      let ident = '';
      while (
        i < expr.length &&
        ((expr[i] >= 'a' && expr[i] <= 'z') || (expr[i] >= 'A' && expr[i] <= 'Z') || (expr[i] >= '0' && expr[i] <= '9') || expr[i] === '_')
      ) {
        ident += expr[i];
        i++;
      }
      tokens.push({ type: TokenType.IDENT, value: ident });
    } else {
      // Encode the error in an EOF token — the parser will surface it as a parse_error
      return [{ type: TokenType.EOF, value: `Unexpected character: ${ch}` }];
    }
  }

  tokens.push({ type: TokenType.EOF, value: '' });
  return tokens;
}

// ── Parser ───────────────────────────────────────────────────
// Grammar:
//   expr    -> term (('+' | '-') term)*
//   term    -> unary (('*' | '/') unary)*
//   unary   -> ('-' unary) | primary
//   primary -> NUMBER | IDENT | '(' expr ')'

/**
 * Evaluates a math expression string with named variable substitution.
 * Returns a discriminated union: `{ ok: true, value }` or `{ ok: false, error }`.
 *
 * @param expression - Formula string, e.g. "quantity * unitPrice"
 * @param variables - Map of variable names to numeric values (null = not available)
 */
export function evaluateExpression(expression: string, variables: Record<string, number | null>): ExpressionResult {
  if (!expression || !expression.trim()) {
    return { ok: false, error: { type: 'parse_error', message: 'Empty expression' } };
  }

  const tokens = tokenize(expression);
  let pos = 0;

  function peek(): Token {
    return tokens[pos] || { type: TokenType.EOF, value: '' };
  }

  function advance(): Token {
    const t = tokens[pos];
    pos++;
    return t;
  }

  /**
   * Parses an expression: a sequence of terms separated by '+' or '-'.
   * @returns The result of the parsed expression.
   */
  function parseExpr(): ExpressionResult {
    let left = parseTerm();
    if (!left.ok) return left;

    while (peek().type === TokenType.PLUS || peek().type === TokenType.MINUS) {
      const op = advance();
      const right = parseTerm();
      if (!right.ok) return right;

      if (op.type === TokenType.PLUS) {
        left = { ok: true, value: left.value + right.value };
      } else {
        left = { ok: true, value: left.value - right.value };
      }
    }

    return left;
  }

  /**
   * Parses a term: a sequence of unary expressions separated by '*' or '/'.
   * @returns The result of the parsed term.
   */
  function parseTerm(): ExpressionResult {
    let left = parseUnary();
    if (!left.ok) return left;

    while (peek().type === TokenType.STAR || peek().type === TokenType.SLASH) {
      const op = advance();
      const right = parseUnary();
      if (!right.ok) return right;

      if (op.type === TokenType.STAR) {
        left = { ok: true, value: left.value * right.value };
      } else {
        if (right.value === 0) {
          return { ok: false, error: { type: 'division_by_zero', message: 'Division by zero' } };
        }
        left = { ok: true, value: left.value / right.value };
      }
    }

    return left;
  }

  function parseUnary(): ExpressionResult {
    if (peek().type === TokenType.MINUS) {
      advance();
      const operand = parseUnary();
      if (!operand.ok) return operand;
      return { ok: true, value: -operand.value };
    }
    return parsePrimary();
  }

  /**
   * Parses a primary expression: a number, a variable, or a parenthesized sub-expression.
   * For variables, checks existence and non-null value in the provided `variables` map.
   * @returns
   */
  function parsePrimary(): ExpressionResult {
    const token = peek();

    if (token.type === TokenType.NUMBER) {
      advance();
      const num = Number(token.value);
      if (isNaN(num)) {
        return { ok: false, error: { type: 'parse_error', message: `Invalid number: ${token.value}` } };
      }
      return { ok: true, value: num };
    }

    if (token.type === TokenType.IDENT) {
      advance();
      const name = token.value;
      // Two-tier check: distinguish "field not in the form" from "field present but empty"
      if (!(name in variables)) {
        return { ok: false, error: { type: 'variable_null', message: `Unknown variable: ${name}` } };
      }
      const val = variables[name];
      if (val === null || val === undefined) {
        return { ok: false, error: { type: 'variable_null', message: `Variable "${name}" has no value` } };
      }
      return { ok: true, value: val };
    }

    if (token.type === TokenType.LPAREN) {
      advance();
      const inner = parseExpr();
      if (!inner.ok) return inner;
      if (peek().type !== TokenType.RPAREN) {
        return { ok: false, error: { type: 'parse_error', message: 'Expected closing parenthesis' } };
      }
      advance();
      return inner;
    }

    return { ok: false, error: { type: 'parse_error', message: `Unexpected token: ${token.value || 'EOF'}` } };
  }

  const result = parseExpr();
  if (!result.ok) return result;

  // Reject extraneous tokens after a valid expression
  if (peek().type !== TokenType.EOF) {
    return { ok: false, error: { type: 'parse_error', message: `Unexpected token after expression: ${peek().value}` } };
  }

  return result;
}
