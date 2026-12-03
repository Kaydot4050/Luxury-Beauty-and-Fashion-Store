import {
  boolean,
  index,
  integer,
  pgTable,
  serial,
  text,
  timestamp,
  unique,
  uniqueIndex,
} from "drizzle-orm/pg-core";

export const categoriesTable = pgTable(
  "store_categories",
  {
    id: serial("id").primaryKey(),
    slug: text("slug").notNull().unique(),
    name: text("name").notNull(),
    description: text("description"),
    imageUrl: text("image_url"),
    createdAt: timestamp("created_at", { withTimezone: true })
      .notNull()
      .defaultNow(),
  },
  (table) => [uniqueIndex("store_categories_slug_idx").on(table.slug)],
);

export const productsTable = pgTable(
  "store_products",
  {
    id: serial("id").primaryKey(),
    categoryId: integer("category_id")
      .notNull()
      .references(() => categoriesTable.id, { onDelete: "restrict" }),
    slug: text("slug").notNull().unique(),
    name: text("name").notNull(),
    description: text("description").notNull().default(""),
    details: text("details").notNull().default(""),
    ingredients: text("ingredients"),
    pricePesewas: integer("price_pesewas").notNull(),
    compareAtPricePesewas: integer("compare_at_price_pesewas"),
    images: text("images").array().notNull().default([]),
    colors: text("colors").array().notNull().default([]),
    sizes: text("sizes").array().notNull().default([]),
    stock: integer("stock").notNull().default(0),
    badge: text("badge"),
    isNewArrival: boolean("is_new_arrival").notNull().default(false),
    isBestSeller: boolean("is_best_seller").notNull().default(false),
    isTrending: boolean("is_trending").notNull().default(false),
    active: boolean("active").notNull().default(true),
    createdAt: timestamp("created_at", { withTimezone: true })
      .notNull()
      .defaultNow(),
    updatedAt: timestamp("updated_at", { withTimezone: true })
      .notNull()
      .defaultNow(),
  },
  (table) => [
    uniqueIndex("store_products_slug_idx").on(table.slug),
    index("store_products_category_active_idx").on(table.categoryId, table.active),
  ],
);

export const productVariantsTable = pgTable(
  "store_product_variants",
  {
    id: serial("id").primaryKey(),
    productId: integer("product_id")
      .notNull()
      .references(() => productsTable.id, { onDelete: "cascade" }),
    sku: text("sku").notNull().unique(),
    color: text("color"),
    size: text("size"),
    stock: integer("stock").notNull().default(0),
    priceDeltaPesewas: integer("price_delta_pesewas").notNull().default(0),
  },
  (table) => [index("store_variants_product_idx").on(table.productId)],
);

export const customersTable = pgTable(
  "store_customers",
  {
    id: serial("id").primaryKey(),
    clerkUserId: text("clerk_user_id").notNull().unique(),
    name: text("name").notNull(),
    email: text("email").notNull(),
    phone: text("phone"),
    createdAt: timestamp("created_at", { withTimezone: true })
      .notNull()
      .defaultNow(),
    updatedAt: timestamp("updated_at", { withTimezone: true })
      .notNull()
      .defaultNow(),
  },
  (table) => [
    uniqueIndex("store_customers_clerk_user_idx").on(table.clerkUserId),
    index("store_customers_email_idx").on(table.email),
  ],
);

export const wishlistTable = pgTable(
  "store_wishlist",
  {
    id: serial("id").primaryKey(),
    clerkUserId: text("clerk_user_id").notNull(),
    productId: integer("product_id")
      .notNull()
      .references(() => productsTable.id, { onDelete: "cascade" }),
    createdAt: timestamp("created_at", { withTimezone: true })
      .notNull()
      .defaultNow(),
  },
  (table) => [
    unique("store_wishlist_user_product_unique").on(
      table.clerkUserId,
      table.productId,
    ),
    index("store_wishlist_user_idx").on(table.clerkUserId),
  ],
);

export const reviewsTable = pgTable(
  "store_reviews",
  {
    id: serial("id").primaryKey(),
    productId: integer("product_id")
      .notNull()
      .references(() => productsTable.id, { onDelete: "cascade" }),
    clerkUserId: text("clerk_user_id"),
    customerName: text("customer_name").notNull(),
    rating: integer("rating").notNull(),
    body: text("body").notNull(),
    status: text("status").notNull().default("pending"),
    createdAt: timestamp("created_at", { withTimezone: true })
      .notNull()
      .defaultNow(),
  },
  (table) => [
    index("store_reviews_product_status_idx").on(table.productId, table.status),
  ],
);

