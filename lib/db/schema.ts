import type { InferSelectModel } from "drizzle-orm";
import {
  boolean,
  foreignKey,
  json,
  jsonb,
  pgTable,
  primaryKey,
  text,
  timestamp,
  uuid,
  varchar,
} from "drizzle-orm/pg-core";
import type { AppUsage } from "../usage";

export const user = pgTable("User", {
  id: uuid("id").primaryKey().notNull().defaultRandom(),
  email: varchar("email", { length: 64 }).notNull(),
  password: varchar("password", { length: 64 }),
});

export type User = InferSelectModel<typeof user>;

export const chat = pgTable("Chat", {
  id: uuid("id").primaryKey().notNull().defaultRandom(),
  createdAt: timestamp("createdAt").notNull(),
  title: text("title").notNull(),
  userId: uuid("userId")
    .notNull()
    .references(() => user.id),
  visibility: varchar("visibility", { enum: ["public", "private"] })
    .notNull()
    .default("private"),
  lastContext: jsonb("lastContext").$type<AppUsage | null>(),
});

export type Chat = InferSelectModel<typeof chat>;

// DEPRECATED: The following schema is deprecated and will be removed in the future.
// Read the migration guide at https://chat-sdk.dev/docs/migration-guides/message-parts
export const messageDeprecated = pgTable("Message", {
  id: uuid("id").primaryKey().notNull().defaultRandom(),
  chatId: uuid("chatId")
    .notNull()
    .references(() => chat.id),
  role: varchar("role").notNull(),
  content: json("content").notNull(),
  createdAt: timestamp("createdAt").notNull(),
});

export type MessageDeprecated = InferSelectModel<typeof messageDeprecated>;

export const message = pgTable("Message_v2", {
  id: uuid("id").primaryKey().notNull().defaultRandom(),
  chatId: uuid("chatId")
    .notNull()
    .references(() => chat.id),
  role: varchar("role").notNull(),
  parts: json("parts").notNull(),
  attachments: json("attachments").notNull(),
  createdAt: timestamp("createdAt").notNull(),
});

export type DBMessage = InferSelectModel<typeof message>;

// DEPRECATED: The following schema is deprecated and will be removed in the future.
// Read the migration guide at https://chat-sdk.dev/docs/migration-guides/message-parts
export const voteDeprecated = pgTable(
  "Vote",
  {
    chatId: uuid("chatId")
      .notNull()
      .references(() => chat.id),
    messageId: uuid("messageId")
      .notNull()
      .references(() => messageDeprecated.id),
    isUpvoted: boolean("isUpvoted").notNull(),
  },
  (table) => {
    return {
      pk: primaryKey({ columns: [table.chatId, table.messageId] }),
    };
  }
);

export type VoteDeprecated = InferSelectModel<typeof voteDeprecated>;

export const vote = pgTable(
  "Vote_v2",
  {
    chatId: uuid("chatId")
      .notNull()
      .references(() => chat.id),
    messageId: uuid("messageId")
      .notNull()
      .references(() => message.id),
    isUpvoted: boolean("isUpvoted").notNull(),
  },
  (table) => {
    return {
      pk: primaryKey({ columns: [table.chatId, table.messageId] }),
    };
  }
);

export type Vote = InferSelectModel<typeof vote>;

export const document = pgTable(
  "Document",
  {
    id: uuid("id").notNull().defaultRandom(),
    createdAt: timestamp("createdAt").notNull(),
    title: text("title").notNull(),
    content: text("content"),
    kind: varchar("text", { enum: ["text", "code", "image", "sheet"] })
      .notNull()
      .default("text"),
    userId: uuid("userId")
      .notNull()
      .references(() => user.id),
  },
  (table) => {
    return {
      pk: primaryKey({ columns: [table.id, table.createdAt] }),
    };
  }
);

export type Document = InferSelectModel<typeof document>;

export const suggestion = pgTable(
  "Suggestion",
  {
    id: uuid("id").notNull().defaultRandom(),
    documentId: uuid("documentId").notNull(),
    documentCreatedAt: timestamp("documentCreatedAt").notNull(),
    originalText: text("originalText").notNull(),
    suggestedText: text("suggestedText").notNull(),
    description: text("description"),
    isResolved: boolean("isResolved").notNull().default(false),
    userId: uuid("userId")
      .notNull()
      .references(() => user.id),
    createdAt: timestamp("createdAt").notNull(),
  },
  (table) => ({
    pk: primaryKey({ columns: [table.id] }),
    documentRef: foreignKey({
      columns: [table.documentId, table.documentCreatedAt],
      foreignColumns: [document.id, document.createdAt],
    }),
  })
);

export type Suggestion = InferSelectModel<typeof suggestion>;

