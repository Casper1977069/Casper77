import { fireEvent, render, screen } from "@testing-library/react";
import { describe, expect, it } from "vitest";

import { BookingForm } from "@/components/booking-form";
import { calculateQuote, formatCents } from "@/lib/pricing";

describe("BookingForm", () => {
  it("shows the estimate for the default selection", () => {
    render(<BookingForm />);

    const expected = calculateQuote({
      serviceType: "residential",
      frequency: "one_time",
      squareFeet: 1500,
      bedrooms: 3,
      bathrooms: 2,
      addOns: [],
    });

    expect(screen.getByTestId("quote-total")).toHaveTextContent(
      formatCents(expected.totalCents),
    );
  });

  it("preselects the service passed in the query string", () => {
    render(<BookingForm initialService="post_construction" />);

    expect(screen.getByLabelText(/Post Construction/i)).toBeChecked();
  });

  it("raises the total when an extra is added", () => {
    render(<BookingForm />);
    const before = screen.getByTestId("quote-total").textContent;

    fireEvent.click(screen.getByLabelText(/Carpet shampoo/i));

    expect(screen.getByTestId("quote-total").textContent).not.toBe(before);
  });

  it("hides the estimate when the square footage is out of range", () => {
    render(<BookingForm />);

    fireEvent.change(screen.getByLabelText(/Square feet/i), { target: { value: "10" } });

    expect(screen.queryByTestId("quote-total")).not.toBeInTheDocument();
    expect(screen.getByRole("button", { name: /Book & pay/i })).toBeDisabled();
  });
});
