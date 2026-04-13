import React from "react";
import { render, screen } from "@testing-library/react";

import { DisclaimerBanner } from "@/components/disclaimer-banner";

describe("DisclaimerBanner", () => {
  it("renders the clinical decision-support disclaimer", () => {
    render(<DisclaimerBanner />);
    expect(screen.getByTestId("disclaimer-banner")).toBeInTheDocument();
    expect(screen.getByText(/clinical decision-support only/i)).toBeInTheDocument();
    expect(screen.getByText(/does not confirm a diagnosis/i)).toBeInTheDocument();
  });
});
