
// import { Ionicons } from "@expo/vector-icons";
// import { router, useLocalSearchParams } from "expo-router";
// import { useTheme } from "../context/ThemeContext";
// import {
//     ActivityIndicator,
//     Alert,
//     StyleSheet,
//     Text,
//     TouchableOpacity,
//     View,
// } from "react-native";
// import { SafeAreaView } from "react-native-safe-area-context";
// import { useState } from "react";
// import { openAd } from "./services/ads";

// const REQUIRED_AD_TIME = 20;

// const getParam = (value) =>
//     Array.isArray(value) ? value[0] : value;

// export default function AdReward() {
//     const { colors, theme } = useTheme();
//     const isDark = theme === "dark";

//     const params = useLocalSearchParams();
//     const [openingAd, setOpeningAd] = useState(false);

//     const styles = getStyles(colors, isDark);

//     const handleGoBack = () => {
//         if (router.canGoBack()) {
//             router.back();
//         } else {
//             router.replace("/(tabs)/home");
//         }
//     };

//     const handleWatchCompleteAd = async () => {
//         if (openingAd) return;

//         setOpeningAd(true);

//         try {
//             const startTime = Date.now();

//             await openAd();

//             const timeSpent = (Date.now() - startTime) / 1000;

//             const destination = getParam(params.destination);
//             const action = getParam(params.action);
//             const supportAction = getParam(params.supportAction);

//             console.log("Reward ad time spent:", timeSpent);
//             console.log("Reward destination:", destination);
//             console.log("Reward action:", action);
//             console.log("Support action:", supportAction);

//             if (timeSpent < REQUIRED_AD_TIME) {
//                 Alert.alert(
//                     "Ad Time Not Completed",
//                     `You spent ${Math.floor(timeSpent)} seconds in the browser. Stay for at least 20 seconds to unlock your destination.`
//                 );

//                 return;
//             }

//             if (action === "download") {
//                 router.replace({
//                     pathname: "/(tabs)/moviedetail",
//                     params: {
//                         id: getParam(params.id),
//                         mediaType: getParam(params.mediaType) || "movie",
//                         resumeDownload: String(Date.now()),
//                     },
//                 });

//                 return;
//             }

//             if (
//                 destination === "/(tabs)/Ai" ||
//                 destination === "Ai"
//             ) {
//                 router.replace("/(tabs)/Ai");
//                 return;
//             }

//             if (destination === "/support" && supportAction) {
//                 router.replace({
//                     pathname: "/support",
//                     params: {
//                         supportAction,
//                     },
//                 });

//                 return;
//             }

//             if (destination) {
//                 const destinationParams = {};

//                 Object.keys(params).forEach((key) => {
//                     if (
//                         key !== "destination" &&
//                         key !== "action"
//                     ) {
//                         destinationParams[key] = getParam(params[key]);
//                     }
//                 });

//                 router.replace({
//                     pathname: destination,
//                     params: destinationParams,
//                 });

//                 return;
//             }

//             handleGoBack();
//         } catch (error) {
//             console.log("Error watching reward ad:", error);

//             Alert.alert(
//                 "Unable to Open Ad",
//                 "Please try again."
//             );
//         } finally {
//             setOpeningAd(false);
//         }
//     };

//     return (
//         <SafeAreaView style={styles.container}>
//             <View style={styles.content}>
//                 <View style={styles.lockIconContainer}>
//                     <Ionicons
//                         name="lock-closed"
//                         size={42}
//                         color="#7F56D9"
//                     />
//                 </View>

//                 <Text style={styles.title}>Reward Locked</Text>

//                 <Text style={styles.description}>
//                     Watch ad for at least 20 seconds to unlock reward.
//                 </Text>

//                 <View style={styles.infoRow}>
//                     <Ionicons
//                         name="time-outline"
//                         size={18}
//                         color={colors.textSecondary || "#9E96B0"}
//                     />

//                     <Text style={styles.infoText}>
//                         Minimum watch time: 20 seconds
//                     </Text>
//                 </View>

