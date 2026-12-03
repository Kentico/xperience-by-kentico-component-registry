import { expect, test } from "@playwright/test";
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

  // Issue #24: expanding an Admin UI form component's usage returned 500
  test("shows an Admin UI form component's usage", async ({ page }) => {
    const registry = new ComponentRegistryPage(page);

    await registry.goto("adminFormComponents");
    await registry.expectView("adminFormComponents");
    const usageResponse = registry.waitForPageCommand(
      "GetAdminFormComponentUsage",
    );
    await registry.openUsage("Kentico.Administration.Checkbox");

    expect((await usageResponse).status()).toBe(200);
  });
});
