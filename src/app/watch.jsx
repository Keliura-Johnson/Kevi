










// import React, { useEffect, useMemo, useState } from 'react';
// import {
//   View,
//   Text,
//   TouchableOpacity,
//   ActivityIndicator,
//   StatusBar,
//   StyleSheet,
// } from 'react-native';
// import { SafeAreaView } from 'react-native-safe-area-context';
// import { WebView } from 'react-native-webview';
// import { useLocalSearchParams, useRouter } from 'expo-router';
// import { useVideoPlayer, VideoView } from 'expo-video';
// import * as FileSystem from 'expo-file-system/legacy';
// import * as ScreenOrientation from 'expo-screen-orientation';

// const first = (value) =>
//   Array.isArray(value) ? value[0] : value;

// const parseTimestamp = (value) => {
//   const match = String(value).trim().match(
//     /(?:(\d+):)?(\d{1,2}):(\d{2})[,.](\d{1,3})/
//   );

//   if (!match) return null;

//   const hours = Number(match[1] || 0);
//   const minutes = Number(match[2] || 0);
//   const seconds = Number(match[3] || 0);
//   const milliseconds = Number(String(match[4]).padEnd(3, '0'));

//   return hours * 3600 + minutes * 60 + seconds + milliseconds / 1000;
// };

// const parseSubtitles = (rawText) => {
//   const text = String(rawText || '')
//     .replace(/^\uFEFF/, '')
//     .replace(/\r/g, '')
//     .replace(/^WEBVTT[^\n]*\n/i, '');

//   const blocks = text.split(/\n\s*\n/);
//   const cues = [];

//   for (const block of blocks) {
//     const lines = block
//       .split('\n')
//       .map((line) => line.trim())
//       .filter(Boolean);

//     const timeLineIndex = lines.findIndex((line) =>
//       line.includes('-->')
//     );

//     if (timeLineIndex === -1) continue;

//     const times = lines[timeLineIndex].split('-->');
//     const start = parseTimestamp(times[0]);
//     const end = parseTimestamp(times[1]?.trim().split(/\s+/)[0]);

//     if (start === null || end === null || end <= start) continue;

//     const caption = lines
//       .slice(timeLineIndex + 1)
//       .join('\n')
//       .replace(/<[^>]*>/g, '')
//       .replace(/ /gi, ' ')
//       .replace(/&/gi, '&')
//       .replace(/</gi, '<')
//       .replace(/>/gi, '>')
//       .replace(/"/gi, '"')
//       .trim();

//     if (caption) cues.push({ start, end, text: caption });
//   }

//   return cues.sort((a, b) => a.start - b.start);
// };

// export default function WatchScreen() {
//   const params = useLocalSearchParams();
//   const router = useRouter();

//   const videoId = String(first(params.id) || '');
//   const imdbId = String(first(params.imdbId) || '');
//   const title = String(first(params.title) || 'Player');
//   const type = String(first(params.type) || '');
//   const season = String(first(params.season) || '1');
//   const episode = String(first(params.episode) || '1');
//   const isAnime = String(first(params.isAnime) || 'false') === 'true';

//   const isTV =
//     String(first(params.isTV) || 'false') === 'true' ||
//     type === 'tv';

//   const videoUri = first(params.videoUri);
//   const subtitleUri = first(params.subtitleUri);

//   const isOfflinePlayback =
//     type === 'local' || Boolean(videoUri);

//   const [subtitleCues, setSubtitleCues] = useState([]);
//   const [currentTime, setCurrentTime] = useState(0);
//   const [subtitleError, setSubtitleError] = useState(false);
//   const [webLoading, setWebLoading] = useState(true);
//   const [isFullscreen, setIsFullscreen] = useState(false);

//   const player = useVideoPlayer(
//     videoUri ? { uri: String(videoUri) } : null,
//     (videoPlayer) => {
//       if (videoUri) videoPlayer.play();
//     }
//   );

//   useEffect(() => {
//     return () => {
//       ScreenOrientation.unlockAsync().catch(() => {});
//     };
//   }, []);

//   const enterFullscreen = async () => {
//     setIsFullscreen(true);

//     try {
//       await ScreenOrientation.lockAsync(
//         ScreenOrientation.OrientationLock.LANDSCAPE
//       );
//     } catch (error) {
//       console.warn('Could not enable landscape mode:', error);
//     }
//   };

//   const exitFullscreen = async () => {
//     setIsFullscreen(false);

//     try {
//       await ScreenOrientation.lockAsync(
//         ScreenOrientation.OrientationLock.PORTRAIT_UP
//       );
//     } catch (error) {
//       console.warn('Could not restore portrait mode:', error);
//     }
//   };

//   useEffect(() => {
//     let active = true;

//     const loadSubtitles = async () => {
//       if (!subtitleUri) {
//         setSubtitleCues([]);
//         setSubtitleError(false);
//         return;
//       }

//       try {
//         const info = await FileSystem.getInfoAsync(String(subtitleUri));

//         if (!info.exists) {
//           if (active) setSubtitleError(true);
//           return;
//         }

//         const content = await FileSystem.readAsStringAsync(
//           String(subtitleUri)
//         );

//         const cues = parseSubtitles(content);

//         if (active) {
//           setSubtitleCues(cues);
//           setSubtitleError(cues.length === 0);
//         }
//       } catch (error) {
//         console.warn('Could not read downloaded subtitles:', error);

//         if (active) setSubtitleError(true);
//       }
//     };

//     loadSubtitles();

//     return () => {
//       active = false;
//     };
//   }, [subtitleUri]);

//   useEffect(() => {
//     if (!isOfflinePlayback || !player) return;

//     try {
//       player.timeUpdateEventInterval = 0.25;
//     } catch {}

//     const subscription = player.addListener('timeUpdate', (event) => {
//       setCurrentTime(Number(event.currentTime || 0));
//     });

//     return () => subscription.remove();
//   }, [isOfflinePlayback, player]);

