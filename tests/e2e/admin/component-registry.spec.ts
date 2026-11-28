import { test } from "@playwright/test";
import {
  ComponentRegistryPage,
  registryViews,
  type RegistryView,
} from "./componentRegistryPage";

test.describe("component registry", () => {
  for (const view of Object.keys(registryViews) as RegistryView[]) {
    test(`renders the ${view} view`, async ({ page }) => {
      const registry = new ComponentRegistryPage(page);

      await registry.goto(view);
      await registry.expectView(view);
    });
  }

  test("links a Form Builder component's usage to the form", async ({
    page,
  }) => {
    const registry = new ComponentRegistryPage(page);

    await registry.goto("formBuilderComponents");
    await registry.expectView("formBuilderComponents");
    // DancingGoat's forms in the CI repository use the text input
    await registry.openUsage("Kentico.TextInput");
    await registry.openFirstFormUsage();

    await registry.expectFormsApplication();
  });
});
