//RowSourceLookupColumn.tsx

import type { FC } from "react";

type RowSourceLookupColumnProps = {
    rowSource: string;
    value?: number | string | null;
};

const RowSourceLookupColumn: FC<RowSourceLookupColumnProps> = (props) => {
    const { rowSource, value } = props;

    // console.log("RowSourceLookupColumn props=", props);
    // console.log("RowSourceLookupColumn value=", value);

    const rsarr = rowSource.split(";");
    const ind = rsarr.indexOf(String(value)) + 1;
    if (ind > 0 && ind < rsarr.length && !!rsarr[ind]) return rsarr[ind];
    return value;
};

export default RowSourceLookupColumn;
