//useForman.test.ts

import { act, renderHook } from "@testing-library/react";
import { describe, expect, it } from "vitest";
import { array, number, object, string } from "yup";
import { useForman } from "./useForman";

// the nested part has no default, so the form starts without it
const schema = object({
    name: string().default(""),
    extra: object({
        inner: object({
            value: string().required("მნიშვნელობა სავალდებულოა"),
        }).default(undefined),
    }).default(undefined),
    list: array(number()).default(undefined),
});

function renderForman() {
    return renderHook(() => useForman(schema));
}

describe("useForman changeField", () => {
    it("sets a top-level field", () => {
        const { result } = renderForman();

        act(() => result.current[1]("name", "სჯული"));

        expect(result.current[0]).toEqual({ name: "სჯული" });
    });

    it("creates the missing objects of a nested path and sets the field inside them", () => {
        const { result } = renderForman();

        act(() => result.current[1]("extra.inner.value", "x"));

        expect(result.current[0]).toEqual({ name: "", extra: { inner: { value: "x" } } });
        expect(result.current[2]("extra.inner.value")).toBeNull();
    });

    it("keeps the existing fields of a nested object it descends into", () => {
        const { result } = renderForman();
        act(() => result.current[5]({ name: "", extra: { inner: { value: "a" }, other: 1 } } as never));

        act(() => result.current[1]("extra.inner.value", "b"));

        expect(result.current[0]).toEqual({ name: "", extra: { inner: { value: "b" }, other: 1 } });
    });

    it("sets an element of an array by its index", () => {
        const { result } = renderForman();
        act(() => result.current[5]({ name: "", list: [1, 2, 3] } as never));

        act(() => result.current[1]("list[1]", 5));

        expect(result.current[0]).toEqual({ name: "", list: [1, 5, 3] });
    });
});
