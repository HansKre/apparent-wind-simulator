// @vitest-environment jsdom
import { cleanup, fireEvent, render, screen } from "@testing-library/react";
import { afterEach, describe, expect, test, vi } from "vitest";
import { Modal } from "./Modal";

function renderModal(onClose = vi.fn()) {
  render(
    <Modal title="Settings" onClose={onClose} testId="test-modal">
      <p>Body</p>
    </Modal>
  );
  return onClose;
}

describe("Modal", () => {
  afterEach(cleanup);

  test("is an accessible dialog with focus inside", () => {
    renderModal();
    const dialog = screen.getByRole("dialog", { name: "Settings" });
    expect(dialog.getAttribute("aria-modal")).toBe("true");
    expect(document.activeElement).toBe(dialog);
  });

  test("Escape closes", () => {
    const onClose = renderModal();
    fireEvent.keyDown(document, { key: "Escape" });
    expect(onClose).toHaveBeenCalledTimes(1);
  });

  test("overlay click closes, content click does not", () => {
    const onClose = renderModal();
    fireEvent.click(screen.getByText("Body"));
    expect(onClose).not.toHaveBeenCalled();
    fireEvent.click(screen.getByTestId("test-modal-overlay"));
    expect(onClose).toHaveBeenCalledTimes(1);
  });
});
