import { serve } from "https://deno.land/std@0.168.0/http/server.ts";

serve(async (req) => {
  try {
    const f = new Function('return 1 + 1;');
    return new Response(`Result: ${f()}`);
  } catch (e) {
    return new Response(`Error: ${e.message}`);
  }
});
