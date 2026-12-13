
import { describe, it, expect } from "vitest";

import {
  required,
  minLength,
} from "../../form/validation";

describe("Notes Input Validation", () => {

  describe("required()", () => {

    it("should reject empty input", () => {
      expect(required("")).toBe("This field is required.");
    });

    it("should reject whitespace input", () => {
      expect(required("   ")).toBe("This field is required.");
    });

    it("should accept valid input", () => {
      expect(required("Java Notes")).toBe("");
    });

  });

  describe("minLength()", () => {

    const validateTitle = minLength(3);

    it("should reject input shorter than minimum length", () => {
      expect(validateTitle("Hi")).toBe(
        "Minimum 3 characters required."
      );
    });

    it("should accept input meeting minimum length", () => {
      expect(validateTitle("Java")).toBe("");
    });

    it("should ignore empty input", () => {
      expect(validateTitle("")).toBe("");
    });

  });

});