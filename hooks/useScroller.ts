//useScroller.ts

import { useCallback, useState } from "react";
import equal from "fast-deep-equal";

export function useScroller<T>(
    scrollTo: T
): [T | null, (node: HTMLElement | HTMLLIElement | null) => void] {
    const [curscrollTo, setCurscrollTo] = useState<T | null>(scrollTo);

    const backLigth = useCallback(
        (node: HTMLElement | HTMLLIElement | null) => {
            if (node) {
                node.scrollIntoView({ block: "center", inline: "nearest" });
            }
        },
        []
    );

    //scrollTo შინაარსით შეიცვალა: დავიმახსოვროთ ახალი (შინაარსით იგივე ობიექტზე ძველი რჩება, რომ მომხმარებლებს ზედმეტად არ გადაეხატოთ)
    if (!equal(curscrollTo, scrollTo)) setCurscrollTo(scrollTo);

    return [curscrollTo, backLigth];
}
