import { INITIAL_PRODUCTS } from "@/lib/products";
import type { OrderRecord, Product } from "@/types";

/**
 * In-memory demo store used ONLY when Supabase env vars are not configured.
 * Allows end-to-end local testing of the storefront, cart, demo checkout,
 * newsletter, contact form, and admin preview without pretending live DB persistence.
 */
interface DemoDatabase {
  products: Product[];
  orders: OrderRecord[];
  subscribers: { email: string; source: string; createdAt: string }[];
  messages: {
    id: string;
    name: string;
    email: string;
    subject: string;
    message: string;
    createdAt: string;
  }[];
}

const globalForDemo = globalThis as unknown as { __vyoraDemoDb?: DemoDatabase };

function createSeedDatabase(): DemoDatabase {
  return {
    products: structuredClone(INITIAL_PRODUCTS),
    orders: [
      {
        id: "demo-ord-1001",
        orderNumber: "VYR-2026-1001",
        customerEmail: "aarav.demo@example.com",
        customerName: "Aarav Mehta (Sample)",
        status: "delivered",
        paymentStatus: "demo_paid",
        paymentProvider: "demo",
        subtotalInr: 1499,
        shippingInr: 0,
        totalInr: 1499,
        items: [
          {
            key: "vyora-citrus-blast:pack-12",
            productId: "vyora-citrus-blast",
            slug: "citrus-blast",
            name: "VYORA Citrus Blast",
            packId: "pack-12",
            packLabel: "12-Can Case",
            cansPerPack: 12,
            unitPriceInr: 1499,
            quantity: 1,
            themePrimary: "#C8FF2E",
            themeSecondary: "#00D67D",
            themeSurface: "#09170D",
          },
        ],
        shippingAddress: {
          fullName: "Aarav Mehta (Sample)",
          email: "aarav.demo@example.com",
          phone: "+91 98200 00001",
          line1: "14 Pali Hill Road",
          city: "Mumbai",
          state: "Maharashtra",
          postalCode: "400050",
        },
        createdAt: "2026-12-14T09:15:00.000Z",
      },
      {
        id: "demo-ord-1002",
        orderNumber: "VYR-2026-1002",
        customerEmail: "diya.demo@example.com",
        customerName: "Diya Kapoor (Sample)",
        status: "shipped",
        paymentStatus: "demo_paid",
        paymentProvider: "demo",
        subtotalInr: 1178,
        shippingInr: 0,
        totalInr: 1178,
        items: [
          {
            key: "vyora-berry-rush:pack-4",
            productId: "vyora-berry-rush",
            slug: "berry-rush",
            name: "VYORA Berry Rush",
            packId: "pack-4",
            packLabel: "4-Can Starter",
            cansPerPack: 4,
            unitPriceInr: 589,
            quantity: 2,
            themePrimary: "#FF2E88",
            themeSecondary: "#8C3DFF",
            themeSurface: "#180619",
          },
        ],
        shippingAddress: {
          fullName: "Diya Kapoor (Sample)",
          email: "diya.demo@example.com",
          phone: "+91 98111 00002",
          line1: "88 Indiranagar 100 Feet Road",
          city: "Bengaluru",
          state: "Karnataka",
          postalCode: "560038",
        },
        createdAt: "2026-12-17T14:30:00.000Z",
      },
    ],
    subscribers: [],
    messages: [],
  };
}

export function getDemoDb(): DemoDatabase {
  if (!globalForDemo.__vyoraDemoDb) {
    globalForDemo.__vyoraDemoDb = createSeedDatabase();
  }
  return globalForDemo.__vyoraDemoDb;
}
