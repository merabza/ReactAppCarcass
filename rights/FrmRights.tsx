//FrmRights.tsx

import { useEffect, useCallback, useRef, type FC } from "react";
import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";
import { Col, Row } from "react-bootstrap";
import { Link, useLocation, useParams } from "react-router-dom";
import Loading from "../common/Loading";
import "./FrmRights.css";
import { useRightsForman, useSaveDataRightChanges } from "./RightsFormHooks";
import { useAppDispatch, useAppSelector } from "../redux/hooks";
import { setSelectedChildDataType, setSelectedChildKey } from "../redux/slices/rightsSlice";
import WrapText from "./WrapText";
import { RightsViewKind, RightsViewKindName } from "../redux/types/rightsTypes";
import { useAlert } from "../hooks/useAlert";
import { EAlertKind } from "../redux/slices/alertSlice";
import AlertMessages from "../common/AlertMessages";
import FrmRightsChildren from "./FrmRightsChildren";

const FrmRights: FC = () => {
    const { rView, dtTable, key } = useParams<string>();
    const menLinkKey = useLocation().pathname.split("/")[1];
    const dispatch = useAppDispatch();

    const flatMenu = useAppSelector((state) => state.navMenuState.flatMenu);
    const [drWorkingOnSave] = useSaveDataRightChanges();

    const { drParentsRepo, drChildrenRepo, drChecksRepo, drWithCodes } = useAppSelector(
        (state) => state.rightsState
    );

    const { isMenuLoading } = useAppSelector((state) => state.navMenuState);

    const [
        drChildsLoading,
        drChecksLoading,
        drParentsLoading,
        parExp,
        chiExp,
        turnExpanded,
        loadChildsTreeDataAndChecks,
    ] = useRightsForman();

    const isValidPage = useCallback(() => {
        if (!flatMenu) {
            return false;
        }
        return flatMenu.some((f) => f.menLinkKey === menLinkKey);
    }, [flatMenu, menLinkKey]);

    //მისამართის პარამეტრები მოქმედებს მხოლოდ მაშინ, როცა გვერდი მენიუში არის
    const pageIsValid = isValidPage();
    const rViewKey = rView ? rView : RightsViewKindName[RightsViewKind.normalView];
    const rViewId =
        RightsViewKindName[RightsViewKind.reverseView] === rViewKey
            ? RightsViewKind.reverseView
            : RightsViewKind.normalView;
    const curRView = pageIsValid ? rViewKey : null;
    const curRViewId = pageIsValid ? rViewId : null;
    const curParentDtTable = pageIsValid ? dtTable : null;
    const curKey = pageIsValid ? key : null;

    //რომელი გასაღებებისთვის ჩაიტვირთა უკვე უფლებები და მიმდინარეობდა თუ არა შენახვა
    const loadedKeysRef = useRef<{
        rView: string | null;
        childViewKey: string | null;
        childChecksKey: string | null;
        key: string | null | undefined;
        wasSaving: boolean;
    }>({ rView: null, childViewKey: null, childChecksKey: null, key: null, wasSaving: false });

    useEffect(() => {
        if (!isValidPage()) return;

        const loaded = loadedKeysRef.current;
        const childViewKey = rViewKey + (dtTable ? dtTable : "");
        const childChecksKey = childViewKey + (key ? key : "");

        let sameKeiesChanged = false;
        if (loaded.rView !== rViewKey) {
            loaded.rView = rViewKey;
            sameKeiesChanged = true;
        }
        if (loaded.childViewKey !== childViewKey) {
            loaded.childViewKey = childViewKey;
            sameKeiesChanged = true;
        }

        let afterSave = false;
        if (loaded.wasSaving !== drWorkingOnSave) {
            loaded.wasSaving = drWorkingOnSave;
            if (!drWorkingOnSave) {
                sameKeiesChanged = true;
                afterSave = true;
            }
        }

        if (loaded.childChecksKey !== childChecksKey || afterSave) {
            loaded.childChecksKey = childChecksKey;
            sameKeiesChanged = true;
        }

        if (loaded.key !== key) {
            loaded.key = key;
            dispatch(setSelectedChildKey(null));
            dispatch(setSelectedChildDataType(null));
        }

        if (sameKeiesChanged) {
            loadChildsTreeDataAndChecks(rViewId, dtTable, key, false);
        } else if (dtTable && (!drChecksRepo[rViewId] || !drChecksRepo[rViewId][dtTable])) {
            loadChildsTreeDataAndChecks(rViewId, dtTable, key, false);
        }
    }, [
        isMenuLoading,
        flatMenu,
        rView,
        dtTable,
        key,
        drWorkingOnSave,
        drChecksRepo,
        drChildrenRepo,
    ]);

    //   console.log("FrmRights expandedState=", expandedState);
    // console.log(
    //   "FrmRights { drParentsLoading, curRView, curRViewId, curParentDtTable, drParentsRepo, drChildrenRepo, changedRights }=",
    //   {
    //     drParentsLoading,
    //     curRView,
    //     curRViewId,
    //     curParentDtTable,
    //     drParentsRepo,
    //     drChildrenRepo,
    //     changedRights,
    //   }
    // );

    const [ApiLoadHaveErrors] = useAlert(EAlertKind.ApiLoad);

    if (ApiLoadHaveErrors)
        return (
            <div>
                <h5>ჩატვირთვის პრობლემა</h5>
                <AlertMessages alertKind={EAlertKind.ApiLoad} />
            </div>
        );

    if (!curRView || !drParentsRepo || !flatMenu) {
        if (drParentsLoading || isMenuLoading) {
            return <Loading />;
        }
    }

    if (!isValidPage()) {
        return (
            <div>
                <h5>ინფორმაციის ჩატვირთვა ვერ მოხერხდა</h5>
            </div>
        );
    }

    // console.log("drParentsRepo[curRViewId]=",drParentsRepo[curRViewId]);

    if ((curRViewId || curRViewId === 0) && !drParentsRepo[curRViewId]) {
        return (
            <div>
                <h5>უფლებების ჩატვირთვა ვერ მოხერხდა</h5>
            </div>
        );
    }

    function getExpByKey(dtTable: string): boolean {
        const stateExp = parExp[dtTable];
        let exp = stateExp;
        if (dtTable === curParentDtTable && stateExp !== true && stateExp !== false) exp = true;
        return exp;
    }

    if (!curRViewId && curRViewId !== 0) {
        return (
            <div>
                <h5>ხედი არ არის არჩეული.</h5>
            </div>
        );
    }

    // console.log("FrmRights before render return drParentsRepo=", drParentsRepo);
    return (
        <div>
            <Row className="editor-row">
                <Col sm="5" className="editor-column">
                    <div id="data-rights-tree" className="editor-scroll">
                        <ul className="list-unstyled">
                            {drParentsRepo[curRViewId].map((item) => {
                                // console.log(
                                //   "FrmRights drParentsRepo[curRViewId].map, item=",
                                //   item
                                // );
                                // console.log(
                                //   "FrmRights drParentsRepo[curRViewId].map, index=",
                                //   index
                                // );

                                const exp = getExpByKey(item.dtTable);
                                return (
                                    <li
                                        key={item.dtId}
                                        onClick={() => {
                                            dispatch(setSelectedChildKey(null));
                                            dispatch(setSelectedChildDataType(null));
                                        }}
                                    >
                                        <span
                                            onClick={() => {
                                                const expanded = !getExpByKey(item.dtTable);
                                                turnExpanded(true, item.dtTable, expanded);
                                            }}
                                        >
                                            <FontAwesomeIcon
                                                icon={exp ? "minus-square" : "plus-square"}
                                            />{" "}
                                            <WrapText
                                                text={`${drWithCodes ? `${item.dtTable}-` : ""}${
                                                    item.dtName
                                                }`}
                                            />
                                        </span>
                                        <ul
                                            className={
                                                "tree list-unstyled collapse" + (exp ? " show" : "")
                                            }
                                        >
                                            {item.returnValues
                                                .slice()
                                                .sort((a, b) =>
                                                    (a.name ? a.name : "").localeCompare(
                                                        b.name ? b.name : ""
                                                    )
                                                )
                                                .map((itm) => {
                                                    // console.log(
                                                    //   "FrmRights item.returnValues.map, itm=",
                                                    //   itm
                                                    // );
                                                    // console.log(
                                                    //   "FrmRights item.returnValues.map, ind=",
                                                    //   ind
                                                    // );

                                                    return (
                                                        <li
                                                            key={itm.id}
                                                            onClick={() => {
                                                                dispatch(setSelectedChildKey(null));
                                                                dispatch(
                                                                    setSelectedChildDataType(null)
                                                                );
                                                            }}
                                                        >
                                                            <Link
                                                                className={
                                                                    itm.key === curKey
                                                                        ? "backLigth"
                                                                        : ""
                                                                }
                                                                to={`/Rights/${curRView}/${item.dtTable}/${itm.key}`}
                                                            >
                                                                <WrapText
                                                                    text={`${
                                                                        drWithCodes
                                                                            ? `${itm.key}-`
                                                                            : ""
                                                                    }${itm.name}`}
                                                                />
                                                            </Link>
                                                        </li>
                                                    );
                                                })}
                                        </ul>
                                    </li>
                                );
                            })}
                        </ul>
                    </div>
                </Col>
                <Col sm="5">
                    <FrmRightsChildren
                        drChildsLoading={drChildsLoading}
                        drChecksLoading={drChecksLoading}
                        curRViewId={curRViewId}
                        curParentDtTable={curParentDtTable}
                        curRView={curRView}
                        chiExp={chiExp}
                        curKey={curKey}
                        turnExpanded={turnExpanded}
                    />
                </Col>
            </Row>
        </div>
    );
};

export default FrmRights;
