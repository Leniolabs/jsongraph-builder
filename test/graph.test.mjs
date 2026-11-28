import assert from "node:assert/strict";
import { after, before, test } from "node:test";
import { createServer } from "vite";

let getGraphFromFlow;
let nodeToFlowNode;
let server;

before(async () => {
  server = await createServer({
    appType: "custom",
    configFile: false,
    logLevel: "silent",
    server: { middlewareMode: true },
  });
  ({ getGraphFromFlow, nodeToFlowNode } = await server.ssrLoadModule(
    "/src/utils/graph.ts"
  ));
});

after(async () => {
  await server?.close();
});

test("graph serialization preserves the catalog id of flow nodes", () => {
  const node = nodeToFlowNode(
    "flow-node-1",
    { x: 0, y: 0 },
    {
      id: "http_webhook_trigger",
      title: "HTTP Webhook Trigger",
      description: "Starts a flow from a webhook.",
      type: "trigger",
    }
  );

  const graph = getGraphFromFlow([node], []);

  assert.deepEqual(graph.nodes, [
    { id: "flow-node-1", nodeId: "http_webhook_trigger" },
  ]);
});