//                 <TouchableOpacity
//                     activeOpacity={0.85}
//                     onPress={handleWatchCompleteAd}
//                     disabled={openingAd}
//                     style={[
//                         styles.primaryButton,
//                         { opacity: openingAd ? 0.7 : 1 },
//                     ]}
//                 >
//                     {openingAd ? (
//                         <ActivityIndicator color="#FFFFFF" />
//                     ) : (
//                         <>
//                             <Ionicons
//                                 name="play-circle-outline"
//                                 size={21}
//                                 color="#FFFFFF"
//                             />

//                             <Text style={styles.primaryButtonText}>
//                                 Watch Complete Ad
//                             </Text>
//                         </>
//                     )}
//                 </TouchableOpacity>

//                 <TouchableOpacity
//                     activeOpacity={0.8}
//                     onPress={handleGoBack}
//                     disabled={openingAd}
//                     style={styles.secondaryButton}
//                 >
//                     <Ionicons
//                         name="arrow-back"
//                         size={18}
//                         color={colors.textPrimary || "#FFFFFF"}
//                     />

//                     <Text style={styles.secondaryButtonText}>
//                         Go Back
//                     </Text>
//                 </TouchableOpacity>

//                 <Text style={styles.footerText}>
//                     Return after spending at least 20 seconds in the
//                     sponsor browser to unlock your destination.
//                 </Text>
//             </View>
//         </SafeAreaView>
//     );
// }

// const getStyles = (colors, isDark) =>
//     StyleSheet.create({
//         container: {
//             flex: 1,
//             backgroundColor:
//                 colors.background || (isDark ? "#090315" : "#FFFFFF"),
//         },
//         content: {
//             flex: 1,
//             justifyContent: "center",
//             alignItems: "center",
//             paddingHorizontal: 28,
//         },
//         lockIconContainer: {
//             width: 100,
//             height: 100,
//             borderRadius: 30,
//             backgroundColor:
//                 colors.surface || (isDark ? "#160626" : "#F4F2F8"),
//             borderWidth: 1,
//             borderColor:
//                 colors.border || (isDark ? "#412A6F" : "#E2DCEB"),
//             justifyContent: "center",
//             alignItems: "center",
//             marginBottom: 25,
//         },
//         title: {
//             color: colors.textPrimary || (isDark ? "#FFFFFF" : "#1A102A"),
//             fontSize: 26,
//             fontFamily: "Outfit_700Bold",
//             textAlign: "center",
//         },
//         description: {
//             color: colors.textSecondary || (isDark ? "#C8C0D4" : "#4A4356"),
//             fontSize: 14,
//             lineHeight: 22,
//             fontFamily: "Geist_400Regular",
//             textAlign: "center",
//             marginTop: 12,
//             maxWidth: 300,
//         },
//         infoRow: {
//             flexDirection: "row",
//             alignItems: "center",
//             justifyContent: "center",
//             marginTop: 20,
//             marginBottom: 28,
//         },
//         infoText: {
//             color: colors.textSecondary || "#9E96B0",
//             fontSize: 12,
//             fontFamily: "Geist_400Regular",
//             marginLeft: 7,
//         },
//         primaryButton: {
//             width: "100%",
//             minHeight: 54,
//             borderRadius: 15,
//             backgroundColor: "#7F56D9",
//             flexDirection: "row",
//             justifyContent: "center",
//             alignItems: "center",
//             paddingHorizontal: 18,
//         },
//         primaryButtonText: {
//             color: "#FFFFFF",
//             fontSize: 14,
//             fontFamily: "Outfit_700Bold",
//             marginLeft: 9,
//         },
//         secondaryButton: {
//             width: "100%",
//             minHeight: 52,
//             borderRadius: 15,
//             backgroundColor:
//                 colors.surface || (isDark ? "#160626" : "#F4F2F8"),
//             borderWidth: 1,
//             borderColor:
//                 colors.border || (isDark ? "#412A6F" : "#E2DCEB"),
//             flexDirection: "row",
//             justifyContent: "center",
//             alignItems: "center",
//             marginTop: 12,
//         },
//         secondaryButtonText: {
//             color: colors.textPrimary || (isDark ? "#FFFFFF" : "#1A102A"),
//             fontSize: 14,
//             fontFamily: "Outfit_700Bold",
//             marginLeft: 8,
//         },
//         footerText: {
//             color: colors.textSecondary || "#8B859B",
//             fontSize: 11,
//             lineHeight: 17,
//             fontFamily: "Geist_400Regular",
//             textAlign: "center",
//             marginTop: 24,
//             maxWidth: 300,
//         },
//     });

