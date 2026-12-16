//useForman.ts

import { useReducer, useCallback, useState } from "react";
import { type AnyObjectSchema, type InferType, ValidationError } from "yup";
import { type IDictionary } from "../common/types";
//import { Console } from "console";

export type fnGetError = (fieldPath: string) => string | null | undefined;
//value შეიძლება სხვადასხვა ტიპისა იყოს; მეთოდის სინტაქსის გამო (bivarianceHack, როგორც React-ის ტიპებში)
//ამ ტიპის ადგილას კონკრეტული ტიპის value-ს მიმღები ფუნქციაც გადაიცემა
export type fnChangeField = {
    bivarianceHack(fieldPath: string, value: unknown): void;
}["bivarianceHack"];
export type fngetAllErrors = () => string;
export type fnClearToDefaults = () => void;
export type fnSetFormData<TFormData> = (frp: TFormData) => void;
export type fnSetSchema<TSchema extends AnyObjectSchema> = (
    yupSchema: TSchema
) => void;
export type fnTouchAllFields = () => void;

export function useForman<
    TSchema extends AnyObjectSchema,
    TFormData extends InferType<TSchema>
>(
    yupSchema: TSchema | null
): [
    TFormData | null,
    fnChangeField,
    fnGetError,
    fngetAllErrors,
    fnClearToDefaults,
    fnSetFormData<TFormData>,
    fnSetSchema<TSchema>,
    boolean,
    fnTouchAllFields
] {
    const [curFormSet, setFormSet] = useState<boolean>(false);

    function getValidationErrMsg(scema: TSchema, path: string, value: unknown): string {
        try {
            scema.validateSyncAt(path, value);
            return "";
        } catch (err) {
            //console.log("useForman getValidationErrMsg err=", err);
            if (err instanceof ValidationError) return err.message;
            throw err;
        }
    }

    function getAllValidationErrMsg(scema: TSchema, value: unknown): string {
        try {
            if (scema) scema.validateSync(value);
            return "";
        } catch (err) {
            //console.log("useForman getValidationErrMsg err=", err);
            if (err instanceof ValidationError) return err.message;
            throw err;
        }
    }

    //ობიექტის ასლი, რომელშიც path-ით მითითებულ ველს value მიენიჭება
    type ObjectNode = Record<string, unknown>;
    function setValueByPatch(obj: TFormData | null, path: string, value: unknown): TFormData {
        let s = path.replace(/\[(\w+)\]/g, ".$1"); // convert indexes to properties
        s = s.replace(/^\./, ""); // strip a leading dot
        const schemaCopy = JSON.parse(JSON.stringify(obj)) as TFormData; // a moving reference to internal objects within obj
        let schema = schemaCopy as ObjectNode;
        const pList = s.split(".");
        const len = pList.length;

        pList.forEach((elem: string, i: number) => {
            if (i === len - 1) {
                schema[elem] = value;
            } else {
                if (schema[elem]) schema = schema[elem] as ObjectNode;
                else schema[elem] = {};
            }
        });

        return schemaCopy;
    }

    interface IFormState {
        frm: TFormData | null;
        err: IDictionary;
        sch: TSchema | null;
    }

    type ActionType =
        | { type: "clearToDefault" }
        | { type: "changeField"; payload: { fieldPath: string; value: unknown } }
        | { type: "setForm"; payload: TFormData }
        | { type: "setSchema"; payload: TSchema }
        | { type: "touchAllFields" };

    function reducer(prevState: IFormState, action: ActionType): IFormState {
        //console.log("useForman changeField formState=", formState);
        //console.log("useForman changeField action=", action);
        switch (action.type) {
            case "clearToDefault": {
                return {
                    ...prevState,
                    frm: yupSchema ? (yupSchema.getDefault() as TFormData) : null,
                    err: {} as IDictionary,
                };
            }
            case "changeField": {
                let newfrm = prevState.frm;
                const { fieldPath, value } = action.payload;
                // console.log("useForman changeField { fieldPath, value }=", {
                //     fieldPath,
                //     value,
                // });

                // console.log("useForman before changeField newfrm=", newfrm);
                newfrm = setValueByPatch(newfrm, fieldPath, value);
                // console.log("useForman after changeField newfrm=", newfrm);
                // console.log("useForman changeField newfrm[fieldPath]=", newfrm[fieldPath]);
                const newerr = prevState.err;
                if (prevState.sch)
                    newerr[fieldPath] = getValidationErrMsg(prevState.sch, fieldPath, newfrm);
                // console.log("useForman changeField newerr[fieldPath]=", newerr[fieldPath]);
                return { ...prevState, frm: newfrm, err: newerr };
            }
            case "setForm":
                setFormSet(true);
                // console.log("useForman setForm action.payload=", action.payload);
                return {
                    ...prevState,
                    frm: { ...action.payload },
                    err: {} as IDictionary,
                };
            case "setSchema": {
                //return { ...prevState, sch: action.payload, err: {} as IDictionary };
                const newYupSchema = action.payload;
                // console.log(
                //   "newYupSchema.getDefault() as TFormData=",
                //   newYupSchema.getDefault() as TFormData
                // );
                return {
                    ...prevState,
                    sch: newYupSchema,
                    frm: newYupSchema ? (newYupSchema.getDefault() as TFormData) : null,
                    err: {} as IDictionary,
                };
            }
            case "touchAllFields": {
                if (!prevState.sch || !prevState.frm) return prevState;
                
                const newfrm = prevState.frm;

                const newErr: IDictionary = {};
                const fields = Object.keys(prevState.frm);
                
                fields.forEach((fieldPath) => {
                    newErr[fieldPath] = getValidationErrMsg(
                        prevState.sch!,
                        fieldPath,
                        prevState.frm
                    );
                });
                console.log("useForman touchAllFields newfrm=", newfrm);
                console.log("useForman touchAllFields newErr=", newErr);
                
                return { ...prevState, frm: newfrm, err: newErr };
            }
            default:
                throw new Error();
        }
    }

    const initialState: IFormState = {
        sch: yupSchema,
        frm: yupSchema ? (yupSchema.getDefault() as TFormData) : null,
        err: {} as IDictionary,
    };

    const [formState, dispatchForm] = useReducer<IFormState, [action: ActionType]>(
        reducer,
        initialState
    );

    const changeField: fnChangeField = (fieldPath: string, value: unknown) => {
        dispatchForm({ type: "changeField", payload: { fieldPath, value } });
    };

    const getError: fnGetError = (fieldPath: string) => {
        const errors = formState.err;
        if (errors && fieldPath in errors && errors[fieldPath] && errors[fieldPath].length > 0)
            return errors[fieldPath];
        return null;
    };

    const getAllErrors: fngetAllErrors = () => {
        const errMsg = formState.sch ? getAllValidationErrMsg(formState.sch, formState.frm) : "";
        return errMsg;
    };

    const clearToDefaults = useCallback(() => {
        dispatchForm({ type: "clearToDefault" });
    }, []); //dispatchForm

    const setFormData = useCallback((frm: TFormData) => {
        // console.log("useForman setFormData frm=", frm);
        dispatchForm({ type: "setForm", payload: frm });
    }, []); //dispatchForm

    const setSchema = useCallback((yupSchema: TSchema) => {
        dispatchForm({ type: "setSchema", payload: yupSchema });
    }, []); //dispatchForm

    const touchAllFields = useCallback(() => {
        dispatchForm({ type: "touchAllFields" });
    }, []); //dispatchForm

    return [
        //frm
        formState.frm,
        changeField,
        getError,
        getAllErrors,
        clearToDefaults,
        setFormData,
        setSchema,
        curFormSet,
        touchAllFields,
    ];
}
