//myFunctions.ts
export function EmptyToNull(value: string | null | undefined) {
    if (value === "" || value === null || value === undefined) return null;
    return value;
}

export function NzInt(value: string | null | undefined, defValue = 0) {
    try {
        if (value !== null && value !== undefined && value !== "")
            return parseInt(value);
    } catch {
        //შეცდომის შემთხვევაში ნაგულისხმევი მნიშვნელობა დაბრუნდება
    }
    return defValue;
}

//ჩანაწერი აკმაყოფილებს თუ არა სათაურის ფილტრს (ფილტრის ველი -1 ნიშნავს "ყველა")
export function filterByHeader(record: object, headerFilter: object | null) {
    const rec = record as Record<string, unknown>;
    const filter = headerFilter as Record<string, unknown>;
    for (const propertyName in filter) {
        const hf = filter[propertyName];
        if (!hf && hf !== 0) return true;
        if (hf !== -1) {
            if (propertyName in rec && rec[propertyName] !== hf)
                return false;
        }
    }
    return true;
}

// type EnumType = { [key in number]: string };
// // type ValueOf<T> = T[keyof T];
// // type EnumItems<T> = Array<T>;
// function GetEnumList<TEnum>(item: EnumType & TEnum): Array<string | number> {
//     return (
//         // get enum keys and values
//         Object.values(item)
//         // Half of enum items are keys and half are values so we need to filter by index
//         //.filter((e, index, array) => index < ( array.length / 2 ))
//     );
// }

// export function GetEnumFromString<TEnum>(
//     item: EnumType & TEnum,
//     eString: string
// ): number {
//     const conv = GetEnumList(item);
//     return conv[conv.length / 2 + conv.indexOf(eString)] as number;
// }