import { Ionicons } from "@expo/vector-icons";
import { router, useLocalSearchParams } from "expo-router";
import { useTheme } from "../context/ThemeContext";
import {
    ActivityIndicator,
    Alert,
    StyleSheet,
    Text,
    TouchableOpacity,
    View,
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { useState } from "react";
import { openAd } from "./services/ads";

const REQUIRED_AD_TIME = 20;

const getParam = (value) =>
    Array.isArray(value) ? value[0] : value;

export default function AdReward() {
    const { colors, theme } = useTheme();
    const isDark = theme === "dark";

    const params = useLocalSearchParams();
    const [openingAd, setOpeningAd] = useState(false);

    const styles = getStyles(colors, isDark);

    const handleGoBack = () => {
        if (router.canGoBack()) {
            router.back();
        } else {
            router.replace("/(tabs)/home");
        }
    };

    const handleWatchCompleteAd = async () => {
        if (openingAd) return;

        setOpeningAd(true);

        try {
            const startTime = Date.now();

            await openAd();

            const timeSpent = (Date.now() - startTime) / 1000;

            const destination = getParam(params.destination);
            const action = getParam(params.action);
            const supportAction = getParam(params.supportAction);

            console.log("Reward ad time spent:", timeSpent);
            console.log("Reward destination:", destination);
            console.log("Reward action:", action);
            console.log("Support action:", supportAction);

            if (timeSpent < REQUIRED_AD_TIME) {
                Alert.alert(
                    "Ad Time Not Completed",
                    `You spent ${Math.floor(timeSpent)} seconds in the browser. Stay for at least 20 seconds to unlock your destination.`
                );

                return;
            }

            if (action === "download") {
                router.replace({
                    pathname: "/(tabs)/moviedetail",
                    params: {
                        id: getParam(params.id),
                        mediaType: getParam(params.mediaType) || "movie",
                        resumeDownload: String(Date.now()),
                    },
                });

                return;
            }

            if (action === "shareDownloadedFile") {
                router.replace({
                    pathname: "/(tabs)/downloads",
                    params: {
                        action: "shareDownloadedFile",
                        shareFileUri: getParam(params.shareFileUri),
                        shareTitle: getParam(params.shareTitle) || "Downloaded Video",
                        shareRequest: getParam(params.shareRequest) || String(Date.now()),
                    },
                });

                return;
            }

            if (
                destination === "/(tabs)/Ai" ||
                destination === "Ai"
            ) {
                router.replace("/(tabs)/Ai");
                return;
            }

            if (destination === "/support" && supportAction) {
                router.replace({
                    pathname: "/support",
                    params: {
                        supportAction,
                    },
                });

                return;
            }

            if (destination) {
                const destinationParams = {};

                Object.keys(params).forEach((key) => {
                    if (
                        key !== "destination" &&
                        key !== "action"
                    ) {
                        destinationParams[key] = getParam(params[key]);
                    }
                });

                router.replace({
                    pathname: destination,
                    params: destinationParams,
                });

                return;
            }

            handleGoBack();
        } catch (error) {
            console.log("Error watching reward ad:", error);

            Alert.alert(
                "Unable to Open Ad",
                "Please try again."
            );
        } finally {
            setOpeningAd(false);
        }
    };

    return (
        <SafeAreaView style={styles.container}>
            <View style={styles.content}>
                <View style={styles.lockIconContainer}>
                    <Ionicons
                        name="lock-closed"
                        size={42}
                        color="#7F56D9"
                    />
                </View>

                <Text style={styles.title}>Reward Locked</Text>

                <Text style={styles.description}>
                    Watch ad for at least 20 seconds to unlock reward.
                </Text>

                <View style={styles.infoRow}>
                    <Ionicons
                        name="time-outline"
                        size={18}
                        color={colors.textSecondary || "#9E96B0"}
                    />

                    <Text style={styles.infoText}>
                        Minimum watch time: 20 seconds
                    </Text>
                </View>

                <TouchableOpacity
                    activeOpacity={0.85}
                    onPress={handleWatchCompleteAd}
                    disabled={openingAd}
                    style={[
                        styles.primaryButton,
                        { opacity: openingAd ? 0.7 : 1 },
                    ]}
                >
                    {openingAd ? (
                        <ActivityIndicator color="#FFFFFF" />
                    ) : (
                        <>
                            <Ionicons
                                name="play-circle-outline"
                                size={21}
                                color="#FFFFFF"
                            />

                            <Text style={styles.primaryButtonText}>
                                Watch Complete Ad
                            </Text>
                        </>
                    )}
                </TouchableOpacity>

                <TouchableOpacity
                    activeOpacity={0.8}
                    onPress={handleGoBack}
                    disabled={openingAd}
                    style={styles.secondaryButton}
                >
                    <Ionicons
                        name="arrow-back"
                        size={18}
                        color={colors.textPrimary || "#FFFFFF"}
                    />

                    <Text style={styles.secondaryButtonText}>
                        Go Back
                    </Text>
                </TouchableOpacity>

                <Text style={styles.footerText}>
                    Return after spending at least 20 seconds in the
                    sponsor browser to unlock your destination.
                </Text>
            </View>
        </SafeAreaView>
    );
}

const getStyles = (colors, isDark) =>
    StyleSheet.create({
        container: {
            flex: 1,
            backgroundColor:
                colors.background || (isDark ? "#090315" : "#FFFFFF"),
        },
        content: {
            flex: 1,
            justifyContent: "center",
            alignItems: "center",
            paddingHorizontal: 28,
        },
        lockIconContainer: {
            width: 100,
            height: 100,
            borderRadius: 30,
            backgroundColor:
                colors.surface || (isDark ? "#160626" : "#F4F2F8"),
            borderWidth: 1,
            borderColor:
                colors.border || (isDark ? "#412A6F" : "#E2DCEB"),
            justifyContent: "center",
            alignItems: "center",
            marginBottom: 25,
        },
        title: {
            color: colors.textPrimary || (isDark ? "#FFFFFF" : "#1A102A"),
            fontSize: 26,
            fontFamily: "Outfit_700Bold",
            textAlign: "center",
        },
        description: {
            color: colors.textSecondary || (isDark ? "#C8C0D4" : "#4A4356"),
            fontSize: 14,
            lineHeight: 22,
            fontFamily: "Geist_400Regular",
            textAlign: "center",
            marginTop: 12,
            maxWidth: 300,
        },
        infoRow: {
            flexDirection: "row",
            alignItems: "center",
            justifyContent: "center",
            marginTop: 20,
            marginBottom: 28,
        },
        infoText: {
            color: colors.textSecondary || "#9E96B0",
            fontSize: 12,
            fontFamily: "Geist_400Regular",
            marginLeft: 7,
        },
        primaryButton: {
            width: "100%",
            minHeight: 54,
            borderRadius: 15,
            backgroundColor: "#7F56D9",
            flexDirection: "row",
            justifyContent: "center",
            alignItems: "center",
            paddingHorizontal: 18,
        },
        primaryButtonText: {
            color: "#FFFFFF",
            fontSize: 14,
            fontFamily: "Outfit_700Bold",
            marginLeft: 9,
        },
        secondaryButton: {
            width: "100%",
            minHeight: 52,
            borderRadius: 15,
            backgroundColor:
                colors.surface || (isDark ? "#160626" : "#F4F2F8"),
            borderWidth: 1,
            borderColor:
                colors.border || (isDark ? "#412A6F" : "#E2DCEB"),
            flexDirection: "row",
            justifyContent: "center",
            alignItems: "center",
            marginTop: 12,
        },
        secondaryButtonText: {
            color: colors.textPrimary || (isDark ? "#FFFFFF" : "#1A102A"),
            fontSize: 14,
            fontFamily: "Outfit_700Bold",
            marginLeft: 8,
        },
        footerText: {
            color: colors.textSecondary || "#8B859B",
            fontSize: 11,
            lineHeight: 17,
            fontFamily: "Geist_400Regular",
            textAlign: "center",
            marginTop: 24,
            maxWidth: 300,
        },
    });
