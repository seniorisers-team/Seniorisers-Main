import { PrismaClient } from "@prisma/client";

// Create the client on first use, not at import time. `next build` imports
// every API route while collecting page data; constructing PrismaClient there
// can fail on the build machine and abort the whole build.
const globalForPrisma = globalThis;

function getClient() {
  if (!globalForPrisma.__prisma) {
    globalForPrisma.__prisma = new PrismaClient();
  }
  return globalForPrisma.__prisma;
}

/** @type {PrismaClient} */
const prisma = new Proxy(
  {},
  {
    get(_target, prop) {
      const client = getClient();
      const value = client[prop];
      return typeof value === "function" ? value.bind(client) : value;
    },
  }
);

export default prisma;
