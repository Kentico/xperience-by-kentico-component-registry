import { expect, type Page } from "@playwright/test";
import { adminBaseUrl } from "../shared/config";

// The "Structure (Labs)" tab this repository adds to web pages and emails
// (src/Kentico.Xperience.Labs.ComponentRegistry.Admin: WebPageBuilderStructurePage.cs,
// EmailBuilderStructurePage.cs; React template Client/src/component-viewer/BuilderStructureTemplate.tsx).
// Channel, page, and email ids depend on the database, so pages are opened through the UI by the
// names in the CI repository.
const tabName = "Structure (Labs)";
const tabSlug = "builder-structure";

// Content from the CI repository (examples/DancingGoat/App_Data/CIRepository) the tests open
export const builderStructureTargets = {
  webPage: {
    channel: "Dancing Goat Pages",
    item: "Home",
    builder: "Page Builder",
    template: "DancingGoat.HomePage",
    widget: "DancingGoat.LandingPage.HeroImage",
  },
  email: {
    channel: "Dancing Goat Emails",
    item: "Dancing Goat Regular (Email Builder)",
    builder: "Email Builder",
    template: "DancingGoat.DancingGoatEmailBuilderTemplate",
    widget: "DancingGoat.DancingGoatTextWidget",
  },
} as const;

export type BuilderStructureTarget = keyof typeof builderStructureTargets;

export class BuilderStructurePage {
  constructor(private readonly page: Page) {}

  // Opens the channel from the left navigation, the page (content tree) or email (list), then the tab
  async goto(target: BuilderStructureTarget): Promise<void> {
    const { channel, item } = builderStructureTargets[target];

    await this.page.goto(adminBaseUrl);
    await this.page
      .getByRole("link", { name: channel, exact: true })
      .first()
      .click();

    const itemLink =
      target === "webPage"
        ? this.page.locator('a[href*="/webpages-"]').getByText(item, {
            exact: true,
          })
        : this.page.locator('a[href*="/list/"]').filter({ hasText: item });
    await itemLink.first().click({ timeout: 30_000 });

    await this.page
      .getByRole("link", { name: tabName, exact: true })
      .click({ timeout: 30_000 });
    await expect(this.page).toHaveURL(new RegExp(`/${tabSlug}$`));
  }

  // The card renders the builder's configuration as nested boxes: template, then widgets
  async expectStructure(target: BuilderStructureTarget): Promise<void> {
    const { builder, template, widget } = builderStructureTargets[target];

    await expect(
      this.page.getByRole("heading", {
        level: 3,
        name: "Builder structure",
        exact: true,
      }),
    ).toBeVisible({ timeout: 30_000 });
    await expect(
      this.page.getByText(`${builder} configuration of the latest version`),
    ).toBeVisible();
    await expect(
      this.page.getByText(template, { exact: true }).first(),
    ).toBeVisible();
    await expect(
      this.page.getByText(widget, { exact: true }).first(),
    ).toBeVisible();
  }
}