//   const activeSubtitle = useMemo(
//     () =>
//       subtitleCues.find(
//         (cue) => currentTime >= cue.start && currentTime <= cue.end
//       )?.text || '',
//     [subtitleCues, currentTime]
//   );

//   const streamUrl = useMemo(() => {
//     const id = imdbId || videoId;

//     if (isOfflinePlayback || !id) return '';

//     if (isAnime) {
//       return `https://vidsrc.to/embed/anime/${id}/${season}/${episode}`;
//     }

//     if (isTV) {
//       return `https://vidsrc.to/embed/tv/${id}/${season}/${episode}`;
//     }

//     return `https://vidsrc.to/embed/movie/${id}`;
//   }, [
//     imdbId,
//     videoId,
//     isAnime,
//     isTV,
//     season,
//     episode,
//     isOfflinePlayback,
//   ]);

//   const html = useMemo(
//     () => `
//       <!DOCTYPE html>
//       <html>
//         <head>
//           <meta name="viewport" content="width=device-width, initial-scale=1.0">
//           <style>
//             * { box-sizing: border-box; }
//             html, body {
//               margin: 0;
//               padding: 0;
//               width: 100%;
//               height: 100%;
//               background: #000;
//               overflow: hidden;
//             }
//             iframe {
//               width: 100%;
//               height: 100%;
//               border: 0;
//             }
//           </style>
//         </head>
//         <body>
//           <iframe
//             src="${streamUrl}"
//             allowfullscreen
//             allow="autoplay; fullscreen; picture-in-picture">
//           </iframe>
//         </body>
//       </html>
//     `,
//     [streamUrl]
//   );

//   return (
//     <SafeAreaView
//       style={[
//         styles.container,
//         isFullscreen && styles.fullscreenContainer,
//       ]}
//     >
//       <StatusBar
//         barStyle="light-content"
//         backgroundColor="#0B0712"
//         hidden={isFullscreen}
//       />

//       {!isFullscreen && (
//         <View style={styles.header}>
//           <TouchableOpacity
//             onPress={() => router.back()}
//             style={styles.backButton}
//           >
//             <Text style={styles.backText}>‹</Text>
//           </TouchableOpacity>

//           <View style={styles.heading}>
//             <Text numberOfLines={1} style={styles.title}>
//               {title}
//             </Text>

//             {isTV && (
//               <Text style={styles.subtitle}>
//                 Season {season} • Episode {episode}
//               </Text>
//             )}
//           </View>
//         </View>
//       )}

//       <View
//         style={[
//           styles.playerContainer,
//           isFullscreen && styles.fullscreenPlayerContainer,
//         ]}
//       >
//         {isOfflinePlayback ? (
//           <>
//             <VideoView
//               player={player}
//               style={styles.video}
//               nativeControls
//               contentFit="contain"
//               allowsFullscreen
//               allowsPictureInPicture
//               onFullscreenEnter={enterFullscreen}
//               onFullscreenExit={exitFullscreen}
//             />

//             {activeSubtitle ? (
//               <View
//                 pointerEvents="none"
//                 style={[
//                   styles.captionContainer,
//                   isFullscreen && styles.fullscreenCaptionContainer,
//                 ]}
//               >
//                 <Text style={styles.captionText}>
//                   {activeSubtitle}
//                 </Text>
//               </View>
//             ) : null}
//           </>
//         ) : streamUrl ? (
//           <WebView
//             source={{ html }}
//             style={styles.video}
//             javaScriptEnabled
//             domStorageEnabled
//             allowsFullscreenVideo
//             mediaPlaybackRequiresUserAction={false}
//             onLoadStart={() => setWebLoading(true)}
//             onLoadEnd={() => setWebLoading(false)}
//           />
//         ) : (
//           <View style={styles.message}>
//             <Text style={styles.messageText}>
//               No playable video was provided.
//             </Text>
//           </View>
//         )}

//         {webLoading && !isOfflinePlayback && streamUrl ? (
//           <View style={styles.loadingOverlay}>
//             <ActivityIndicator size="large" color="#7F56D9" />
//             <Text style={styles.loadingText}>Loading Stream...</Text>
//           </View>
//         ) : null}
//       </View>

//       {isOfflinePlayback && !isFullscreen ? (
//         <View style={styles.offlineInfo}>
//           <Text style={styles.infoText}>
//             {subtitleUri && !subtitleError
//               ? `English subtitles loaded • ${subtitleCues.length} captions`
//               : 'Playing downloaded video offline'}
//           </Text>

//           {subtitleUri && subtitleError ? (
//             <Text style={styles.warningText}>
//               The subtitle file could not be read.
//             </Text>
//           ) : null}
//         </View>
//       ) : null}
//     </SafeAreaView>
//   );
// }

