export function formatCurrency(value: number): string {
  const safeValue = Number.isFinite(value) ? value : 0;
  return `${safeValue.toLocaleString("ja-JP", {
    minimumFractionDigits: 0,
    maximumFractionDigits: 0,
  })} 円`;
}

export function formatNumberInput(value: number | null): string {
  return value === null || !Number.isFinite(value) ? "" : String(value);
}

export function formatPercent(value: number): string {
  const safeValue = Number.isFinite(value) ? value : 0;
  return `${(safeValue * 100).toLocaleString("ja-JP", {
    maximumFractionDigits: 2,
  })}%`;
}

export function parseNumberInput(value: string): number | null {
  if (value.trim() === "") {
    return null;
  }
  const parsed = Number(value);
  return Number.isFinite(parsed) ? parsed : null;
}

export type AmountInputParseResult =
  | { kind: "empty"; value: null }
  | { kind: "valid"; value: number }
  | { kind: "invalid"; value: null };

export function parseAmountInput(value: string): AmountInputParseResult {
  const normalized = value.replaceAll(",", "").trim();
  if (normalized === "") {
    return { kind: "empty", value: null };
  }
  if (!/^[\d+\-*/().\s]+$/.test(normalized)) {
    return { kind: "invalid", value: null };
  }

  const parser = new AmountExpressionParser(normalized);
  const parsed = parser.parseExpression();
  if (
    parsed === null ||
    !Number.isFinite(parsed) ||
    !parser.isComplete()
  ) {
    return { kind: "invalid", value: null };
  }

  return { kind: "valid", value: parsed };
}

export function amountInputMatchesValue(
  text: string,
  value: number | null,
): boolean {
  const parsed = parseAmountInput(text);
  if (parsed.kind === "empty") {
    return value === null;
  }
  if (parsed.kind === "invalid" || value === null || !Number.isFinite(value)) {
    return false;
  }
  return Math.abs(parsed.value - value) < Number.EPSILON;
}

export function parseRequiredNumber(value: string): number {
  const parsed = Number(value);
  return Number.isFinite(parsed) ? parsed : 0;
}

class AmountExpressionParser {
  private index = 0;

  constructor(private readonly source: string) {}

  parseExpression(): number | null {
    let value = this.parseTerm();
    if (value === null) {
      return null;
    }

    while (true) {
      this.skipWhitespace();
      const operator = this.peek();
      if (operator !== "+" && operator !== "-") {
        return value;
      }
      this.index += 1;
      const next = this.parseTerm();
      if (next === null) {
        return null;
      }
      value = operator === "+" ? value + next : value - next;
    }
  }

  isComplete(): boolean {
    this.skipWhitespace();
    return this.index === this.source.length;
  }

  private parseTerm(): number | null {
    let value = this.parseFactor();
    if (value === null) {
      return null;
    }

    while (true) {
      this.skipWhitespace();
      const operator = this.peek();
      if (operator !== "*" && operator !== "/") {
        return value;
      }
      this.index += 1;
      const next = this.parseFactor();
      if (next === null || (operator === "/" && next === 0)) {
        return null;
      }
      value = operator === "*" ? value * next : value / next;
    }
  }

  private parseFactor(): number | null {
    this.skipWhitespace();
    const current = this.peek();
    if (current === "+" || current === "-") {
      this.index += 1;
      const value = this.parseFactor();
      if (value === null) {
        return null;
      }
      return current === "-" ? -value : value;
    }
    if (current === "(") {
      this.index += 1;
      const value = this.parseExpression();
      this.skipWhitespace();
      if (value === null || this.peek() !== ")") {
        return null;
      }
      this.index += 1;
      return value;
    }
    return this.parseNumber();
  }

  private parseNumber(): number | null {
    this.skipWhitespace();
    const start = this.index;
    while (/[\d.]/.test(this.peek())) {
      this.index += 1;
    }
    if (start === this.index) {
      return null;
    }
    const parsed = Number(this.source.slice(start, this.index));
    return Number.isFinite(parsed) ? parsed : null;
  }

  private peek(): string {
    return this.source[this.index] ?? "";
  }

  private skipWhitespace(): void {
    while (/\s/.test(this.peek())) {
      this.index += 1;
    }
  }
}
