

// import Feather from '@expo/vector-icons/Feather';
// import FontAwesome5 from '@expo/vector-icons/FontAwesome5';
// import { Tabs } from "expo-router";
// import MaterialIcons from '@expo/vector-icons/MaterialIcons';
// import { Image } from "react-native";
// import { useTheme } from "../../context/ThemeContext";
// import { openAd } from "../services/ads";

// const TabsLayout = () => {
//     const { colors, theme } = useTheme();
//     const isDark = theme === "dark";

//     const activeColor = "#7F56D9";
//     const inactiveColor = isDark ? "#9E96B0" : "#8E889B";

//     return (
//         <Tabs
//             screenOptions={{
//                 headerShown: false,
//                 backBehavior: "history",
//                 tabBarStyle: {
//                     backgroundColor: colors.background || (isDark ? "#090315" : "#FFFFFF"),
//                     borderTopWidth: 0,
//                     borderWidth: 0,
//                     height: 100,
//                     paddingTop: 20,
//                     marginHorizontal: 10,
//                     bottom: 0,
//                     elevation: 0,
//                     shadowOpacity: 0,
//                     shadowColor: "transparent",
//                 },
//                 tabBarActiveTintColor: activeColor,
//                 tabBarInactiveTintColor: inactiveColor,
//             }}
//         >
//             <Tabs.Screen
//                 name="home"
//                 options={{
//                     title: "Home",
//                     tabBarIcon: ({ focused }) => (
//                         <Image
//                             resizeMode='contain'
//                             source={require('../../../assets/images/home.png')}
//                             style={{
//                                 width: 24,
//                                 height: 24,
//                                 tintColor: focused ? activeColor : inactiveColor
//                             }}
//                         />
//                     )
//                 }}
//             />

//             <Tabs.Screen
//                 name="search"
//                 options={{
//                     title: "Search",
//                     tabBarIcon: ({ color }) => <Feather name="search" size={24} color={color} />
//                 }}
//             />

//             <Tabs.Screen
//                 name="Ai"
//                 listeners={{
//                     tabPress: () => {
//                         openAd();
//                     }
//                 }}
//                 options={{
//                     title: "AI Pick",
//                     tabBarLabelStyle: { fontSize: 10 },
//                     tabBarIcon: ({ focused }) => (
//                         <Image
//                             resizeMode='contain'
//                             source={require('../../../assets/images/AI.png')}
//                             style={{
//                                 width: 24,
//                                 height: 24,
//                                 tintColor: focused ? activeColor : inactiveColor
//                             }}
//                         />
//                     )
//                 }}
//             />

//             <Tabs.Screen
//                 name="downloads"
//                 options={{
//                     title: "Downloads",
//                     tabBarIcon: ({ focused }) => (
//                         <MaterialIcons
//                             name="download"
//                             size={24}
//                             color={focused ? activeColor : inactiveColor}
//                         />
//                     )
//                 }}
//             />

//             <Tabs.Screen
//                 name="profile"
//                 options={{
//                     title: "Profile",
//                     tabBarIcon: ({ color }) => <FontAwesome5 name="user" size={24} color={color} />
//                 }}
//             />

//             <Tabs.Screen
//                 name="moviedetail"
//                 options={{
//                     href: null,
//                     unmountOnBlur: true,
//                 }}
//             />

//             <Tabs.Screen
//                 name="castprofile"
//                 options={{
//                     href: null,
//                 }}
//             />

//             <Tabs.Screen
//                 name="editProfile"
//                 options={{
//                     href: null,
//                     unmountOnBlur: true,
//                 }}
//             />
//         </Tabs>
//     );
// };

// export default TabsLayout;

import Feather from '@expo/vector-icons/Feather';
import FontAwesome5 from '@expo/vector-icons/FontAwesome5';
import { Tabs, router } from "expo-router";
import MaterialIcons from '@expo/vector-icons/MaterialIcons';
import { Image } from "react-native";
import { useTheme } from "../../context/ThemeContext";
import { openAd } from "../services/ads";

const REQUIRED_AD_TIME = 20;

const TabsLayout = () => {
    const { colors, theme } = useTheme();
    const isDark = theme === "dark";

    const activeColor = "#7F56D9";
    const inactiveColor = isDark ? "#9E96B0" : "#8E889B";

   
const handleAITabPress = async (event) => {
    event.preventDefault();

    try {
        const startTime = Date.now();

        await openAd();

        const timeSpent = (Date.now() - startTime) / 1000;

        console.log("AI tab ad time spent:", timeSpent);

        if (timeSpent >= REQUIRED_AD_TIME) {
            router.navigate("/(tabs)/Ai");
        } else {
            router.push({
                pathname: "/ad-reward",
                params: {
                    destination: "/(tabs)/Ai",
                },
            });
        }
    } catch (error) {
        console.log("Error opening AI tab ad:", error);

        router.push({
            pathname: "/ad-reward",
            params: {
                destination: "/(tabs)/Ai",
            },
        });
    }
};


    return (
        <Tabs
            screenOptions={{
                headerShown: false,
                backBehavior: "history",
                tabBarStyle: {
                    backgroundColor: colors.background || (isDark ? "#090315" : "#FFFFFF"),
                    borderTopWidth: 0,
                    borderWidth: 0,
                    height: 100,
                    paddingTop: 20,
                    marginHorizontal: 10,
                    bottom: 0,
                    elevation: 0,
                    shadowOpacity: 0,
                    shadowColor: "transparent",
                },
                tabBarActiveTintColor: activeColor,
                tabBarInactiveTintColor: inactiveColor,
            }}
        >
            <Tabs.Screen
                name="home"
                options={{
                    title: "Home",
                    tabBarIcon: ({ focused }) => (
                        <Image
                            resizeMode='contain'
                            source={require('../../../assets/images/home.png')}
                            style={{
                                width: 24,
                                height: 24,
                                tintColor: focused ? activeColor : inactiveColor
                            }}
                        />
                    )
                }}
            />

            <Tabs.Screen
                name="search"
                options={{
                    title: "Search",
                    tabBarIcon: ({ color }) => <Feather name="search" size={24} color={color} />
                }}
            />

            <Tabs.Screen
                name="Ai"
                listeners={{
                    tabPress: handleAITabPress,
                }}
                options={{
                    title: "AI Pick",
                    tabBarLabelStyle: { fontSize: 10 },
                    tabBarIcon: ({ focused }) => (
                        <Image
                            resizeMode='contain'
                            source={require('../../../assets/images/AI.png')}
                            style={{
                                width: 24,
                                height: 24,
                                tintColor: focused ? activeColor : inactiveColor
                            }}
                        />
                    )
                }}
            />

            <Tabs.Screen
                name="downloads"
                options={{
                    title: "Downloads",
                    tabBarIcon: ({ focused }) => (
                        <MaterialIcons
                            name="download"
                            size={24}
                            color={focused ? activeColor : inactiveColor}
                        />
                    )
                }}
            />

            <Tabs.Screen
                name="profile"
                options={{
                    title: "Profile",
                    tabBarIcon: ({ color }) => <FontAwesome5 name="user" size={24} color={color} />
                }}
            />

            <Tabs.Screen
                name="moviedetail"
                options={{
                    href: null,
                    unmountOnBlur: true,
                }}
            />

            <Tabs.Screen
                name="castprofile"
                options={{
                    href: null,
                }}
            />

            <Tabs.Screen
                name="editProfile"
                options={{
                    href: null,
                    unmountOnBlur: true,
                }}
            />
        </Tabs>
    );
};

export default TabsLayout;
