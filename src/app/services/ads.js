
// import * as WebBrowser from "expo-web-browser";

// const MONETAG_LINK = process.env.EXPO_PUBLIC_MONETAG_LINK;

// export const openAd = async () => {
//   try {
//     await WebBrowser.openBrowserAsync(MONETAG_LINK);
//   } catch (error) {
//     console.log("Could not open ad:", error);
//   }
// };

import * as WebBrowser from "expo-web-browser";
import { AppState } from "react-native";

const MONETAG_LINK = process.env.EXPO_PUBLIC_MONETAG_LINK;

export const openAd = async () => {
    console.log("Opening Monetag ad...");

    return new Promise((resolve, reject) => {
        let hasLeftApp = false;
        let finished = false;
        let subscription;

        const cleanup = () => {
            if (subscription) {
                subscription.remove();
                subscription = null;
            }
        };

        subscription = AppState.addEventListener(
            "change",
            (nextState) => {
                if (
                    nextState === "background" ||
                    nextState === "inactive"
                ) {
                    hasLeftApp = true;
                }

                if (nextState === "active" && hasLeftApp && !finished) {
                    finished = true;
                    cleanup();

                    console.log("Returned from Monetag browser.");

                    resolve({ type: "returned" });
                }
            }
        );

        WebBrowser.openBrowserAsync(MONETAG_LINK)
            .then((result) => {
                console.log("Browser launch result:", result);

                if (result.type !== "opened" && !finished) {
                    finished = true;
                    cleanup();
                    resolve(result);
                }
            })
            .catch((error) => {
                if (!finished) {
                    finished = true;
                    cleanup();
                    reject(error);
                }
            });
    });
};