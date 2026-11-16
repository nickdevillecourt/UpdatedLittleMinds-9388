import { z } from "zod";
import { ORPCError } from "@orpc/server";
import { createGateway, generateText } from "ai";
import { base } from "../__core/app";
import { fernInstructions, fernRedirect, needsRedirect, scrubPersonal } from "../agent/fern-policy";

const env = process.env as Record<string, string | undefined>;
const gateway = createGateway({ baseURL: env.AI_GATEWAY_BASE_URL, apiKey: env.AI_GATEWAY_API_KEY });
// Anonymous, in-memory spend/abuse guard. No questions or child identities are retained.
let daily = { day: "", count: 0 },
  hourly = { hour: "", count: 0 };
const sessions = new Map<string, { count: number; time: number }>();
export const fern = {
  help: base
    .input(
      z.object({
        consent: z.literal(true),
        session: z.string().uuid(),
        stage: z.number().int().min(1).max(3),
        section: z.string().min(1).max(120),
        context: z.string().max(5000),
        question: z.string().trim().min(1).max(1200),
      }),
    )
    .handler(async ({ input, context }) => {
      const origin = context.headers.get("origin");
      const host = context.headers.get("host");
      if (origin) {
        const allowed = process.env.WEBSITE_URL ? new URL(process.env.WEBSITE_URL).origin : "";
        if (origin !== allowed && new URL(origin).host !== host)
          throw new ORPCError("FORBIDDEN", { message: "Use Fern from this learning app." });
      }
      if (needsRedirect(input.question)) return { text: fernRedirect, source: "safety" as const };
      const date = new Date().toISOString();
      if (daily.day !== date.slice(0, 10)) daily = { day: date.slice(0, 10), count: 0 };
      if (hourly.hour !== date.slice(0, 13)) hourly = { hour: date.slice(0, 13), count: 0 };
      const previous = sessions.get(input.session);
      if (
        daily.count >= 150 ||
        hourly.count >= 40 ||
        (previous && Date.now() - previous.time < 15000)
      )
        throw new ORPCError("TOO_MANY_REQUESTS", {
          message:
            "Fern is taking a little rest. Try again later, or use read-aloud and the activity hints.",
        });
      daily.count++;
      hourly.count++;
      sessions.set(input.session, { count: (previous?.count ?? 0) + 1, time: Date.now() });
      if (sessions.size > 5000) sessions.clear();
      if (!env.AI_GATEWAY_API_KEY || !env.AI_GATEWAY_BASE_URL)
        throw new ORPCError("SERVICE_UNAVAILABLE", {
          message:
            "Online help is not configured. Read-aloud and the learning activities still work.",
        });
      try {
        const result = await generateText({
          model: gateway("openai/gpt-5.4-mini"),
          system: fernInstructions,
          maxOutputTokens: 600,
          maxRetries: 0,
          abortSignal: AbortSignal.timeout(30000),
          prompt: JSON.stringify({
            stage: input.stage,
            section: input.section,
            activityContext: scrubPersonal(input.context),
            childQuestion: scrubPersonal(input.question),
          }),
        });
        const text = result.text.trim();
        if (!text) throw new Error("Empty response");
        return {
          text: needsRedirect(text)
            ? fernRedirect
            : text.replace(/https?:\/\/\S+/gi, "[link removed]").slice(0, 4000),
          source: "ai" as const,
        };
      } catch (error) {
        const status =
          error && typeof error === "object" && "statusCode" in error
            ? error.statusCode
            : undefined;
        if (status === 402)
          throw new ORPCError("SERVICE_UNAVAILABLE", {
            message:
              "Online Fern help needs a paid Runable plan for this app. Ask a grown-up to check the app plan. Read-aloud, word practice and learning activities still work.",
          });
        throw new ORPCError("SERVICE_UNAVAILABLE", {
          message:
            "Fern could not reach online help. Please try later. Your writing and learning are still here.",
        });
      }
    }),
};
