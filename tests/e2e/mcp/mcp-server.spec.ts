import { test as base, expect } from "@playwright/test";
import { McpClient, toolPayload } from "./mcpClient";

// The Component Registry MCP server that DancingGoat hosts at /mcp (Development and CI environments only),
// called over MCP Streamable HTTP. Identifiers come from DancingGoat code:
// Components/ComponentIdentifiers.cs and Components/Widgets/*ViewComponent.cs.

const toolNames = [
  "component_registry_list_definitions",
  "component_registry_get_usage",
  "component_registry_get_page_batch_usage",
  "component_registry_get_web_page_url",
];

const heroImageWidget = "DancingGoat.LandingPage.HeroImage";
const testimonialWidget = "DancingGoat.General.TestimonialWidget";
const singleColumnSection = "DancingGoat.SingleColumnSection";

interface DefinitionList {
  builder: string;
  componentType: string;
  items: { identifier: string; componentType: string; builder: string }[];
}

interface Usage {
  componentIdentifier: string;
  totalPagesUsing: number;
  pages: { webPageItemId: number; pageName: string }[];
}

// Built-in Admin UI form component
const adminCheckbox = "Kentico.Administration.Checkbox";

interface AdminFormUsage {
  componentIdentifier: string;
  totalClassesUsing: number;
  classes: { className: string; uiForms: unknown[] }[];
}

const test = base.extend<{ mcp: McpClient }>({
  mcp: async ({ request }, use, testInfo) => {
    const client = new McpClient(request);
    // CI maps /mcp, so a missing endpoint there is a failure, not a skip
    testInfo.skip(
      !process.env.CI && !(await client.isMapped()),
      "/mcp is not mapped: DancingGoat maps it only in Development and CI",
    );
    await use(client);
    await client.close();
  },
});

test.describe("component registry MCP server", () => {
  test("initialize reports server info and the tools capability", async ({
    mcp,
  }) => {
    const response = await mcp.initialize();

    expect(response.error).toBeUndefined();
    expect(response.result?.serverInfo.name).toBeTruthy();
    expect(response.result?.protocolVersion).toBeTruthy();
    expect(response.result?.capabilities.tools).toBeDefined();
  });

  test("tools/list includes the component registry tools", async ({ mcp }) => {
    await mcp.initialize();

    const response = await mcp.call<{ tools: { name: string }[] }>(
      "tools/list",
    );

    expect(response.error).toBeUndefined();
    const names = response.result?.tools.map((tool) => tool.name);
    expect(names).toEqual(expect.arrayContaining(toolNames));
  });

  test("list definitions returns DancingGoat page builder components", async ({
    mcp,
  }) => {
    await mcp.initialize();

    const widgets = await mcp.callTool("component_registry_list_definitions", {
      builder: "page",
      componentType: "widget",
    });
    const sections = await mcp.callTool("component_registry_list_definitions", {
      builder: "page",
      componentType: "section",
    });

    expect(widgets.result?.isError).toBeFalsy();
    const widgetList = toolPayload(widgets.result) as DefinitionList;
    expect(widgetList.builder).toBe("page");
    expect(widgetList.items.map((item) => item.identifier)).toEqual(
      expect.arrayContaining([heroImageWidget, testimonialWidget]),
    );
    expect(
      widgetList.items.every((item) => item.componentType === "widget"),
    ).toBe(true);

    expect(sections.result?.isError).toBeFalsy();
    const sectionList = toolPayload(sections.result) as DefinitionList;
    expect(sectionList.items.map((item) => item.identifier)).toContain(
      singleColumnSection,
    );
  });

  test("get usage returns pages that use the hero image widget", async ({
    mcp,
  }) => {
    await mcp.initialize();

    const response = await mcp.callTool("component_registry_get_usage", {
      builder: "page",
      componentType: "widget",
      componentIdentifier: heroImageWidget,
    });

    expect(response.result?.isError).toBeFalsy();
    const usage = toolPayload(response.result) as Usage;
    expect(usage.componentIdentifier).toBe(heroImageWidget);
    expect(usage.totalPagesUsing).toBeGreaterThan(0);
    expect(usage.pages.length).toBeGreaterThan(0);
    expect(usage.pages[0].webPageItemId).toBeGreaterThan(0);
  });

  test("get usage for an unknown widget returns no pages", async ({ mcp }) => {
    await mcp.initialize();

    const response = await mcp.callTool("component_registry_get_usage", {
      builder: "page",
      componentType: "widget",
      componentIdentifier: "E2E.Unknown.Widget",
    });

    expect(response.result?.isError).toBeFalsy();
    const usage = toolPayload(response.result) as Usage;
    expect(usage.totalPagesUsing).toBe(0);
    expect(usage.pages).toEqual([]);
  });

  // Issue #24: usage runs two queries, class definitions then UI forms; the second failed
  test("get usage for an admin form component includes UI form fields", async ({
    mcp,
  }) => {
    await mcp.initialize();

    const response = await mcp.callTool("component_registry_get_usage", {
      builder: "admin-form",
      componentType: "component",
      componentIdentifier: adminCheckbox,
    });

    expect(response.error).toBeUndefined();
    expect(response.result?.isError).toBeFalsy();
    const usage = toolPayload(response.result) as AdminFormUsage;
    expect(usage.componentIdentifier).toBe(adminCheckbox);
    // System object editing UIs (CMS_AlternativeForm) use the checkbox
    expect(usage.classes.some((c) => c.uiForms.length > 0)).toBe(true);
  });

  test("get usage for an unused admin form component returns no classes", async ({
    mcp,
  }) => {
    await mcp.initialize();

    const response = await mcp.callTool("component_registry_get_usage", {
      builder: "admin-form",
      componentType: "component",
      componentIdentifier: "E2E.Unknown.FormComponent",
    });

    expect(response.error).toBeUndefined();
    expect(response.result?.isError).toBeFalsy();
    const usage = toolPayload(response.result) as AdminFormUsage;
    expect(usage.totalClassesUsing).toBe(0);
    expect(usage.classes).toEqual([]);
  });

  test("an unknown builder returns a tool error", async ({ mcp }) => {
    await mcp.initialize();

    const response = await mcp.callTool("component_registry_list_definitions", {
      builder: "not-a-builder",
    });

    expect(response.error).toBeUndefined();
    expect(response.result?.isError).toBe(true);
  });
});
