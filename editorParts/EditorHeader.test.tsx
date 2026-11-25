//EditorHeader.test.tsx

import { render, screen, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { describe, expect, it, vi } from "vitest";

import EditorHeader from "./EditorHeader";

// the delete button asks first; deleteWarning adds what else the deletion affects to that question
function renderHeader(deleteWarning?: string) {
    const onDelete = vi.fn();
    render(
        <EditorHeader
            EditorName="ქვესტატია"
            EditorNameGenitive="ქვესტატიის"
            EditedObjectName="12:1"
            curIdVal={12}
            workingOnDelete={false}
            DeleteFailure={false}
            onDelete={onDelete}
            allowDelete
            deleteWarning={deleteWarning}
        />,
    );
    return onDelete;
}

async function openDeleteQuestion(): Promise<HTMLElement> {
    await userEvent.setup().click(screen.getByRole("button", { name: /ამ ქვესტატიის\s+წაშლა/ }));
    return screen.findByRole("dialog");
}

describe("EditorHeader delete question", () => {
    it("asks only whether to delete the record without a warning", async () => {
        renderHeader();

        const dialog = await openDeleteQuestion();

        expect(within(dialog).getByText('დარწმუნებული ხართ, რომ გსურთ წაშალოთ ქვესტატია "12:1"')).toBeInTheDocument();
    });

    it("adds the warning to the question and deletes on yes", async () => {
        const onDelete = renderHeader("მასზე სხვა სტატიების ბმულები მიუთითებს");

        const dialog = await openDeleteQuestion();

        expect(
            within(dialog).getByText(
                'დარწმუნებული ხართ, რომ გსურთ წაშალოთ ქვესტატია "12:1". მასზე სხვა სტატიების ბმულები მიუთითებს',
            ),
        ).toBeInTheDocument();
        await userEvent.setup().click(within(dialog).getByRole("button", { name: "დიახ" }));
        expect(onDelete).toHaveBeenCalledTimes(1);
    });
});
