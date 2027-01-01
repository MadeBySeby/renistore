import { reserveTerminal } from "../storage";
import { check } from "./model";
import { retryable, type Repair, type Ticket } from "./purchases";

// This is an allowlisted recovery policy. No arbitrary code, screen text,
// URLs, verification, payment interactions or selectors can reach the model.
export async function diagnose(ticket: Ticket): Promise<Repair> {
  check(retryable(ticket) && Date.now() - ticket.at < 86400000, 409);
  check(process.env.MAJA_OPENAI_API_KEY, 503);
  check((await reserveTerminal()) >= 0, 429);
  const choices: Repair[] = ["slow", "reload", "manual"];
  const r = await fetch("https://api.openai.com/v1/responses", {
    method: "POST",
    cache: "no-store",
    redirect: "error",
    signal: AbortSignal.timeout(12000),
    headers: {
      "Content-Type": "application/json",
      Authorization: "Bearer " + process.env.MAJA_OPENAI_API_KEY,
    },
    body: JSON.stringify({
      model: "gpt-5.4-mini",
      store: false,
      reasoning: { effort: "none" },
      max_output_tokens: 70,
      instructions:
        "Select one safe recovery for a product page before any checkout action. network = failed page load, reload once. timeout = missing page elements, slow allows one longer load. layout = watch title found but cannot verify an unambiguous control pair or variant selector, manual. When uncertain choose manual.",
      input: JSON.stringify({ failure: ticket.status }),
      text: {
        format: {
          type: "json_schema",
          name: "recovery",
          strict: true,
          schema: {
            type: "object",
            additionalProperties: false,
            required: ["action"],
            properties: { action: { type: "string", enum: choices } },
          },
        },
      },
    }),
  });
  check(r.ok, 502);
  const v = await r.json();
  const raw = v.output
    ?.find((x: { type: string }) => x.type === "message")
    ?.content?.find((x: { type: string }) => x.type === "output_text")?.text;
  check(v.status === "completed" && typeof raw === "string", 502);
  const { action } = JSON.parse(raw);
  check(choices.includes(action), 502);
  if (ticket.status === "layout") return "manual";
  return action;
}
