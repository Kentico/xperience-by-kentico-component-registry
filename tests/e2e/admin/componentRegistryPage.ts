import { expect, type Page, type Response } from "@playwright/test";
import { adminBaseUrl } from "../shared/config";

// The Component Registry admin application registered by
// src/Kentico.Xperience.Labs.ComponentRegistry.Admin (ComponentRegistryApplicationPage.cs and
// its child pages; React templates in Client/src/component-viewer).
const applicationSlug = "component-registry";

// Child page paths and the card title each one renders
export const registryViews = {
  pageBuilderWidgets: {
    path: "page-builder/widgets",
    title: "Widget Components",
  },
  emailBuilderWidgets: {
    path: "email-builder/widgets",
    title: "Email Widget Components",
  },
  formBuilderComponents: {
    path: "form-builder/components",
    title: "Form Component Types",
  },
  automationTriggers: {
    path: "automation-builder/triggers",
    title: "Automation Triggers",
  },
  adminFormComponents: {
    path: "form-components",
    title: "Form Components",
  },
} as const;

export type RegistryView = keyof typeof registryViews;

export class ComponentRegistryPage {
  constructor(private readonly page: Page) {}

  async goto(view: RegistryView): Promise<void> {
    await this.page.goto(
      `${adminBaseUrl}/${applicationSlug}/${registryViews[view].path}`,
    );
  }

  // The view's card title renders once the React template has loaded its data
  async expectView(view: RegistryView): Promise<void> {
    const { title } = registryViews[view];
    // CardTitle renders an h3; the breadcrumb and side navigation repeat some titles
    await expect(
      this.page.getByRole("heading", { level: 3, name: title, exact: true }),
    ).toBeVisible({ timeout: 30_000 });
  }

  // Filters the list to one component and expands its usage details
  async openUsage(identifier: string): Promise<void> {
    await this.page
      .getByPlaceholder("Filter by identifier...")
      .fill(identifier);
    const row = this.page
      .locator("tbody tr")
      .filter({ hasText: identifier })
      .first();
    await row.getByRole("button").first().click();
  }

  // Resolves with the response of the next admin page command with this name
  waitForPageCommand(commandName: string): Promise<Response> {
    return this.page.waitForResponse(
      (response) =>
        response.request().method() === "POST" &&
        (response.request().postData() ?? "").includes(commandName),
      { timeout: 30_000 },
    );
  }

  // Form Builder usage lists each form with a link to it in the Forms application
  async openFirstFormUsage(): Promise<void> {
    const link = this.page
      .getByRole("link", { name: "Open form in Form Builder" })
      .first();
    await expect(link).toBeVisible({ timeout: 30_000 });
    await link.click();
  }

  // Forms application URLs carry the form's workspace ID (Xperience 31.11+)
  async expectFormsApplication(): Promise<void> {
    await expect(this.page).toHaveURL(/\/admin\/forms\/\d+\//i);
  }
}