export const newsletterSubscribersTable = pgTable("store_newsletter_subscribers", {
  id: serial("id").primaryKey(),
  email: text("email").notNull().unique(),
  subscribedAt: timestamp("subscribed_at", { withTimezone: true })
    .notNull()
    .defaultNow(),
});

export const deliveryZonesTable = pgTable(
  "store_delivery_zones",
  {
    id: serial("id").primaryKey(),
    region: text("region").notNull().unique(),
    feePesewas: integer("fee_pesewas").notNull().default(0),
    active: boolean("active").notNull().default(false),
    createdAt: timestamp("created_at", { withTimezone: true })
      .notNull()
      .defaultNow(),
    updatedAt: timestamp("updated_at", { withTimezone: true })
      .notNull()
      .defaultNow(),
  },
  (table) => [uniqueIndex("store_delivery_zones_region_idx").on(table.region)],
);

export const discountCodesTable = pgTable(
  "store_discount_codes",
  {
    id: serial("id").primaryKey(),
    code: text("code").notNull().unique(),
    kind: text("kind").notNull(),
    value: integer("value").notNull(),
    active: boolean("active").notNull().default(true),
    startsAt: timestamp("starts_at", { withTimezone: true }),
    endsAt: timestamp("ends_at", { withTimezone: true }),
    createdAt: timestamp("created_at", { withTimezone: true })
      .notNull()
      .defaultNow(),
  },
  (table) => [uniqueIndex("store_discount_codes_code_idx").on(table.code)],
);

export const bannersTable = pgTable("store_banners", {
  id: serial("id").primaryKey(),
  eyebrow: text("eyebrow").notNull(),
  title: text("title").notNull(),
  subtitle: text("subtitle").notNull(),
  imageUrl: text("image_url").notNull(),
  ctaLabel: text("cta_label").notNull(),
  ctaHref: text("cta_href").notNull(),
  active: boolean("active").notNull().default(true),
  createdAt: timestamp("created_at", { withTimezone: true })
    .notNull()
    .defaultNow(),
});

export const ordersTable = pgTable(
  "store_orders",
  {
    id: serial("id").primaryKey(),
    orderNumber: text("order_number").notNull().unique(),
    clerkUserId: text("clerk_user_id"),
    firstName: text("first_name").notNull(),
    lastName: text("last_name").notNull(),
    email: text("email").notNull(),
    phone: text("phone").notNull(),
    region: text("region").notNull(),
    city: text("city").notNull(),
    streetAddress: text("street_address").notNull(),
    landmark: text("landmark"),
    subtotalPesewas: integer("subtotal_pesewas").notNull(),
    discountPesewas: integer("discount_pesewas").notNull().default(0),
    deliveryFeePesewas: integer("delivery_fee_pesewas").notNull().default(0),
    totalPesewas: integer("total_pesewas").notNull(),
    discountCode: text("discount_code"),
    paymentStatus: text("payment_status").notNull().default("pending"),
    status: text("status").notNull().default("pending"),
    createdAt: timestamp("created_at", { withTimezone: true })
      .notNull()
      .defaultNow(),
    updatedAt: timestamp("updated_at", { withTimezone: true })
      .notNull()
      .defaultNow(),
  },
  (table) => [
    uniqueIndex("store_orders_number_idx").on(table.orderNumber),
    index("store_orders_user_idx").on(table.clerkUserId),
    index("store_orders_created_at_idx").on(table.createdAt),
  ],
);

export const orderItemsTable = pgTable(
  "store_order_items",
  {
    id: serial("id").primaryKey(),
    orderId: integer("order_id")
      .notNull()
      .references(() => ordersTable.id, { onDelete: "cascade" }),
    productId: integer("product_id").references(() => productsTable.id, {
      onDelete: "set null",
    }),
    variantId: integer("variant_id").references(() => productVariantsTable.id, {
      onDelete: "set null",
    }),
    productName: text("product_name").notNull(),
    productSlug: text("product_slug").notNull(),
    imageUrl: text("image_url").notNull(),
    unitPricePesewas: integer("unit_price_pesewas").notNull(),
    quantity: integer("quantity").notNull(),
  },
  (table) => [index("store_order_items_order_idx").on(table.orderId)],
);
