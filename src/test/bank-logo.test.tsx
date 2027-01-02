import { cleanup, fireEvent, render, screen } from "@testing-library/react";
import { afterEach, describe, expect, it } from "vitest";
import { BankLogo } from "@/components/BankLogo";
import type { DepositBank } from "@/lib/deposit";

const bank: DepositBank = {
  id: "1",
  bank: "KBZ Bank",
  tagline: "The Bank for All",
  logo: "",
  name: "Trading Platform Co., Ltd.",
  number: "2234 5678 9013",
  country: "Myanmar",
  currency: "MMK",
  rate: 6000,
  rounding: 0,
  min: null,
  max: null,
};

afterEach(cleanup);

describe("bank logo", () => {
  it("shows the public logo URL saved in deposit settings", () => {
    const logo = "https://example.test/storage/v1/object/public/bank-logos/logos/kbz.png";
    render(<BankLogo bank={{ ...bank, logo }} className="size-[24px]" />);
    expect(screen.getByRole("img", { name: "KBZ Bank logo" })).toHaveAttribute("src", logo);
  });

  it("uses the existing bank icon when the saved logo cannot load", () => {
    const logo = "https://example.test/broken-kbz.png";
    render(<BankLogo bank={{ ...bank, logo }} className="size-[24px]" />);
    fireEvent.error(screen.getByRole("img", { name: "KBZ Bank logo" }));
    expect(screen.queryByRole("img", { name: "KBZ Bank logo" })).toBeNull();
    expect(document.querySelector("svg")).not.toBeNull();
  });
});
