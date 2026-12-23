import { track } from "@vercel/analytics";
import type { PostHog } from "posthog-js";

const TOKEN = process.env.NEXT_PUBLIC_POSTHOG_PROJECT_TOKEN;
const HOST = process.env.NEXT_PUBLIC_POSTHOG_HOST;

let client: Promise<PostHog | null> | null = null;

/** Loads PostHog in its own chunk so it never blocks the page. Without keys, only Vercel Analytics runs. */
export function startAnalytics() {
  if (client) return;
  if (!TOKEN || !HOST) {
    if (process.env.NODE_ENV === "development") {
      const missing = TOKEN ? "NEXT_PUBLIC_POSTHOG_HOST" : "NEXT_PUBLIC_POSTHOG_PROJECT_TOKEN";
      console.warn(`${missing} variable required by PostHog is missing or un-configured, this causes events to be silently missed. This error stops appearing once ${missing} is configured`);
    }
    return;
  }
  client = import("posthog-js")
    .then(({ default: posthog }) => {
      posthog.init(TOKEN, {
        api_host: HOST,
        defaults: "2026-08-30",
        // The PostHog project is shared with another site and records sessions there. This site does not.
        disable_session_recording: true,
        // Tags every event, including the first pageview, so the two sites can be told apart.
        before_send: (event) => {
          if (event) event.properties.site = "slashskills";
          return event;
        },
      });
      return posthog;
    })
    .catch(() => null);
}

/** Sends one product event to Vercel Analytics and PostHog. */
export function trackEvent(name: string, properties: Record<string, string>) {
  track(name, properties);
  void client?.then((posthog) => posthog?.capture(name, properties));
}