// const styles = StyleSheet.create({
//   container: {
//     flex: 1,
//     backgroundColor: '#0B0712',
//   },
//   fullscreenContainer: {
//     justifyContent: 'center',
//   },
//   header: {
//     minHeight: 66,
//     paddingHorizontal: 14,
//     flexDirection: 'row',
//     alignItems: 'center',
//     gap: 12,
//   },
//   backButton: {
//     width: 40,
//     height: 40,
//     borderRadius: 20,
//     alignItems: 'center',
//     justifyContent: 'center',
//     backgroundColor: '#1A1226',
//   },
//   backText: {
//     color: '#FFFFFF',
//     fontSize: 32,
//     lineHeight: 35,
//   },
//   heading: {
//     flex: 1,
//   },
//   title: {
//     color: '#FFFFFF',
//     fontSize: 17,
//     fontWeight: '700',
//   },
//   subtitle: {
//     color: '#B5A8C9',
//     fontSize: 12,
//     marginTop: 3,
//   },
//   playerContainer: {
//     width: '100%',
//     aspectRatio: 16 / 9,
//     backgroundColor: '#000000',
//     justifyContent: 'center',
//   },
//   fullscreenPlayerContainer: {
//     width: '100%',
//     height: '100%',
//     aspectRatio: undefined,
//     flex: 1,
//   },
//   video: {
//     width: '100%',
//     height: '100%',
//     backgroundColor: '#000000',
//   },
//   captionContainer: {
//     position: 'absolute',
//     left: 18,
//     right: 18,
//     bottom: 54,
//     alignItems: 'center',
//   },
//   fullscreenCaptionContainer: {
//     bottom: 40,
//   },
//   captionText: {
//     overflow: 'hidden',
//     color: '#FFFFFF',
//     backgroundColor: 'rgba(0,0,0,0.82)',
//     paddingHorizontal: 10,
//     paddingVertical: 6,
//     borderRadius: 5,
//     textAlign: 'center',
//     fontSize: 17,
//     lineHeight: 24,
//     fontWeight: '600',
//     textShadowColor: '#000000',
//     textShadowRadius: 2,
//   },
//   loadingOverlay: {
//     ...StyleSheet.absoluteFillObject,
//     alignItems: 'center',
//     justifyContent: 'center',
//     backgroundColor: 'rgba(0,0,0,0.65)',
//   },
//   loadingText: {
//     color: '#FFFFFF',
//     marginTop: 12,
//   },
//   message: {
//     flex: 1,
//     alignItems: 'center',
//     justifyContent: 'center',
//     padding: 20,
//   },
//   messageText: {
//     color: '#FFFFFF',
//     textAlign: 'center',
//   },
//   offlineInfo: {
//     padding: 14,
//   },
//   infoText: {
//     color: '#B5A8C9',
//     fontSize: 13,
//   },
//   warningText: {
//     color: '#F0B76B',
//     fontSize: 12,
//     marginTop: 5,
//   },
// });























// import { Ionicons } from "@expo/vector-icons";
// import { useLocalSearchParams, useRouter } from "expo-router";
// import * as FileSystem from "expo-file-system/legacy";
// import * as ScreenOrientation from "expo-screen-orientation";
// import { useVideoPlayer, VideoView } from "expo-video";
// import { useEffect, useMemo, useState } from "react";
// import {
//   ActivityIndicator,
//   StatusBar,
//   StyleSheet,
//   Text,
//   TouchableOpacity,
//   View,
// } from "react-native";
// import { SafeAreaView } from "react-native-safe-area-context";
// import { resolveDownloadUrl } from "../app/services/downloadManager";

// const first = (value) => {
//   if (Array.isArray(value)) return value[0];
//   return value;
// };

// const toBoolean = (value) =>
//   value === true || value === "true" || value === "1";

// const parseTimestamp = (value) => {
//   const match = String(value || "")
//     .trim()
//     .match(/(?:(\d{1,2}):)?(\d{1,2}):(\d{2})[,.](\d{1,3})/);

//   if (!match) return 0;

//   const hours = Number(match[1] || 0);
//   const minutes = Number(match[2] || 0);
//   const seconds = Number(match[3] || 0);
//   const milliseconds = Number(String(match[4]).padEnd(3, "0"));

//   return hours * 3600 + minutes * 60 + seconds + milliseconds / 1000;
// };

// const parseSubtitles = (content) => {
//   if (!content) return [];

//   return content
//     .replace(/^\uFEFF/, "")
//     .replace(/\r/g, "")
//     .split(/\n\s*\n/)
//     .map((block) => {
//       const lines = block
//         .split("\n")
//         .map((line) => line.trim())
//         .filter(Boolean);

//       const timeIndex = lines.findIndex((line) => line.includes("-->"));

//       if (timeIndex === -1) return null;

//       const times = lines[timeIndex].split("-->");

//       if (times.length < 2) return null;

//       const start = parseTimestamp(times[0]);
//       const end = parseTimestamp(times[1].split(/\s+/)[0]);

//       const text = lines
//         .slice(timeIndex + 1)
//         .join("\n")
//         .replace(/<[^>]*>/g, "")
//         .replace(/&nbsp;/gi, " ")
//         .replace(/&amp;/gi, "&")
//         .replace(/&lt;/gi, "<")
//         .replace(/&gt;/gi, ">")
//         .replace(/&quot;/gi, '"')
//         .replace(/&#39;/gi, "'")
//         .trim();

//       if (!text || end <= start) return null;

//       return { start, end, text };
//     })
//     .filter(Boolean);
// };

// export default function WatchScreen() {
//   const params = useLocalSearchParams();
//   const router = useRouter();

//   const videoId = String(first(params.id) || "");
//   const imdbId = String(first(params.imdbId) || "");
//   const title = String(first(params.title) || "Player");
//   const year = String(first(params.year) || "");
//   const type = String(first(params.type) || "");
//   const videoUri = String(first(params.videoUri) || "");
//   const subtitleUri = String(first(params.subtitleUri) || "");
//   const season = Math.max(1, Number(first(params.season) || 1));
//   const episode = Math.max(1, Number(first(params.episode) || 1));
//   const isTV = toBoolean(first(params.isTV));
//   const isAnime = toBoolean(first(params.isAnime));

//   const isOfflinePlayback = type === "local" || Boolean(videoUri);

//   const [loading, setLoading] = useState(true);
//   const [errorMessage, setErrorMessage] = useState("");
//   const [subtitleCues, setSubtitleCues] = useState([]);
//   const [currentTime, setCurrentTime] = useState(0);
//   const [showSubtitles, setShowSubtitles] = useState(true);
//   const [isFullscreen, setIsFullscreen] = useState(false);
//   const [playbackReady, setPlaybackReady] = useState(false);

//   const player = useVideoPlayer(null, (videoPlayer) => {
//     videoPlayer.timeUpdateEventInterval = 0.5;
//   });

//   const subtitleText = useMemo(() => {
//     if (!showSubtitles) return "";

//     const cue = subtitleCues.find(
//       (item) => currentTime >= item.start && currentTime <= item.end
//     );

