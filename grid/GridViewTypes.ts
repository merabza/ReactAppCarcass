//GridViewTypes.ts

// import type { ILookup } from "../redux/types/masterdataTypes";

export interface IFilterSortObject {
    //tabWindowId: number;
    filterByFields: IFilterField[];
    sortByFields: ISortField[];
    tableName: string;
}

//ბადის სტრიქონი ველის სახელით წასაკითხად
export type GridRow = Record<string, unknown>;

//სტრიქონის ველის მნიშვნელობა სახელით
export function gridCell(row: object, fieldName: string): unknown {
    return (row as GridRow)[fieldName];
}

export interface IInlineEditData {
    [key: string]: unknown;
}

export interface IDropdownOption {
    value: string | number | boolean;
    label: string;
    disabled?: boolean;
}

export interface IFilterSortRequest {
    offset: number;
    rowsCount: number;
    filterFields: IFilterField[];
    sortByFields: ISortField[];
}

export interface IGridColumn {
    caption: string;
    visible: boolean;
    sortable: boolean;
    nullable: boolean;
    fieldName: string;
    isKey: boolean;
    control: React.ReactNode | null;
    changingFieldName: string;
    typeName: string;
    // lookupColumnPart: ILookup[] | null;
    editable?: boolean;
    dropdownOptions?: IDropdownOption[];
}

// export interface IMdLookupColumnPart {
//   lookupTable: ILookup[];
//   valueMember: string;
//   displayMember: string;
// }

export interface IGridScrollTo {
    idFieldName: string;
    value: number | null;
}

export interface ISortField {
    fieldName: string;
    ascending: boolean;
}

export interface IFilterField {
    fieldName: string;
    value: string;
}

//TRow - სტრიქონის ტიპი; ბადის ფუნქციები სტრიქონს ამ ტიპით იღებენ
export interface IRowsData<TRow extends object = GridRow> {
    allRowsCount: number;
    offset: number;
    rows: TRow[];
}