export const stream = pgTable(
  "Stream",
  {
    id: uuid("id").notNull().defaultRandom(),
    chatId: uuid("chatId").notNull(),
    createdAt: timestamp("createdAt").notNull(),
  },
  (table) => ({
    pk: primaryKey({ columns: [table.id] }),
    chatRef: foreignKey({
      columns: [table.chatId],
      foreignColumns: [chat.id],
    }),
  })
);

export type Stream = InferSelectModel<typeof stream>;

// Earning Platform Tables
export const task = pgTable("Task", {
  id: uuid("id").primaryKey().notNull().defaultRandom(),
  title: text("title").notNull(),
  description: text("description").notNull(),
  category: varchar("category", {
    enum: ["survey", "video", "click", "freelance", "affiliate", "skill"],
  }).notNull(),
  reward: varchar("reward", { length: 20 }).notNull(), // Amount in cents/points
  difficulty: varchar("difficulty", { enum: ["easy", "medium", "hard"] })
    .notNull()
    .default("easy"),
  estimatedTime: varchar("estimatedTime", { length: 50 }), // e.g., "5 minutes"
  isActive: boolean("isActive").notNull().default(true),
  maxCompletions: varchar("maxCompletions", { length: 20 }), // null = unlimited
  externalUrl: text("externalUrl"),
  createdAt: timestamp("createdAt").notNull().defaultNow(),
  updatedAt: timestamp("updatedAt").notNull().defaultNow(),
});

export type Task = InferSelectModel<typeof task>;

export const userTask = pgTable(
  "UserTask",
  {
    id: uuid("id").notNull().defaultRandom(),
    userId: uuid("userId")
      .notNull()
      .references(() => user.id),
    taskId: uuid("taskId")
      .notNull()
      .references(() => task.id),
    status: varchar("status", {
      enum: ["pending", "in_progress", "completed", "rejected"],
    })
      .notNull()
      .default("pending"),
    startedAt: timestamp("startedAt"),
    completedAt: timestamp("completedAt"),
    earnedAmount: varchar("earnedAmount", { length: 20 }), // Amount earned
    proofUrl: text("proofUrl"), // Screenshot or proof of completion
    notes: text("notes"),
    createdAt: timestamp("createdAt").notNull().defaultNow(),
  },
  (table) => ({
    pk: primaryKey({ columns: [table.id] }),
  })
);

export type UserTask = InferSelectModel<typeof userTask>;

export const earning = pgTable("Earning", {
  id: uuid("id").primaryKey().notNull().defaultRandom(),
  userId: uuid("userId")
    .notNull()
    .references(() => user.id),
  amount: varchar("amount", { length: 20 }).notNull(), // Amount in cents
  type: varchar("type", {
    enum: ["task", "referral", "bonus", "withdrawal"],
  }).notNull(),
  description: text("description").notNull(),
  referenceId: uuid("referenceId"), // Links to task, referral, etc.
  status: varchar("status", { enum: ["pending", "completed", "cancelled"] })
    .notNull()
    .default("completed"),
  createdAt: timestamp("createdAt").notNull().defaultNow(),
});

export type Earning = InferSelectModel<typeof earning>;

export const referral = pgTable("Referral", {
  id: uuid("id").primaryKey().notNull().defaultRandom(),
  referrerId: uuid("referrerId")
    .notNull()
    .references(() => user.id),
  referredUserId: uuid("referredUserId").references(() => user.id),
  referralCode: varchar("referralCode", { length: 50 }).notNull().unique(),
  status: varchar("status", {
    enum: ["pending", "active", "completed"],
  })
    .notNull()
    .default("pending"),
  rewardAmount: varchar("rewardAmount", { length: 20 }), // Reward for referrer
  clickCount: varchar("clickCount", { length: 20 }).notNull().default("0"),
  createdAt: timestamp("createdAt").notNull().defaultNow(),
  completedAt: timestamp("completedAt"),
});

export type Referral = InferSelectModel<typeof referral>;

export const withdrawal = pgTable("Withdrawal", {
  id: uuid("id").primaryKey().notNull().defaultRandom(),
  userId: uuid("userId")
    .notNull()
    .references(() => user.id),
  amount: varchar("amount", { length: 20 }).notNull(),
  method: varchar("method", {
    enum: ["paypal", "bank", "crypto", "gift_card"],
  }).notNull(),
  accountDetails: text("accountDetails").notNull(), // Encrypted payment details
  status: varchar("status", {
    enum: ["pending", "processing", "completed", "rejected"],
  })
    .notNull()
    .default("pending"),
  notes: text("notes"),
  processedAt: timestamp("processedAt"),
  createdAt: timestamp("createdAt").notNull().defaultNow(),
});

export type Withdrawal = InferSelectModel<typeof withdrawal>;
