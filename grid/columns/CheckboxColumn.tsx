//CheckboxColumn.tsx

import { Spinner } from "react-bootstrap";
import type { FC } from "react";

type CheckboxColumnProps = {
    idFieldName: string;
    changing?: boolean;
    value?: boolean;
    record?: object;
    onChangeValue: (id: number, checked: boolean) => void;
};

const CheckboxColumn: FC<CheckboxColumnProps> = (props) => {
    const { idFieldName, changing, value, record, onChangeValue } = props;
    //console.log("CheckboxColumn props=", props);

    function handleChange(e: React.ChangeEvent<HTMLInputElement>) {
        const { checked } = e.target;
        if (!record) return;
        onChangeValue((record as Record<string, unknown>)[idFieldName] as number, checked);
    }

    if (changing)
        return (
            <Spinner
                as="span"
                animation="border"
                role="status"
                aria-hidden="true"
            />
        );

    return (
        <input
            type="checkbox"
            className="form-check-input"
            checked={value}
            onChange={handleChange}
        ></input>
    );
};

export default CheckboxColumn;
