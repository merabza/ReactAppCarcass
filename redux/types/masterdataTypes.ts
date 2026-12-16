//masterdataTypes.ts

//masterdataTypes.ts
import type { NavigateFunction } from "react-router-dom";
import type { GridRow } from "../../grid/GridViewTypes";

export interface IMasterDataMutationParameters {
    tableName: string;
    idFielName: string;
    id: number;
    mdItem: unknown;
    navigate: NavigateFunction;
}

export interface IdeleteMasterDataRecordParameters {
    tableName: string;
    idFielName: string;
    id: number;
    navigate: NavigateFunction;
}

export interface IGetOneMdRecordParameters {
    tableName: string;
    id: number;
}

export interface ISetMultipleTablesData {
    realyNeedTables: string[];
    tablesData: IMasterDataRepo;
}

export interface ISetMultipleLookupTablesData {
    realyNeedLookupTables: string[];
    tablesData: ILookupDataRepo;
}

export interface IAdddMasterDataParameters {
    tableName: string;
    idFielName: string;
    mdItem: unknown;
    navigate: NavigateFunction;
}

export interface ITableNameAndMasterDataRecord {
    tableName: string;
    mdItem: Record<string, unknown>;
}

export interface ISetUpdatedMasterDataRecordAction {
    tableName: string;
    idFielName: string;
    id: number;
    mdItem: GridRow;
}

export interface ISetDeleteMasterDataRecordAction {
    tableName: string;
    idFielName: string;
    id: number;
}

export interface ISetMdWorkingOnLoadingOneTableAction {
    tableName: string;
    switchOn: boolean;
}

export interface ISetMdWorkingOnLoadingTablesListAction {
    tableNamesList: Array<string>;
    switchOn: boolean;
}

export interface ISetItemEditorTablesAction {
    tableNamesList: Array<string>;
    editTableName: string;
}

export interface ILookupDataRepo {
    [key: string]: ILookup[];
}

//ცხრილის სახელი და მისი ჩანაწერები; გამომყენებელი მათ თავისი ტიპით კითხულობს (as)
export interface IMasterDataRepo {
    [key: string]: unknown[];
}

export interface ILookup {
    id: number;
    name: string;
}

export interface IMdTablesDataCommandResponse {
    entities: { [key: string]: unknown[] };
}

export interface IMdLookupTablesDataCommandResponse {
    srv: { [key: string]: ILookup[] };
}