//     return cue?.text || "";
//   }, [subtitleCues, currentTime, showSubtitles]);

//   useEffect(() => {
//     let active = true;

//     const loadPlayback = async () => {
//       setLoading(true);
//       setErrorMessage("");
//       setPlaybackReady(false);
//       setCurrentTime(0);
//       setSubtitleCues([]);

//       try {
//         let playbackUri = "";
//         let captionUri = subtitleUri || "";

//         if (isOfflinePlayback) {
//           if (!videoUri) {
//             throw new Error("The downloaded video file could not be found.");
//           }

//           const fileInfo = await FileSystem.getInfoAsync(videoUri);

//           if (!fileInfo.exists || Number(fileInfo.size || 0) <= 0) {
//             throw new Error("This downloaded video file is no longer available.");
//           }

//           playbackUri = videoUri;
//         } else {
//           if (!title.trim()) {
//             throw new Error("A movie or series title is required.");
//           }

//           const resolved = await resolveDownloadUrl({
//             title,
//             year: year ? Number(year) : undefined,
//             resolution: 720,
//             mediaType: isTV ? "tv" : "movie",
//             season: isTV ? season : 1,
//             episode: isTV ? episode : 1,
//           });

//           playbackUri = resolved.download_url;

//           if (resolved.subtitle_url) {
//             captionUri = resolved.subtitle_url;
//           }
//         }

//         if (!active) return;

//         if (captionUri) {
//           try {
//             let subtitleContent = "";

//             if (/^https:\/\//i.test(captionUri)) {
//               const response = await fetch(captionUri);

//               if (response.ok) {
//                 subtitleContent = await response.text();
//               }
//             } else {
//               const subtitleInfo =
//                 await FileSystem.getInfoAsync(captionUri);

//               if (subtitleInfo.exists) {
//                 subtitleContent = await FileSystem.readAsStringAsync(
//                   captionUri
//                 );
//               }
//             }

//             if (active && subtitleContent) {
//               setSubtitleCues(parseSubtitles(subtitleContent));
//             }
//           } catch {
//             if (active) setSubtitleCues([]);
//           }
//         }

//         if (!active) return;

//         await player.replaceAsync({ uri: playbackUri });

//         if (!active) return;

//         player.play();
//         setPlaybackReady(true);
//         setLoading(false);
//       } catch (error) {
//         if (!active) return;

//         setErrorMessage(
//           error?.message || "Unable to load this video. Please try again."
//         );
//         setLoading(false);
//       }
//     };

//     loadPlayback();

//     return () => {
//       active = false;
//     };
//   }, [
//     videoId,
//     imdbId,
//     title,
//     year,
//     type,
//     videoUri,
//     subtitleUri,
//     isOfflinePlayback,
//     isTV,
//     isAnime,
//     season,
//     episode,
//     player,
//   ]);

//   useEffect(() => {
//     const subscription = player.addListener("timeUpdate", (event) => {
//       setCurrentTime(Number(event?.currentTime ?? player.currentTime ?? 0));
//     });

//     return () => subscription.remove();
//   }, [player]);

//   useEffect(() => {
//     return () => {
//       ScreenOrientation.lockAsync(
//         ScreenOrientation.OrientationLock.PORTRAIT_UP
//       ).catch(() => {});
//     };
//   }, []);

//   const toggleFullscreen = async () => {
//     try {
//       if (isFullscreen) {
//         await ScreenOrientation.lockAsync(
//           ScreenOrientation.OrientationLock.PORTRAIT_UP
//         );
//         setIsFullscreen(false);
//       } else {
//         await ScreenOrientation.lockAsync(
//           ScreenOrientation.OrientationLock.LANDSCAPE
//         );
//         setIsFullscreen(true);
//       }
//     } catch {
//       setIsFullscreen((previous) => !previous);
//     }
//   };

//   const goBack = () => {
//     if (router.canGoBack()) {
//       router.back();
//     } else {
//       router.replace("/(tabs)/home");
//     }
//   };

//   return (
//     <SafeAreaView
//       style={[styles.container, isFullscreen && styles.fullscreenContainer]}
//       edges={isFullscreen ? [] : ["top", "bottom"]}
//     >
//       <StatusBar
//         hidden={isFullscreen}
//         backgroundColor="#0B0712"
//         barStyle="light-content"
//       />

//       {!isFullscreen && (
//         <View style={styles.header}>
//           <TouchableOpacity
//             onPress={goBack}
//             style={styles.backButton}
//             activeOpacity={0.75}
//           >
//             <Ionicons name="arrow-back" size={25} color="#FFFFFF" />
//           </TouchableOpacity>

//           <View style={styles.headerText}>
//             <Text style={styles.title} numberOfLines={1}>
//               {title}
//             </Text>

//             {isTV && (
//               <Text style={styles.subtitle}>
//                 Season {season} • Episode {episode}
//                 {isAnime ? " • Anime" : ""}
//               </Text>
//             )}
//           </View>

//           <TouchableOpacity
//             onPress={() => setShowSubtitles((previous) => !previous)}
//             style={styles.headerButton}
//             activeOpacity={0.75}
//           >
//             <Ionicons
//               name={showSubtitles ? "chatbox-ellipses" : "chatbox-ellipses-outline"}
//               size={22}
//               color={showSubtitles ? "#7F56D9" : "#FFFFFF"}
//             />
//           </TouchableOpacity>
//         </View>
//       )}

//       <View
//         style={[
//           styles.playerContainer,
//           isFullscreen && styles.fullscreenPlayer,
//         ]}
//       >
//         {playbackReady && (
//           <VideoView
//             player={player}
//             style={styles.video}
//             nativeControls
//             contentFit="contain"
//             allowsFullscreen
//             allowsPictureInPicture={false}
//             onFullscreenEnter={() => setIsFullscreen(true)}
//             onFullscreenExit={() => setIsFullscreen(false)}
//           />
//         )}

