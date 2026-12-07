//MultiCombEditor.test.tsx

import { render, screen, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { describe, expect, it, vi } from "vitest";

import MultiCombEditor from "./MultiCombEditor";

const label = "შედეგის ფონეტიკური შესაძლებლობები";
const switchLabel = "ჩვენება/დამალვა";
const firstItemName = "აირჩიე ფონეტიკური ცვლილება";

const phoneticsChanges = [
    { phcId: 3, phcName: "ხმოვნის კვეცა" },
    { phcId: 4, phcName: "ბგერის ჩართვა" },
    { phcId: 5, phcName: "ამოღება" },
];

type RenderOptions = {
    values?: number[];
    withShowHideSwitch?: boolean;
    error?: string | null;
};

function renderEditor({ values = [3, 4], withShowHideSwitch, error = null }: RenderOptions = {}) {
    const callbacks = {
        getError: vi.fn((): string | null => error),
        onChangeComboValue: vi.fn(),
        onTrashButtonClick: vi.fn(),
        onPlusButtonClick: vi.fn(),
    };
    render(
        <MultiCombEditor
            controlGroupId="basePhoneticsCombDetails"
            label={label}
            IntValueList={values}
            dataMember={phoneticsChanges}
            firstItem={{ id: 0, name: firstItemName }}
            valueMember="phcId"
            displayMember="phcName"
            withShowHideSwitch={withShowHideSwitch}
            {...callbacks}
        />
    );
    return callbacks;
}

function combos() {
    return screen.queryAllByRole("combobox") as HTMLSelectElement[];
}

// the plus and trash buttons show only an icon
function iconButtons(icon: "plus" | "trash") {
    return screen.queryAllByRole("button").filter((button) => button.querySelector(`[data-icon="${icon}"]`) !== null);
}

describe("MultiCombEditor", () => {
    describe("without the show/hide switch", () => {
        it("shows the label as text and no switch", () => {
            renderEditor();

            expect(screen.getByText(label)).toBeInTheDocument();
            expect(screen.queryByLabelText(switchLabel)).not.toBeInTheDocument();
        });

        it("shows a combo for every value, numbered from 1", () => {
            renderEditor();

            expect(combos()).toHaveLength(2);
            expect(screen.getByLabelText("1")).toHaveValue("3");
            expect(screen.getByLabelText("2")).toHaveValue("4");
        });

        it("shows the plus button", () => {
            renderEditor();

            expect(iconButtons("plus")).toHaveLength(1);
        });

        it("shows only the plus button for an empty list", () => {
            renderEditor({ values: [] });

            expect(combos()).toHaveLength(0);
            expect(iconButtons("plus")).toHaveLength(1);
        });
    });

    describe("with the show/hide switch", () => {
        it("starts with the switch off and the list hidden", () => {
            renderEditor({ withShowHideSwitch: true });

            expect(screen.getByText(label)).toBeInTheDocument();
            expect(screen.getByLabelText(switchLabel)).not.toBeChecked();
            expect(combos()).toHaveLength(0);
            expect(iconButtons("plus")).toHaveLength(0);
        });

        it("shows the list while the switch is on", async () => {
            const user = userEvent.setup();
            renderEditor({ withShowHideSwitch: true });

            await user.click(screen.getByLabelText(switchLabel));

            expect(screen.getByLabelText(switchLabel)).toBeChecked();
            expect(combos()).toHaveLength(2);
            expect(iconButtons("plus")).toHaveLength(1);

            await user.click(screen.getByLabelText(switchLabel));

            expect(screen.getByLabelText(switchLabel)).not.toBeChecked();
            expect(combos()).toHaveLength(0);
            expect(iconButtons("plus")).toHaveLength(0);
        });
    });

    describe("a combo", () => {
        it("offers the first item and then the data sorted by name", () => {
            renderEditor();

            const options = within(screen.getByLabelText("1")).getAllByRole("option") as HTMLOptionElement[];
            expect(options.map((option) => [option.value, option.text])).toEqual([
                ["0", firstItemName],
                ["5", "ამოღება"],
                ["4", "ბგერის ჩართვა"],
                ["3", "ხმოვნის კვეცა"],
            ]);
        });

        it("reports the chosen value with its field path and position", async () => {
            const user = userEvent.setup();
            const { onChangeComboValue } = renderEditor();

            await user.selectOptions(screen.getByLabelText("2"), "5");

            expect(onChangeComboValue).toHaveBeenCalledTimes(1);
            expect(onChangeComboValue).toHaveBeenCalledWith("basePhoneticsCombDetails[1]", 1, 5);
        });

        it("does not report choosing the first item", async () => {
            const user = userEvent.setup();
            const { onChangeComboValue } = renderEditor();

            await user.selectOptions(screen.getByLabelText("1"), "0");

            expect(onChangeComboValue).not.toHaveBeenCalled();
        });

        it("asks for the error of its own field and shows it", () => {
            const error = "ფონეტიკური ცვლილება არჩეული უნდა იყოს";
            const { getError } = renderEditor({ error });

            expect(getError).toHaveBeenCalledWith("basePhoneticsCombDetails[0]");
            expect(getError).toHaveBeenCalledWith("basePhoneticsCombDetails[1]");
            expect(screen.getAllByText(error)).toHaveLength(2);
            for (const combo of combos()) expect(combo).toHaveClass("is-invalid");
        });

        it("removes its own position with the trash button", async () => {
            const user = userEvent.setup();
            const { onTrashButtonClick } = renderEditor();

            await user.click(iconButtons("trash")[1]);

            expect(onTrashButtonClick).toHaveBeenCalledTimes(1);
            expect(onTrashButtonClick).toHaveBeenCalledWith(1);
        });
    });

    it("adds a value with the plus button", async () => {
        const user = userEvent.setup();
        const { onPlusButtonClick, onChangeComboValue, onTrashButtonClick } = renderEditor();

        await user.click(iconButtons("plus")[0]);

        expect(onPlusButtonClick).toHaveBeenCalledTimes(1);
        expect(onChangeComboValue).not.toHaveBeenCalled();
        expect(onTrashButtonClick).not.toHaveBeenCalled();
    });
});
