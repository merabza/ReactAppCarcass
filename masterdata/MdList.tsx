//MdList.tsx

import { type FC, useCallback } from "react";
import MdGridView from "./MdGridView";
import { useLocation, useParams } from "react-router-dom";
import { NzInt } from "../common/myFunctions";
import { useAppSelector } from "../redux/hooks";
import { useAlert } from "../hooks/useAlert";
import { EAlertKind } from "../redux/slices/alertSlice";
import Loading from "../common/Loading";
import AlertMessages from "../common/AlertMessages";

const MdList: FC = () => {

    const { tableName, recName } = useParams<string>();
    //console.log("MdList {tableName, recName}=", { tableName, recName });

    const menLinkKey = useLocation().pathname.split("/")[1];
    const recId = NzInt(recName);

    const { isMenuLoading, flatMenu } = useAppSelector(
        (state) => state.navMenuState
    );

    const isValidPage = useCallback(() => {
        if (!flatMenu || !menLinkKey || !tableName) {
            return false;
        }
        //return flatMenu.find((f) => f.menLinkKey === menLinkKey && f.menValue === tableName);
        return flatMenu.find(
            (f) => f.menLinkKey === "mdList" && f.menValue === tableName
        );
    }, [flatMenu, tableName, menLinkKey]);

    //მისამართის ცხრილის სახელი მოქმედებს მხოლოდ მაშინ, როცა ეს გვერდი მენიუში არის
    const curTableName =
        isValidPage() && tableName !== undefined ? tableName : undefined;

    // const [curscrollTo, backLigth] = useScroller<number>(recId);

    const [ApiLoadHaveErrors] = useAlert(EAlertKind.ApiLoad);

    if (isMenuLoading) return <Loading />;

    if (ApiLoadHaveErrors)
        return (
            <div>
                <h5>ჩატვირთვის პრობლემა</h5>
                <AlertMessages alertKind={EAlertKind.ApiLoad} />
            </div>
        );

    if (!flatMenu) {
        return (
            <div>
                <h5>ჩატვირთვის პრობლემა</h5>
            </div>
        );
    }

    if (curTableName)
        return <MdGridView tableName={curTableName} recId={recId} />;

    return <div>ცხრილის სახელი მითითებული არ არის</div>;
};

export default MdList;