//         {subtitleText !== "" && playbackReady && (
//           <View pointerEvents="none" style={styles.captionContainer}>
//             <Text style={styles.captionText}>{subtitleText}</Text>
//           </View>
//         )}

//         {loading && (
//           <View style={styles.overlay}>
//             <ActivityIndicator size="large" color="#7F56D9" />

//             <Text style={styles.loadingText}>
//               {isOfflinePlayback ? "Opening downloaded video..." : "Loading Stream..."}
//             </Text>
//           </View>
//         )}

//         {!!errorMessage && !loading && (
//           <View style={styles.errorContainer}>
//             <Ionicons
//               name="alert-circle-outline"
//               size={48}
//               color="#7F56D9"
//             />

//             <Text style={styles.errorTitle}>Unable to play video</Text>

//             <Text style={styles.errorText}>{errorMessage}</Text>

//             <TouchableOpacity
//               style={styles.retryButton}
//               onPress={() => {
//                 setPlaybackReady(false);
//                 setErrorMessage("");
//                 setLoading(true);
//                 router.replace({
//                   pathname: "/watch",
//                   params: {
//                     id: videoId,
//                     imdbId,
//                     title,
//                     year,
//                     type,
//                     videoUri,
//                     subtitleUri,
//                     isTV: String(isTV),
//                     isAnime: String(isAnime),
//                     season: String(season),
//                     episode: String(episode),
//                   },
//                 });
//               }}
//               activeOpacity={0.8}
//             >
//               <Ionicons name="refresh" size={18} color="#FFFFFF" />
//               <Text style={styles.retryText}>Try Again</Text>
//             </TouchableOpacity>
//           </View>
//         )}

//         {playbackReady && (
//           <TouchableOpacity
//             style={[
//               styles.fullscreenButton,
//               isFullscreen && styles.fullscreenButtonActive,
//             ]}
//             onPress={toggleFullscreen}
//             activeOpacity={0.8}
//           >
//             <Ionicons
//               name={isFullscreen ? "contract-outline" : "expand-outline"}
//               size={21}
//               color="#FFFFFF"
//             />
//           </TouchableOpacity>
//         )}
//       </View>

//       {!isFullscreen && (
//         <View style={styles.footer}>
//           <View style={styles.statusRow}>
//             <View style={styles.statusDot} />

//             <Text style={styles.statusText}>
//               {isOfflinePlayback ? "Offline Playback" : "Stream"}
//             </Text>

//             {subtitleCues.length > 0 && (
//               <View style={styles.captionBadge}>
//                 <Ionicons
//                   name="chatbox-ellipses-outline"
//                   size={13}
//                   color="#C7B2FF"
//                 />
//                 <Text style={styles.captionBadgeText}>Subtitles available</Text>
//               </View>
//             )}
//           </View>

//           <Text style={styles.footerHint}>
//             {isOfflinePlayback
//               ? "Playing from your downloaded files"
//               : "Streaming directly from your resolved video source"}
//           </Text>
//         </View>
//       )}
//     </SafeAreaView>
//   );
// }

// const styles = StyleSheet.create({
//   container: {
//     flex: 1,
//     backgroundColor: "#0B0712",
//   },
//   fullscreenContainer: {
//     padding: 0,
//   },
//   header: {
//     minHeight: 66,
//     flexDirection: "row",
//     alignItems: "center",
//     paddingHorizontal: 14,
//     gap: 12,
//   },
//   backButton: {
//     width: 40,
//     height: 40,
//     borderRadius: 20,
//     alignItems: "center",
//     justifyContent: "center",
//     backgroundColor: "#191225",
//   },
//   headerText: {
//     flex: 1,
//     justifyContent: "center",
//   },
//   title: {
//     color: "#FFFFFF",
//     fontSize: 16,
//     fontWeight: "700",
//   },
//   subtitle: {
//     color: "#9E96B0",
//     fontSize: 12,
//     marginTop: 4,
//   },
//   headerButton: {
//     width: 40,
//     height: 40,
//     borderRadius: 20,
//     alignItems: "center",
//     justifyContent: "center",
//     backgroundColor: "#191225",
//   },
//   playerContainer: {
//     flex: 1,
//     minHeight: 220,
//     backgroundColor: "#000000",
//     justifyContent: "center",
//     alignItems: "center",
//     overflow: "hidden",
//   },
//   fullscreenPlayer: {
//     flex: 1,
//     width: "100%",
//   },
//   video: {
//     width: "100%",
//     height: "100%",
//   },
//   overlay: {
//     ...StyleSheet.absoluteFillObject,
//     alignItems: "center",
//     justifyContent: "center",
//     backgroundColor: "#0B0712",
//     padding: 24,
//   },
//   loadingText: {
//     color: "#FFFFFF",
//     fontSize: 14,
//     marginTop: 14,
//   },
//   errorContainer: {
//     ...StyleSheet.absoluteFillObject,
//     alignItems: "center",
//     justifyContent: "center",
//     backgroundColor: "#0B0712",
//     paddingHorizontal: 28,
//   },
//   errorTitle: {
//     color: "#FFFFFF",
//     fontSize: 19,
//     fontWeight: "700",
//     marginTop: 16,
//     textAlign: "center",
//   },
//   errorText: {
//     color: "#B9B1C8",
//     fontSize: 13,
//     lineHeight: 20,
//     textAlign: "center",
//     marginTop: 10,
//   },
//   retryButton: {
//     flexDirection: "row",
//     alignItems: "center",
//     justifyContent: "center",
//     gap: 8,
//     marginTop: 22,
//     paddingHorizontal: 22,
//     paddingVertical: 12,
//     borderRadius: 10,
//     backgroundColor: "#7F56D9",
//   },
//   retryText: {
//     color: "#FFFFFF",
//     fontWeight: "700",
//     fontSize: 14,
//   },
//   captionContainer: {
//     position: "absolute",
//     left: 18,
//     right: 18,
//     bottom: 64,
//     alignItems: "center",
//     justifyContent: "center",
//   },
//   captionText: {
//     color: "#FFFFFF",
//     backgroundColor: "rgba(0,0,0,0.78)",
//     fontSize: 17,
//     lineHeight: 25,
//     textAlign: "center",
//     paddingHorizontal: 10,
//     paddingVertical: 5,
//     borderRadius: 5,
//     overflow: "hidden",
//   },
//   fullscreenButton: {
//     position: "absolute",
//     right: 12,
//     top: 12,
//     width: 38,
//     height: 38,
//     borderRadius: 19,
//     backgroundColor: "rgba(15,10,23,0.8)",
//     alignItems: "center",
//     justifyContent: "center",
//   },
//   fullscreenButtonActive: {
//     top: 12,
//     right: 12,
//   },
//   footer: {
//     paddingHorizontal: 18,
//     paddingVertical: 17,
//     minHeight: 84,
//   },
//   statusRow: {
//     flexDirection: "row",
//     alignItems: "center",
//     gap: 8,
//   },
//   statusDot: {
//     width: 8,
//     height: 8,
//     borderRadius: 4,
//     backgroundColor: "#7F56D9",
//   },
//   statusText: {
//     color: "#FFFFFF",
//     fontSize: 13,
//     fontWeight: "600",
//   },
//   captionBadge: {
//     marginLeft: "auto",
//     flexDirection: "row",
//     alignItems: "center",
//     gap: 5,
//     backgroundColor: "#211635",
//     paddingHorizontal: 9,
//     paddingVertical: 5,
//     borderRadius: 12,
//   },
//   captionBadgeText: {
//     color: "#C7B2FF",
//     fontSize: 10,
//   },
//   footerHint: {
//     color: "#8F879E",
//     fontSize: 12,
//     marginTop: 9,
//   },
// });





