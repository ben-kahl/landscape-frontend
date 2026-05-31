import type { GraphSummary } from "@/api/models";

type GraphCanvasProps = {
  graph: GraphSummary;
};

export function GraphCanvas({ graph }: GraphCanvasProps) {
  return (
    <div className="grid gap-4 lg:grid-cols-[1fr_280px]">
      <div
        aria-label="Graph canvas"
        className="flex min-h-80 items-center justify-center rounded-lg border bg-muted/30 text-sm text-muted-foreground"
      >
        Cosmograph canvas boundary: {graph.nodes.length} nodes,{" "}
        {graph.edges.length} edges
      </div>
      <aside className="rounded-lg border p-4">
        <h2 className="font-semibold">Inspectable graph data</h2>
        <ul className="mt-3 space-y-2 text-sm">
          {graph.nodes.map((node) => (
            <li key={node.id}>
              {node.label} ({node.type}) degree {node.degree}
            </li>
          ))}
        </ul>
      </aside>
    </div>
  );
}
