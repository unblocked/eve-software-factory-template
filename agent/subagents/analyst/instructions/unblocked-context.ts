import { defineDynamic, defineInstructions } from "eve/instructions";
import {
  formatContextInstruction,
  unblockedContext,
} from "../../../lib/unblocked-context.js";

// Contract: docs/unblocked-context.md#deterministic-analyst-baseline

export default defineDynamic({
  events: {
    "session.started": async (_event, ctx) => {
      const packet = await unblockedContext.loadBaseline(
        ctx.session.auth.current
      );
      if (packet.status !== "available") {
        return null;
      }
      return defineInstructions({
        content: formatContextInstruction(packet),
        role: "user",
      });
    },
  },
});
