import { printInvoicePdf } from "@/lib/download-invoice";

describe("printInvoicePdf", () => {
  afterEach(() => {
    jest.useRealTimers();
    jest.restoreAllMocks();
  });

  it("prints the PDF when the blob viewer does not dispatch a load event", async () => {
    jest.useFakeTimers();

    const replace = jest.fn();
    const print = jest.fn();
    const popup = Object.create(window) as Window;
    Object.defineProperties(popup, {
      closed: { configurable: true, get: () => false },
      addEventListener: { configurable: true, value: jest.fn() },
      close: { configurable: true, value: jest.fn() },
      focus: { configurable: true, value: jest.fn() },
      location: { configurable: true, value: { replace } },
      print: { configurable: true, value: print },
    });

    jest.spyOn(window, "open").mockReturnValue(popup);
    const originalFetch = Object.getOwnPropertyDescriptor(globalThis, "fetch");
    Object.defineProperty(globalThis, "fetch", {
      configurable: true,
      value: jest.fn().mockResolvedValue({
        ok: true,
        blob: async () => new Blob(["pdf"]),
        headers: { get: () => null },
      }),
    });

    const originalCreateObjectUrl = URL.createObjectURL;
    const originalRevokeObjectUrl = URL.revokeObjectURL;
    Object.defineProperty(URL, "createObjectURL", {
      configurable: true,
      value: jest.fn(() => "blob:invoice"),
    });
    Object.defineProperty(URL, "revokeObjectURL", {
      configurable: true,
      value: jest.fn(),
    });

    try {
      const printRequest = printInvoicePdf("invoice-1");
      await Promise.resolve();
      await Promise.resolve();
      await Promise.resolve();

      expect(replace).toHaveBeenCalledWith("blob:invoice");

      await jest.advanceTimersByTimeAsync(2_500);
      await expect(printRequest).resolves.toBeUndefined();
      expect(print).toHaveBeenCalledTimes(1);
    } finally {
      if (originalCreateObjectUrl) {
        Object.defineProperty(URL, "createObjectURL", {
          configurable: true,
          value: originalCreateObjectUrl,
        });
      } else {
        Reflect.deleteProperty(URL, "createObjectURL");
      }
      if (originalRevokeObjectUrl) {
        Object.defineProperty(URL, "revokeObjectURL", {
          configurable: true,
          value: originalRevokeObjectUrl,
        });
      } else {
        Reflect.deleteProperty(URL, "revokeObjectURL");
      }
      if (originalFetch) {
        Object.defineProperty(globalThis, "fetch", originalFetch);
      } else {
        Reflect.deleteProperty(globalThis, "fetch");
      }
    }
  });
});
