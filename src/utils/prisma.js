import { PrismaClient } from "@prisma/client";

// Clients are created on first use, not at import time: `next build` imports
// every API route while collecting page data.
const globalForPrisma = globalThis;

function getBaseClient() {
  if (!globalForPrisma.__prismaBase) {
    globalForPrisma.__prismaBase = new PrismaClient();
  }
  return globalForPrisma.__prismaBase;
}

// The default client never returns Userauth.password, wherever a user record
// appears in a result (direct queries, include, select). API routes send these
// results to the browser, so the password must not be in them.
function getSafeClient() {
  if (!globalForPrisma.__prismaSafe) {
    globalForPrisma.__prismaSafe = getBaseClient().$extends({
      result: {
        userauth: {
          password: {
            needs: {},
            compute() {
              return undefined;
            },
          },
        },
      },
    });
  }
  return globalForPrisma.__prismaSafe;
}

function lazy(getClient) {
  return new Proxy(
    {},
    {
      get(_target, prop) {
        const client = getClient();
        const value = client[prop];
        return typeof value === "function" ? value.bind(client) : value;
      },
    }
  );
}

/** @type {PrismaClient} */
const prisma = lazy(getSafeClient);

/**
 * Unfiltered client that can read Userauth.password. Use it only where the
 * password must be checked (login), and never return its results as-is.
 * @type {PrismaClient}
 */
export const prismaWithPassword = lazy(getBaseClient);

export default prisma;