import { Ionicons } from "@expo/vector-icons";
import { useLocalSearchParams, useRouter } from "expo-router";
import * as FileSystem from "expo-file-system/legacy";
import * as ScreenOrientation from "expo-screen-orientation";
import { useVideoPlayer, VideoView } from "expo-video";
import { useEffect, useMemo, useState } from "react";
import {
  ActivityIndicator,
  StatusBar,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { resolveStreamingUrl } from "../app/services/downloadManager";

const first = (value) => {
  if (Array.isArray(value)) return value[0];
  return value;
};

const toBoolean = (value) =>
  value === true || value === "true" || value === "1";

const parseTimestamp = (value) => {
  const match = String(value || "")
    .trim()
    .match(/(?:(\d{1,2}):)?(\d{1,2}):(\d{2})[,.](\d{1,3})/);

  if (!match) return 0;

  const hours = Number(match[1] || 0);
  const minutes = Number(match[2] || 0);
  const seconds = Number(match[3] || 0);
  const milliseconds = Number(String(match[4]).padEnd(3, "0"));

  return hours * 3600 + minutes * 60 + seconds + milliseconds / 1000;
};

const parseSubtitles = (content) => {
  if (!content) return [];

  return content
    .replace(/^\uFEFF/, "")
    .replace(/\r/g, "")
    .split(/\n\s*\n/)
    .map((block) => {
      const lines = block
        .split("\n")
        .map((line) => line.trim())
        .filter(Boolean);

      const timeIndex = lines.findIndex((line) => line.includes("-->"));

      if (timeIndex === -1) return null;

      const times = lines[timeIndex].split("-->");

      if (times.length < 2) return null;

      const start = parseTimestamp(times[0]);
      const end = parseTimestamp(times[1].split(/\s+/)[0]);

      const text = lines
        .slice(timeIndex + 1)
        .join("\n")
        .replace(/<[^>]*>/g, "")
        .replace(/&nbsp;/gi, " ")
        .replace(/&amp;/gi, "&")
        .replace(/&lt;/gi, "<")
        .replace(/&gt;/gi, ">")
        .replace(/&quot;/gi, '"')
        .replace(/&#39;/gi, "'")
        .trim();

      if (!text || end <= start) return null;

      return { start, end, text };
    })
    .filter(Boolean);
};

export default function WatchScreen() {
  const params = useLocalSearchParams();
  const router = useRouter();

  const videoId = String(first(params.id) || "");
  const imdbId = String(first(params.imdbId) || "");
  const title = String(first(params.title) || "Player");
  const year = String(first(params.year) || "");
  const type = String(first(params.type) || "");
  const videoUri = String(first(params.videoUri) || "");
  const subtitleUri = String(first(params.subtitleUri) || "");
  const season = Math.max(1, Number(first(params.season) || 1));
  const episode = Math.max(1, Number(first(params.episode) || 1));
  const isTV = toBoolean(first(params.isTV));
  const isAnime = toBoolean(first(params.isAnime));

  const isOfflinePlayback = type === "local" || Boolean(videoUri);

  const [loading, setLoading] = useState(true);
  const [errorMessage, setErrorMessage] = useState("");
  const [subtitleCues, setSubtitleCues] = useState([]);
  const [currentTime, setCurrentTime] = useState(0);
  const [showSubtitles, setShowSubtitles] = useState(true);
  const [isFullscreen, setIsFullscreen] = useState(false);
  const [playbackReady, setPlaybackReady] = useState(false);

  const player = useVideoPlayer(null, (videoPlayer) => {
    videoPlayer.timeUpdateEventInterval = 0.5;
  });

  const subtitleText = useMemo(() => {
    if (!showSubtitles) return "";

    const cue = subtitleCues.find(
      (item) => currentTime >= item.start && currentTime <= item.end
    );

    return cue?.text || "";
  }, [subtitleCues, currentTime, showSubtitles]);

  useEffect(() => {
    let active = true;

    const loadPlayback = async () => {
      setLoading(true);
      setErrorMessage("");
      setPlaybackReady(false);
      setCurrentTime(0);
      setSubtitleCues([]);

      try {
        let playbackUri = "";
        let captionUri = subtitleUri || "";

        if (isOfflinePlayback) {
          // Untouched offline playback logic
          if (!videoUri) {
            throw new Error("The downloaded video file could not be found.");
          }

          const fileInfo = await FileSystem.getInfoAsync(videoUri);

          if (!fileInfo.exists || Number(fileInfo.size || 0) <= 0) {
            throw new Error("This downloaded video file is no longer available.");
          }

          playbackUri = videoUri;
        } else {
          // Updated online streaming using resolveStreamingUrl
          if (!title.trim()) {
            throw new Error("A movie or series title is required.");
          }

          playbackUri = await resolveStreamingUrl({
            title,
            year: year ? Number(year) : undefined,
            resolution: 720,
            mediaType: isTV ? "tv" : "movie",
            season: isTV ? season : 1,
            episode: isTV ? episode : 1,
          });
        }

        if (!active) return;

        if (captionUri) {
          try {
            let subtitleContent = "";

            if (/^https:\/\//i.test(captionUri)) {
              const response = await fetch(captionUri);

              if (response.ok) {
                subtitleContent = await response.text();
              }
            } else {
              const subtitleInfo =
                await FileSystem.getInfoAsync(captionUri);

              if (subtitleInfo.exists) {
                subtitleContent = await FileSystem.readAsStringAsync(
                  captionUri
                );
              }
            }

            if (active && subtitleContent) {
              setSubtitleCues(parseSubtitles(subtitleContent));
            }
          } catch {
            if (active) setSubtitleCues([]);
          }
        }

        if (!active) return;

        await player.replaceAsync({ uri: playbackUri });

        if (!active) return;

        player.play();
        setPlaybackReady(true);
        setLoading(false);
      } catch (error) {
        if (!active) return;

        setErrorMessage(
          error?.message || "Unable to load this video. Please try again."
        );
        setLoading(false);
      }
    };

    loadPlayback();

    return () => {
      active = false;
    };
  }, [
    videoId,
    imdbId,
    title,
    year,
    type,
    videoUri,
    subtitleUri,
    isOfflinePlayback,
    isTV,
    isAnime,
    season,
    episode,
    player,
  ]);

  useEffect(() => {
    const subscription = player.addListener("timeUpdate", (event) => {
      setCurrentTime(Number(event?.currentTime ?? player.currentTime ?? 0));
    });

    return () => subscription.remove();
  }, [player]);

  useEffect(() => {
    return () => {
      ScreenOrientation.lockAsync(
        ScreenOrientation.OrientationLock.PORTRAIT_UP
      ).catch(() => {});
    };
  }, []);

  const toggleFullscreen = async () => {
    try {
      if (isFullscreen) {
        await ScreenOrientation.lockAsync(
          ScreenOrientation.OrientationLock.PORTRAIT_UP
        );
        setIsFullscreen(false);
      } else {
        await ScreenOrientation.lockAsync(
          ScreenOrientation.OrientationLock.LANDSCAPE
        );
        setIsFullscreen(true);
      }
    } catch {
      setIsFullscreen((previous) => !previous);
    }
  };

  const goBack = () => {
    if (router.canGoBack()) {
      router.back();
    } else {
      router.replace("/(tabs)/home");
    }
  };

  return (
    <SafeAreaView
      style={[styles.container, isFullscreen && styles.fullscreenContainer]}
      edges={isFullscreen ? [] : ["top", "bottom"]}
    >
      <StatusBar
        hidden={isFullscreen}
        backgroundColor="#0B0712"
        barStyle="light-content"
      />

      {!isFullscreen && (
        <View style={styles.header}>
          <TouchableOpacity
            onPress={goBack}
            style={styles.backButton}
            activeOpacity={0.75}
          >
            <Ionicons name="arrow-back" size={25} color="#FFFFFF" />
          </TouchableOpacity>

          <View style={styles.headerText}>
            <Text style={styles.title} numberOfLines={1}>
              {title}
            </Text>

            {isTV && (
              <Text style={styles.subtitle}>
                Season {season} • Episode {episode}
                {isAnime ? " • Anime" : ""}
              </Text>
            )}
          </View>

          <TouchableOpacity
            onPress={() => setShowSubtitles((previous) => !previous)}
            style={styles.headerButton}
            activeOpacity={0.75}
          >
            <Ionicons
              name={showSubtitles ? "chatbox-ellipses" : "chatbox-ellipses-outline"}
              size={22}
              color={showSubtitles ? "#7F56D9" : "#FFFFFF"}
            />
          </TouchableOpacity>
        </View>
      )}

      <View
        style={[
          styles.playerContainer,
          isFullscreen && styles.fullscreenPlayer,
        ]}
      >
        {playbackReady && (
          <VideoView
            player={player}
            style={styles.video}
            nativeControls
            contentFit="contain"
            allowsFullscreen
            allowsPictureInPicture={false}
            onFullscreenEnter={() => setIsFullscreen(true)}
            onFullscreenExit={() => setIsFullscreen(false)}
          />
        )}

        {subtitleText !== "" && playbackReady && (
          <View pointerEvents="none" style={styles.captionContainer}>
            <Text style={styles.captionText}>{subtitleText}</Text>
          </View>
        )}

        {loading && (
          <View style={styles.overlay}>
            <ActivityIndicator size="large" color="#7F56D9" />

            <Text style={styles.loadingText}>
              {isOfflinePlayback ? "Opening downloaded video..." : "Resolving Streaming URL..."}
            </Text>
          </View>
        )}

        {!!errorMessage && !loading && (
          <View style={styles.errorContainer}>
            <Ionicons
              name="alert-circle-outline"
              size={48}
              color="#7F56D9"
            />

            <Text style={styles.errorTitle}>Unable to play video</Text>

            <Text style={styles.errorText}>{errorMessage}</Text>

            <TouchableOpacity
              style={styles.retryButton}
              onPress={() => {
                setPlaybackReady(false);
                setErrorMessage("");
                setLoading(true);
                router.replace({
                  pathname: "/watch",
                  params: {
                    id: videoId,
                    imdbId,
                    title,
                    year,
                    type,
                    videoUri,
                    subtitleUri,
                    isTV: String(isTV),
                    isAnime: String(isAnime),
                    season: String(season),
                    episode: String(episode),
                  },
                });
              }}
              activeOpacity={0.8}
            >
              <Ionicons name="refresh" size={18} color="#FFFFFF" />
              <Text style={styles.retryText}>Try Again</Text>
            </TouchableOpacity>
          </View>
        )}

        {playbackReady && (
          <TouchableOpacity
            style={[
              styles.fullscreenButton,
              isFullscreen && styles.fullscreenButtonActive,
            ]}
            onPress={toggleFullscreen}
            activeOpacity={0.8}
          >
            <Ionicons
              name={isFullscreen ? "contract-outline" : "expand-outline"}
              size={21}
              color="#FFFFFF"
            />
          </TouchableOpacity>
        )}
      </View>

      {!isFullscreen && (
        <View style={styles.footer}>
          <View style={styles.statusRow}>
            <View style={styles.statusDot} />

            <Text style={styles.statusText}>
              {isOfflinePlayback ? "Offline Playback" : "Resolved Streaming"}
            </Text>

            {subtitleCues.length > 0 && (
              <View style={styles.captionBadge}>
                <Ionicons
                  name="chatbox-ellipses-outline"
                  size={13}
                  color="#C7B2FF"
                />
                <Text style={styles.captionBadgeText}>Subtitles available</Text>
              </View>
            )}
          </View>

          <Text style={styles.footerHint}>
            {isOfflinePlayback
              ? "Playing from your downloaded files"
              : "Stream URL fetched dynamically via backend resolver"}
          </Text>
        </View>
      )}
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: "#0B0712",
  },
  fullscreenContainer: {
    padding: 0,
  },
  header: {
    minHeight: 66,
    flexDirection: "row",
    alignItems: "center",
    paddingHorizontal: 14,
    gap: 12,
  },
  backButton: {
    width: 40,
    height: 40,
    borderRadius: 20,
    alignItems: "center",
    justifyContent: "center",
    backgroundColor: "#191225",
  },
  headerText: {
    flex: 1,
    justifyContent: "center",
  },
  title: {
    color: "#FFFFFF",
    fontSize: 16,
    fontWeight: "700",
  },
  subtitle: {
    color: "#9E96B0",
    fontSize: 12,
    marginTop: 4,
  },
  headerButton: {
    width: 40,
    height: 40,
    borderRadius: 20,
    alignItems: "center",
    justifyContent: "center",
    backgroundColor: "#191225",
  },
  playerContainer: {
    flex: 1,
    minHeight: 220,
    backgroundColor: "#000000",
    justifyContent: "center",
    alignItems: "center",
    overflow: "hidden",
  },
  fullscreenPlayer: {
    flex: 1,
    width: "100%",
  },
  video: {
    width: "100%",
    height: "100%",
  },
  overlay: {
    ...StyleSheet.absoluteFillObject,
    alignItems: "center",
    justifyContent: "center",
    backgroundColor: "#0B0712",
    padding: 24,
  },
  loadingText: {
    color: "#FFFFFF",
    fontSize: 14,
    marginTop: 14,
  },
  errorContainer: {
    ...StyleSheet.absoluteFillObject,
    alignItems: "center",
    justifyContent: "center",
    backgroundColor: "#0B0712",
    paddingHorizontal: 28,
  },
  errorTitle: {
    color: "#FFFFFF",
    fontSize: 19,
    fontWeight: "700",
    marginTop: 16,
    textAlign: "center",
  },
  errorText: {
    color: "#B9B1C8",
    fontSize: 13,
    lineHeight: 20,
    textAlign: "center",
    marginTop: 10,
  },
  retryButton: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: 8,
    marginTop: 22,
    paddingHorizontal: 22,
    paddingVertical: 12,
    borderRadius: 10,
    backgroundColor: "#7F56D9",
  },
  retryText: {
    color: "#FFFFFF",
    fontWeight: "700",
    fontSize: 14,
  },
  captionContainer: {
    position: "absolute",
    left: 18,
    right: 18,
    bottom: 64,
    alignItems: "center",
    justifyContent: "center",
  },
  captionText: {
    color: "#FFFFFF",
    backgroundColor: "rgba(0,0,0,0.78)",
    fontSize: 17,
    lineHeight: 25,
    textAlign: "center",
    paddingHorizontal: 10,
    paddingVertical: 5,
    borderRadius: 5,
    overflow: "hidden",
  },
  fullscreenButton: {
    position: "absolute",
    right: 12,
    top: 12,
    width: 38,
    height: 38,
    borderRadius: 19,
    backgroundColor: "rgba(15,10,23,0.8)",
    alignItems: "center",
    justifyContent: "center",
  },
  fullscreenButtonActive: {
    top: 12,
    right: 12,
  },
  footer: {
    paddingHorizontal: 18,
    paddingVertical: 17,
    minHeight: 84,
  },
  statusRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: 8,
  },
  statusDot: {
    width: 8,
    height: 8,
    borderRadius: 4,
    backgroundColor: "#7F56D9",
  },
  statusText: {
    color: "#FFFFFF",
    fontSize: 13,
    fontWeight: "600",
  },
  captionBadge: {
    marginLeft: "auto",
    flexDirection: "row",
    alignItems: "center",
    gap: 5,
    backgroundColor: "#211635",
    paddingHorizontal: 9,
    paddingVertical: 5,
    borderRadius: 12,
  },
  captionBadgeText: {
    color: "#C7B2FF",
    fontSize: 10,
  },
  footerHint: {
    color: "#8F879E",
    fontSize: 12,
    marginTop: 9,
  },
});