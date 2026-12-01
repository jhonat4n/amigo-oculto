import { describe, expect, it } from "vitest";
import { createAssignments } from "@/lib/draw/sattolo";

describe("Sattolo", () => {
  it.each([3, 4, 5, 10, 25, 50])("gera um ciclo válido para n=%i", (size) => {
    for (let run = 0; run < 100; run += 1) {
      const ids = Array.from({ length: size }, (_, index) => index);
      const assignments = createAssignments(ids);
      const recipients = new Map(assignments.map(({ giver, recipient }) => [giver, recipient]));

      expect(assignments).toHaveLength(size);
      expect(new Set(assignments.map(({ giver }) => giver)).size).toBe(size);
      expect(new Set(assignments.map(({ recipient }) => recipient)).size).toBe(size);
      for (const [giver, recipient] of recipients) expect(recipient).not.toBe(giver);

      const visited = new Set<number>();
      let current = 0;
      for (let step = 0; step < size; step += 1) {
        visited.add(current);
        current = recipients.get(current)!;
      }
      expect(visited.size).toBe(size);
      expect(current).toBe(0);
    }
  });

  it("rejeita uma lista pequena demais", () => {
    expect(() => createAssignments(["único"])).toThrow();
  });
});
