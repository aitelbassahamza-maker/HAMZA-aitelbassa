/** Tagged template: values always travel as bound parameters, never inside the SQL text. */
export type Sql = <Row = Record<string, unknown>>(text: TemplateStringsArray, ...values: unknown[]) => Promise<Row[]>;

export interface Database {
  transaction<T>(work: (sql: Sql) => Promise<T>): Promise<T>;
}

type Run = (text: string, params: unknown[]) => Promise<{ rows: unknown[] }>;

export function makeSql(run: Run): Sql {
  return async <Row>(text: TemplateStringsArray, ...values: unknown[]) => {
    const query = text.reduce((acc, part, i) => acc + part + (i < values.length ? `$${i + 1}` : ''), '');
    return (await run(query, values)).rows as Row[];
  };
}
