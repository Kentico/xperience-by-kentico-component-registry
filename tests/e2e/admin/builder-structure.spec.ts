import { test } from "@playwright/test";
import {
  BuilderStructurePage,
  builderStructureTargets,
  type BuilderStructureTarget,
} from "./builderStructurePage";

test.describe("builder structure tab", () => {
  for (const target of Object.keys(
    builderStructureTargets,
  ) as BuilderStructureTarget[]) {
    test(`renders the ${target} structure`, async ({ page }) => {
      const structure = new BuilderStructurePage(page);

      await structure.goto(target);
      await structure.expectStructure(target);
    });
  }
});
