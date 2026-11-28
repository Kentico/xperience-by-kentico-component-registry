import { test } from "@playwright/test";
import {
  ComponentRegistryPage,
  type RegistryView,
} from "../admin/componentRegistryPage";
import {
  BuilderStructurePage,
  type BuilderStructureTarget,
} from "../admin/builderStructurePage";
import { capture } from "../shared/screenshot";

// README screenshots of this repository's administration UI, starting signed in. Drive pages
// through the page objects the tests use.
const views: { view: RegistryView; name: string }[] = [
  { view: "pageBuilderWidgets", name: "component-registry-admin-page-builder" },
  {
    view: "emailBuilderWidgets",
    name: "component-registry-admin-email-builder",
  },
  {
    view: "formBuilderComponents",
    name: "component-registry-admin-form-builder",
  },
  {
    view: "automationTriggers",
    name: "component-registry-admin-automation-builder",
  },
  {
    view: "adminFormComponents",
    name: "component-registry-admin-ui-form-components",
  },
];

for (const { view, name } of views) {
  test(name, async ({ page }) => {
    const registry = new ComponentRegistryPage(page);

    await registry.goto(view);
    await registry.expectView(view);

    await capture(page, name, { fullHeight: 1600 });
  });
}

// "Structure (Labs)" tab of a Page Builder web page and an Email Builder email
const structures: { target: BuilderStructureTarget; name: string }[] = [
  {
    target: "webPage",
    name: "component-registry-admin-web-page-builder-structure",
  },
  {
    target: "email",
    name: "component-registry-admin-email-builder-structure",
  },
];

for (const { target, name } of structures) {
  test(name, async ({ page }) => {
    const structure = new BuilderStructurePage(page);

    await structure.goto(target);
    await structure.expectStructure(target);

    await capture(page, name, { fullHeight: 1600 });
  });
}
