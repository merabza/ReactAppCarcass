//GetDisplayValue.ts

import moment, { type MomentInput } from "moment";
import type { IMasterDataState } from "../redux/slices/masterdataSlice";
import type {
    Cell,
    DateCell,
    LookupCell,
    MdLookupCell,
    RsLookupCell,
} from "../redux/types/gridTypes";
import type { ILookup } from "../redux/types/masterdataTypes";

export function GetDisplayValue(
    masterData: IMasterDataState,
    mdItem: object,
    col: Cell
) {
    // console.log("GetDisplayValue mdItem=", mdItem);
    // console.log("GetDisplayValue col.fieldName=", col.fieldName);
    // console.log("GetDisplayValue mdItem=", mdItem);
    // console.log("GetDisplayValue col.typeName=", col.typeName);

    const value = (mdItem as Record<string, unknown>)[col.fieldName];

    if (!col) return value;

    if (col.typeName === "Boolean") {
        if (value === true) return "დიახ";
        if (value === false) return "არა";
    }

    if (col.typeName === "Date") {
        const dateCol = col as DateCell;
        if (!dateCol.showDate && !dateCol.showTime) return value;

        if (!dateCol.showDate) return ToTimeMoment(value as MomentInput).format("HH:mm");

        const strFormat = `${dateCol.showDate ? "DD-MMM-YYYY" : ""} ${
            dateCol.showTime ? "HH:mm:ss" : ""
        }`;
        return moment(value as MomentInput).format(strFormat);
    }

    if (col.typeName === "MdLookup") {
        const mdLookupCol = col as MdLookupCell;
        const { dtTable } = mdLookupCol;

        // console.log("GetDisplayValue MdLookupCell dtTable=", dtTable);
        // console.log(
        //   "GetDisplayValue MdLookupCell masterData.mdLookupRepo=",
        //   masterData.mdLookupRepo
        // );

        if (
            dtTable &&
            dtTable in masterData.mdLookupRepo &&
            masterData.mdLookupRepo[dtTable]
        ) {
            const lookupTable = masterData.mdLookupRepo[dtTable];
            // console.log("GetDisplayValue MdLookupCell value=", value);
            // console.log("GetDisplayValue MdLookupCell lookupTable=", lookupTable);
            return GetDisplayValueForMdLookup(lookupTable, value as number);
        }
    }

    if (col.typeName === "RsLookup") {
        const lookupCol = col as RsLookupCell;
        if (!!lookupCol.rowSource && value !== null && value !== undefined) {
            // console.log("GetDisplayValue col.rowSource=", lookupCol.rowSource);
            const rsarr = lookupCol.rowSource.split(";");
            // console.log("GetDisplayValue rsarr=", rsarr);
            // console.log("GetDisplayValue value=", value);
            const ind = rsarr.indexOf(value.toString()) + 1;
            if (ind > 0 && ind < rsarr.length && !!rsarr[ind])
                return rsarr[ind];
        }
    }

    if (col.typeName === "Lookup") {
        //deprecated
        const lookupCol = col as LookupCell;
        const { dataMember } = lookupCol;
        // console.log("GetDisplayValue LookupCell dataMember=", dataMember);
        // console.log(
        //   "GetDisplayValue LookupCell masterData.mdataRepo=",
        //   masterData.mdataRepo
        // );

        if (
            dataMember &&
            dataMember in masterData.mdataRepo &&
            masterData.mdataRepo[dataMember]
        ) {
            const dataTable = masterData.mdataRepo[dataMember];
            // console.log("GetDisplayValue MdLookupCell dataTable=", dataTable);

            return GetDisplayValueForLookup(
                dataTable,
                value as number,
                lookupCol.valueMember,
                lookupCol.displayMember
            );
        }
    }

    // console.log("GetDisplayValue before return {mdItem, col, value}=", {mdItem, col, value});
    return value;
}

//მხოლოდ დროის მნიშვნელობა (ბექენდის TimeOnly) "HH:mm:ss" ან "HH:mm" სტრიქონია და moment-ს თარიღად ვერ ესმის;
//დანარჩენი მნიშვნელობები (თარიღი და დრო) ჩვეულებრივ გარდაიქმნება
export function ToTimeMoment(value: moment.MomentInput): moment.Moment {
    return typeof value === "string" && /^\d{1,2}:\d{2}(:\d{2})?$/.test(value)
        ? moment(value, "HH:mm:ss")
        : moment(value);
}

export function GetDisplayValueForLookup(
    dataTable: unknown[] | undefined,
    value: number,
    valueMember: string | null,
    displayMember: string | null
) {
    if (!!valueMember && !!displayMember && !!dataTable) {
        const fval = (dataTable as Record<string, unknown>[]).find(
            (mdItm) => valueMember !== null && mdItm[valueMember] === value
        );
        if (displayMember && !!fval && !!fval[displayMember])
            return fval[displayMember] as string | number;
    }

    return value;
}

export function GetDisplayValueForMdLookup(
    lookupTable: ILookup[] | undefined,
    value: number
) {
    // console.log("GetDisplayValueForMdLookup {lookupTable, value}=", {lookupTable, value});
    if (!lookupTable) return value;
    const fval = lookupTable.find((mdItm) => mdItm.id === value);
    if (!!fval && !!fval.name) return fval.name;
}
