import { PrismaClient } from '../../prisma/generated/client';

export const getTenantClient = (schema: string) => {
  return new PrismaClient({
    datasources: {
      db: {
        url: `${process.env.DATABASE_URL}?schema=${schema}`,
      },
    },
  });
};
