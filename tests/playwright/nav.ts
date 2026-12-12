import { expect, type Page } from "@playwright/test";

const MORE_BUTTON = /^More(?: · .*)?(?: \(new tip\))?$/;

function escapeRegExp(text: string): string {
  return text.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
}

function tabPattern(name: string | RegExp): RegExp {
  return name instanceof RegExp ? name : new RegExp(`^${escapeRegExp(name)}(?:\\s|$)`);
}

/** Open a top-level section tab from the desktop bar or the mobile bottom bar / More sheet. */
export async function openTab(page: Page, name: string | RegExp): Promise<void> {
  const pattern = tabPattern(name);
  const nav = page.getByRole("navigation", { name: "Sections" });
  await nav.waitFor();
  const direct = nav.getByRole("button", { name: pattern });
  if (await direct.isVisible()) {
    await direct.click();
    return;
  }
  const more = nav.getByRole("button", { name: MORE_BUTTON });
  if (await more.isVisible()) {
    if ((await more.getAttribute("aria-expanded")) !== "true") await more.click();
    await page.getByRole("group", { name: "Other sections" }).getByRole("button", { name: pattern }).click();
    return;
  }
  await direct.click();
}

/** Assert that a top-level section tab is active on desktop or in the mobile More indicator. */
export async function expectActiveTab(page: Page, label: string): Promise<void> {
  const nav = page.getByRole("navigation", { name: "Sections" });
  await nav.waitFor();
  const direct = nav.getByRole("button", { name: tabPattern(label) });
  if (await direct.isVisible()) {
    await expect(direct).toHaveAttribute("aria-current", "page");
    return;
  }
  await expect(nav.getByRole("button", { name: new RegExp(`^More · ${escapeRegExp(label)}$`) })).toBeVisible();
}

/** Assert that a top-level section tab is absent from both the bar and the mobile More sheet. */
export async function expectTabAbsent(page: Page, label: string): Promise<void> {
  await page.getByRole("navigation", { name: "Sections" }).waitFor();
  await expect(page.locator(".tabnav button .tab-label", { hasText: new RegExp(`^${escapeRegExp(label)}$`) })).toHaveCount(0);
}
