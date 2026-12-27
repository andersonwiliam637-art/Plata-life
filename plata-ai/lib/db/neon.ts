/* eslint-disable @typescript-eslint/no-explicit-any -- Neon's Proxy transaction boundary uses an internal query-promise shape; casts stay localized to this adapter. */
import { neon } from '@neondatabase/serverless';

type SqlClient = ReturnType<typeof getSql>;
type RlsScope = {
  appUserId?: string;
  authSubject?: string;
  serviceRole?: boolean;
};

/**
 * Every application query runs in a short Neon HTTP transaction that sets
 * transaction-local RLS context. This is required because the runtime role
 * is deliberately NOBYPASSRLS and Neon HTTP connections are stateless.
 */
export function withRlsScope(base: SqlClient, scope: RlsScope): SqlClient {
  let buildingExplicitTransaction = false;

  const contextStatement = () => base`
    SELECT
      set_config('app.plata_life_user_id', ${scope.appUserId ?? ''}, true),
      set_config('app.plata_life_auth_subject', ${scope.authSubject ?? ''}, true),
      set_config('app.plata_life_service_role', ${scope.serviceRole ? 'true' : 'false'}, true)
  `;

  return new Proxy(base, {
    apply(target, thisArg, args) {
      const query = Reflect.apply(target, target, args);
      if (buildingExplicitTransaction) return query;

      const transaction = Reflect.get(target, 'transaction', target);
      return transaction.call(target, [contextStatement(), query]).then((results: unknown[]) => results[1] as any);
    },
    get(target, property, receiver) {
      if (property === 'transaction') {
        // Neon builds the query promises while evaluating the array argument.
        // Let those tagged templates remain raw, then prepend one scoped SET.
        buildingExplicitTransaction = true;
        return (queries: any[], ...options: any[]) => {
          buildingExplicitTransaction = false;
          const transaction = Reflect.get(target, 'transaction', target) as any;
          return transaction.call(target, [contextStatement(), ...queries], ...options)
            .then((results: any[]) => results.slice(1));
        };
      }

      const value = Reflect.get(target, property, receiver);
      return typeof value === 'function' ? value.bind(target) : value;
    },
  }) as SqlClient;
}

export function withServiceRlsScope(base: SqlClient): SqlClient {
  return withRlsScope(base, { serviceRole: true });
}

/** Neon is the application-data database. Never expose DATABASE_URL to the browser. */
export function getSql() {
  const url = process.env.DATABASE_URL;
  if (!url) throw new Error('DATABASE_URL no está configurada. Añade la cadena de conexión de Neon en .env.local.');
  return neon(url);
}
