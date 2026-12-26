import { render, screen } from "@testing-library/react";
import { expect, it } from "vitest";
import { artist } from "@/data/artist";
import { PressFeatures } from ".";

it("renders all press feature cards with external links", () => {
  render(<PressFeatures items={artist.pressFeatures} />);

  for (const item of artist.pressFeatures) {
    const link = screen.getByRole("link", { name: new RegExp(item.title, "i") });
    expect(link).toHaveAttribute("href", item.url);
    expect(link).toHaveAttribute("target", "_blank");
    expect(link).toHaveAttribute("rel", "noopener noreferrer");
  }
});
