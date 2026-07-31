import postgres from "postgres";

type SqlClient = ReturnType<typeof postgres>;

const globalForDatabase = globalThis as typeof globalThis & {
  __foresightDesignResearchSql?: SqlClient;
};

function databaseUrl() {
  const value =
    process.env.DATABASE_URL ??
    process.env.POSTGRES_URL ??
    process.env.NEON_DATABASE_URL;
  if (!value) {
    throw new Error(
      "数据库尚未配置。请在 Vercel 项目中连接 Neon，并设置 DATABASE_URL。",
    );
  }
  return value;
}

export function getSql() {
  if (!globalForDatabase.__foresightDesignResearchSql) {
    globalForDatabase.__foresightDesignResearchSql = postgres(databaseUrl(), {
      max: 1,
      prepare: false,
      idle_timeout: 20,
      connect_timeout: 15,
    });
  }
  return globalForDatabase.__foresightDesignResearchSql;
}
