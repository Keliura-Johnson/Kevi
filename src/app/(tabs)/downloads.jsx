

// import React, { useState, useEffect, useRef } from 'react';
// import {
//   StyleSheet,
//   Text,
//   View,
//   ImageBackground,
//   Image,
//   TouchableOpacity,
//   ScrollView,
//   StatusBar,
//   Modal,
//   Alert,
// } from 'react-native';
// import { SafeAreaView } from 'react-native-safe-area-context';
// import { Ionicons, Feather, MaterialCommunityIcons } from '@expo/vector-icons';
// import { useLocalSearchParams, useRouter } from 'expo-router';
// import * as Sharing from 'expo-sharing';
// import { onAuthStateChanged } from 'firebase/auth';
// import { useTheme } from '../../context/ThemeContext';
// import { auth } from '../../firebaseConfig';
// import {
//   getSavedDownloads,
//   saveCompletedDownload,
//   deleteDownloadFile,
//   startVideoDownload,
//   getDownloadKey,
// } from '../services/downloadManager';

// export default function DownloadsScreen() {
//   const { colors, theme } = useTheme();
//   const isDark = theme === 'dark';
//   const params = useLocalSearchParams();
//   const router = useRouter();

//   const [userId, setUserId] = useState(null);
//   const [inProgressList, setInProgressList] = useState([]);
//   const [completedList, setCompletedList] = useState([]);
//   const [selectedMovieForMenu, setSelectedMovieForMenu] = useState(null);
//   const [showMenuModal, setShowMenuModal] = useState(false);

//   const downloadInstancesRef = useRef({});
//   const initiatedRef = useRef(null);
//   const cancelledKeysRef = useRef(new Set());
//   const activeUserIdRef = useRef(null);

//   useEffect(() => {
//     const unsubscribe = onAuthStateChanged(auth, (user) => {
//       const nextUserId = user?.uid || null;

//       activeUserIdRef.current = nextUserId;
//       setUserId(nextUserId);
//       setCompletedList([]);
//       setInProgressList([]);
//       setSelectedMovieForMenu(null);
//       setShowMenuModal(false);
//     });

//     return unsubscribe;
//   }, []);

//   useEffect(() => {
//     if (!userId) {
//       setCompletedList([]);
//       return;
//     }

//     let active = true;

//     getSavedDownloads(userId)
//       .then((saved) => {
//         if (active && activeUserIdRef.current === userId) {
//           setCompletedList(saved);
//         }
//       })
//       .catch((error) => {
//         console.log('Could not load account downloads:', error?.message);
//       });

//     return () => {
//       active = false;
//     };
//   }, [userId]);

//   const getRequestKey = (downloadParams) =>
//     [
//       downloadParams?.id,
//       downloadParams?.mediaType || 'movie',
//       downloadParams?.season || 1,
//       downloadParams?.episode || 1,
//       downloadParams?.resolution || 360,
//       downloadParams?.downloadRequest || '',
//     ].join('_');

//   const triggerNewDownload = (downloadParams, downloadUserId) => {
//     if (
//       !downloadUserId ||
//       activeUserIdRef.current !== downloadUserId
//     ) {
//       return;
//     }

//     const id = String(downloadParams.id);
//     const mediaType = downloadParams.mediaType === 'tv' ? 'tv' : 'movie';
//     const season = Number(downloadParams.season || 1);
//     const episode = Number(downloadParams.episode || 1);
//     const resolution = Number(downloadParams.resolution || 360);

//     const newItem = {
//       id,
//       mediaType,
//       isTV: mediaType === 'tv',
//       season,
//       episode,
//       title: String(downloadParams.title || 'Movie'),
//       year: String(downloadParams.year || ''),
//       genre: mediaType === 'tv' ? 'TV Series' : 'Movie',
//       duration: 'Preparing download',
//       progress: 0,
//       downloadedSize: '0 MB',
//       totalSize: 'Finding download...',
//       timeLeft: 'Please wait',
//       speed: '',
//       isPaused: false,
//       isResolving: true,
//       backdrop: downloadParams.backdrop || '',
//       poster: downloadParams.poster || downloadParams.backdrop || '',
//       resolution,
//       quality: `${resolution}p`,
//     };

//     const key = getDownloadKey(newItem);
//     const instanceKey = `${downloadUserId}_${key}`;

//     if (downloadInstancesRef.current[instanceKey]) return;

//     cancelledKeysRef.current.delete(instanceKey);

//     setInProgressList((previous) => {
//       if (
//         activeUserIdRef.current !== downloadUserId ||
//         previous.some((item) => getDownloadKey(item) === key)
//       ) {
//         return previous;
//       }

//       return [newItem, ...previous];
//     });

//     const onProgress = (data) => {
//       if (
//         cancelledKeysRef.current.has(instanceKey) ||
//         activeUserIdRef.current !== downloadUserId
//       ) {
//         return;
//       }

//       setInProgressList((previous) =>
//         previous.map((item) =>
//           getDownloadKey(item) === key
//             ? {
//                 ...item,
//                 progress: data.progress ?? item.progress,
//                 downloadedSize: data.downloadedSize || item.downloadedSize,
//                 totalSize: data.totalSize || item.totalSize,
//                 isResolving: data.status === 'resolving',
//                 duration:
//                   data.status === 'resolving'
//                     ? 'Finding download'
//                     : 'Downloading',
//                 timeLeft:
//                   data.status === 'resolving'
//                     ? 'Please wait'
//                     : `${Math.max(
//                         0,
//                         Math.ceil((1 - (data.progress || 0)) * 100)
//                       )}% left`,
//               }
//             : item
//         )
//       );
//     };

//     const onComplete = async (downloaded) => {
//       if (cancelledKeysRef.current.has(instanceKey)) {
//         if (downloaded?.fileUri) {
//           try {
//             const FileSystem = await import('expo-file-system/legacy');
//             await FileSystem.deleteAsync(downloaded.fileUri, {
//               idempotent: true,
//             });
//           } catch (error) {
//             console.log('Clean up cancelled file:', error?.message);
//           }
//         }
//         return;
//       }

//       delete downloadInstancesRef.current[instanceKey];

//       try {
//         const completedResolution = Number(
//           downloaded.resolution || resolution
//         );

//         const itemToSave = {
//           ...downloaded,
//           id,
//           mediaType,
//           isTV: mediaType === 'tv',
//           season,
//           episode,
//           resolution: completedResolution,
//           quality: `${completedResolution}p`,
//           title: newItem.title,
//           poster: newItem.poster,
//           backdrop: newItem.backdrop,
//           meta:
//             mediaType === 'tv'
//               ? `${completedResolution}p · Season ${season} · Episode ${episode}`
//               : `${completedResolution}p · Movie`,
//           downloadedDate: `Downloaded ${new Date().toLocaleDateString()}`,
//         };

//         const updated = await saveCompletedDownload(
//           itemToSave,
//           downloadUserId
//         );

//         if (activeUserIdRef.current === downloadUserId) {
//           setCompletedList(updated);
//           setInProgressList((previous) =>
//             previous.filter((item) => getDownloadKey(item) !== key)
//           );
//         }
//       } catch (error) {
//         console.log('Could not save completed download:', error?.message);

//         if (activeUserIdRef.current === downloadUserId) {
//           Alert.alert(
//             'Save Error',
//             'The video downloaded, but Kevi could not save its download information.'
//           );
//         }
//       }
//     };

//     const onError = (error) => {
//       if (cancelledKeysRef.current.has(instanceKey)) return;

//       delete downloadInstancesRef.current[instanceKey];

//       if (activeUserIdRef.current !== downloadUserId) return;

//       setInProgressList((previous) =>
//         previous.filter((item) => getDownloadKey(item) !== key)
//       );

//       Alert.alert(
//         'Download Error',
//         error?.message || 'Could not download this video. Please try again.'
//       );
//     };

//     const controller = startVideoDownload(
//       {
//         id,
//         title: newItem.title,
//         year: downloadParams.year || '',
//         mediaType,
//         isTV: mediaType === 'tv',
//         season,
//         episode,
//         poster: newItem.poster,
//         backdrop: newItem.backdrop,
//         resolution,
//       },
//       onProgress,
//       onComplete,
//       onError
//     );

//     downloadInstancesRef.current[instanceKey] = controller;
//   };

 
// useEffect(() => {
//     const requestToken = Array.isArray(params?.downloadRequest)
//         ? params.downloadRequest[0]
//         : params?.downloadRequest;

//     const requestUserId = Array.isArray(params?.downloadUserId)
//         ? params.downloadUserId[0]
//         : params?.downloadUserId;

//     if (
//         !userId ||
//         !params?.id ||
//         !requestToken ||
//         !requestUserId ||
//         requestUserId !== userId ||
//         activeUserIdRef.current !== userId
//     ) {
//         return;
//     }

//     const requestKey = `${requestUserId}_${getRequestKey(params)}`;

//     if (initiatedRef.current === requestKey) return;

//     initiatedRef.current = requestKey;

//     triggerNewDownload(params, requestUserId);

//     router.setParams({ downloadRequest: undefined });
// }, [
//     userId,
//     params?.id,
//     params?.title,
//     params?.year,
//     params?.mediaType,
//     params?.season,
//     params?.episode,
//     params?.resolution,
//     params?.downloadRequest,
//     params?.downloadUserId,
// ]);


//   const togglePause = async (item) => {
//     if (!userId) return;

//     const key = getDownloadKey(item);
//     const instanceKey = `${userId}_${key}`;
//     const controller = downloadInstancesRef.current[instanceKey];

//     if (!controller) {
//       Alert.alert(
//         'Download',
//         'The download controller is unavailable. Please cancel and start the download again.'
//       );
//       return;
//     }

//     const wasPaused = item.isPaused;

//     setInProgressList((previous) =>
//       previous.map((current) =>
//         getDownloadKey(current) === key
//           ? { ...current, isPaused: !wasPaused }
//           : current
//       )
//     );

//     try {
//       if (wasPaused) {
//         await controller.resumeAsync();
//       } else {
//         await controller.pauseAsync();
//       }
//     } catch (error) {
//       setInProgressList((previous) =>
//         previous.map((current) =>
//           getDownloadKey(current) === key
//             ? { ...current, isPaused: wasPaused }
//             : current
//         )
//       );

//       Alert.alert(
//         'Download',
//         error?.message || 'Could not change the download state.'
//       );
//     }
//   };

//   const cancelDownload = async (item) => {
//     if (!userId) return;

//     const key = getDownloadKey(item);
//     const instanceKey = `${userId}_${key}`;
//     const controller = downloadInstancesRef.current[instanceKey];

//     cancelledKeysRef.current.add(instanceKey);

//     setInProgressList((previous) =>
//       previous.filter((current) => getDownloadKey(current) !== key)
//     );

//     if (!controller) {
//       delete downloadInstancesRef.current[instanceKey];
//       return;
//     }

//     try {
//       await controller.cancelAsync();
//     } catch (error) {
//       console.log('Cancel download:', error?.message);
//     } finally {
//       if (downloadInstancesRef.current[instanceKey] === controller) {
//         delete downloadInstancesRef.current[instanceKey];
//       }
//     }
//   };

//   const handleOpenItemMenu = (item) => {
//     setSelectedMovieForMenu(item);
//     setShowMenuModal(true);
//   };

  
// const handlePlayOffline = (item) => {
//   if (!item?.fileUri) {
//     Alert.alert('File unavailable', 'This downloaded video could not be found.');
//     return;
//   }

//   router.push({
//     pathname: '/watch',
//     params: {
//       videoUri: item.fileUri,
//       subtitleUri: item.subtitleUri || '',
//       title: item.title || 'Downloaded Video',
//       type: 'local',
//       isTV: String(item.mediaType === 'tv' || item.isTV === true),
//       season: String(item.season || 1),
//       episode: String(item.episode || 1),
//     },
//   });
// };
    
//   const handleOpenInPhoneStorage = async () => {
//     const item = selectedMovieForMenu;

//     setShowMenuModal(false);

//     if (!item?.fileUri) {
//       Alert.alert(
//         'File unavailable',
//         'The downloaded video file could not be found.'
//       );
//       return;
//     }

//     try {
//       const FileSystem = await import('expo-file-system/legacy');
//       const fileInfo = await FileSystem.getInfoAsync(item.fileUri);

//       if (!fileInfo.exists) {
//         Alert.alert(
//           'File unavailable',
//           'This video no longer exists in Kevi storage.'
//         );
//         return;
//       }

//       const sharingAvailable = await Sharing.isAvailableAsync();

//       if (!sharingAvailable) {
//         Alert.alert(
//           'Sharing unavailable',
//           'Your device cannot share this file right now.'
//         );
//         return;
//       }

//       await Sharing.shareAsync(item.fileUri, {
//         mimeType: 'video/mp4',
//         dialogTitle: 'Save or share downloaded video',
//       });
//     } catch (error) {
//       console.error('Could not export downloaded video:', error);

//       Alert.alert(
//         'Error',
//         'Could not open the sharing menu for this video.'
//       );
//     }
//   };


//   const handleDeleteDownload = async () => {
//     setShowMenuModal(false);

//     if (!selectedMovieForMenu || !userId) return;

//     try {
//       const updated = await deleteDownloadFile(
//         selectedMovieForMenu,
//         userId
//       );

//       if (activeUserIdRef.current === userId) {
//         setCompletedList(updated);
//       }

//       setSelectedMovieForMenu(null);
//     } catch {
//       Alert.alert('Error', 'Could not delete this download.');
//     }
//   };



//   const themeColors = {
//     background: colors?.background || (isDark ? '#0B0914' : '#FFFFFF'),
//     cardBg: colors?.surface || (isDark ? '#161424' : '#F4F2F8'),
//     cardBorder: colors?.border || (isDark ? '#211D36' : '#E2DCEB'),
//     primary: '#7F56D9',
//     primaryLight: '#A294F9',
//     text: colors?.textPrimary || (isDark ? '#FFFFFF' : '#1A102A'),
//     textMuted: colors?.textSecondary || '#6E6B80',
//     subtext: colors?.textSecondary || '#B0B0C0',
//     buttonBg: isDark ? '#282142' : '#EAE3FB',
//     progressBg: isDark ? '#27233D' : '#E0D8FA',
//   };

//   return (
//     <SafeAreaView
//       style={[styles.container, { backgroundColor: themeColors.background }]}
//     >
//       <StatusBar
//         barStyle={isDark ? 'light-content' : 'dark-content'}
//         backgroundColor={themeColors.background}
//       />

//       <ScrollView
//         contentContainerStyle={styles.scrollContent}
//         showsVerticalScrollIndicator={false}
//       >
//         <View style={{ flexDirection: 'row', justifyContent: 'space-between' }}>
//           <Text style={[styles.screenTitle, { color: themeColors.text }]}>
//             Downloads
//           </Text>

//           <TouchableOpacity
//             style={{ marginTop: 10 }}
//             onPress={() => router.push('/watchlist')}
//           >
//             <Image
//               resizeMode="contain"
//               source={require('../../../assets/images/watchlist.png')}
//               style={{ width: 24, height: 24 }}
//             />
//           </TouchableOpacity>
//         </View>

//         {inProgressList.length > 0 && (
//           <View style={styles.section}>
//             <Text style={[styles.sectionTitle, { color: themeColors.text }]}>
//               In progress
//             </Text>

//             {inProgressList.map((item) => (
//               <View
//                 key={getDownloadKey(item)}
//                 style={[
//                   styles.card,
//                   {
//                     backgroundColor: themeColors.cardBg,
//                     borderColor: themeColors.cardBorder,
//                   },
//                 ]}
//               >
//                 <ImageBackground
//                   source={item.backdrop ? { uri: item.backdrop } : undefined}
//                   style={styles.backdropImage}
//                   imageStyle={{ borderRadius: 16 }}
//                 >
//                   <View style={styles.backdropOverlay}>
//                     <View style={styles.qualityBadge}>
//                       <Text
//                         style={[
//                           styles.qualityText,
//                           { color: themeColors.primaryLight },
//                         ]}
//                       >
//                         {item.quality || `${item.resolution || 360}p`}
//                       </Text>
//                     </View>

//                     <View style={styles.movieDetailsOverlay}>
//                       <Text style={styles.movieTitle} numberOfLines={2}>
//                         {item.title}
//                       </Text>

//                       <Text
//                         style={[
//                           styles.movieSubtext,
//                           { color: themeColors.subtext },
//                         ]}
//                       >
//                         {item.mediaType === 'tv'
//                           ? `Season ${item.season} · Episode ${item.episode}`
//                           : `${item.year} · Movie`}
//                         {' · '}
//                         {item.duration}
//                       </Text>
//                     </View>
//                   </View>
//                 </ImageBackground>

//                 <View style={styles.cardBody}>
//                   <View style={styles.statusRow}>
//                     <View style={styles.statusDotContainer}>
//                       <View
//                         style={[
//                           styles.purpleDot,
//                           { backgroundColor: themeColors.primary },
//                         ]}
//                       />

//                       <Text
//                         style={[
//                           styles.statusText,
//                           { color: themeColors.primaryLight },
//                         ]}
//                       >
//                         {item.isPaused
//                           ? 'Paused'
//                           : item.isResolving
//                             ? 'Finding download...'
//                             : 'Downloading...'}
//                       </Text>
//                     </View>

//                     <Text
//                       style={[
//                         styles.percentageText,
//                         { color: themeColors.text },
//                       ]}
//                     >
//                       {Math.round((item.progress || 0) * 100)}%
//                     </Text>
//                   </View>

//                   <View
//                     style={[
//                       styles.progressBarBackground,
//                       { backgroundColor: themeColors.progressBg },
//                     ]}
//                   >
//                     <View
//                       style={[
//                         styles.progressBarFill,
//                         {
//                           width: `${Math.max(2, (item.progress || 0) * 100)}%`,
//                           backgroundColor: themeColors.primary,
//                         },
//                       ]}
//                     />
//                   </View>

//                   <View style={styles.statsRow}>
//                     <Text
//                       style={[
//                         styles.metaText,
//                         { color: themeColors.textMuted },
//                       ]}
//                     >
//                       {item.downloadedSize} of {item.totalSize}
//                     </Text>

//                     <Text
//                       style={[
//                         styles.metaText,
//                         { color: themeColors.textMuted },
//                       ]}
//                     >
//                       {item.timeLeft}
//                     </Text>
//                   </View>

//                   <View style={styles.controlsRow}>
//                     <Text
//                       style={[
//                         styles.speedText,
//                         { color: themeColors.textMuted },
//                       ]}
//                     >
//                       {item.isResolving ? 'Connecting...' : item.speed}
//                     </Text>

//                     <View style={styles.buttonGroup}>
//                       <TouchableOpacity
//                         style={[
//                           styles.pauseButton,
//                           { backgroundColor: themeColors.buttonBg },
//                         ]}
//                         onPress={() => togglePause(item)}
//                         activeOpacity={0.7}
//                       >
//                         <Feather
//                           name={item.isPaused ? 'play' : 'pause'}
//                           size={16}
//                           color={themeColors.primaryLight}
//                           style={{ marginRight: 6 }}
//                         />

//                         <Text
//                           style={[
//                             styles.pauseButtonText,
//                             { color: themeColors.primaryLight },
//                           ]}
//                         >
//                           {item.isPaused ? 'Resume' : 'Pause'}
//                         </Text>
//                       </TouchableOpacity>

//                       <TouchableOpacity
//                         style={[
//                           styles.cancelButton,
//                           {
//                             backgroundColor: themeColors.cardBg,
//                             borderColor: themeColors.cardBorder,
//                           },
//                         ]}
//                         onPress={() => cancelDownload(item)}
//                         activeOpacity={0.7}
//                       >
//                         <Ionicons
//                           name="close"
//                           size={16}
//                           color={themeColors.textMuted}
//                         />
//                       </TouchableOpacity>
//                     </View>
//                   </View>
//                 </View>
//               </View>
//             ))}
//           </View>
//         )}

//         {completedList.length > 0 && (
//           <View style={styles.section}>
//             <View style={styles.sectionHeaderRow}>
//               <View style={styles.titleBadgeRow}>
//                 <Text
//                   style={[styles.sectionTitle, { color: themeColors.text }]}
//                 >
//                   Ready to watch
//                 </Text>

//                 <View
//                   style={[
//                     styles.countBadge,
//                     { backgroundColor: themeColors.buttonBg },
//                   ]}
//                 >
//                   <Text
//                     style={[
//                       styles.countBadgeText,
//                       { color: themeColors.primary },
//                     ]}
//                   >
//                     {completedList.length}
//                   </Text>
//                 </View>
//               </View>
//             </View>

//             {completedList.map((item) => (
//               <TouchableOpacity
//                 key={getDownloadKey(item)}
//                 style={styles.completedItem}
//                 onPress={() => handlePlayOffline(item)}
//                 activeOpacity={0.8}
//               >
//                 <View style={styles.posterContainer}>
//                   {item.poster ? (
//                     <Image
//                       source={{ uri: item.poster }}
//                       style={styles.posterImage}
//                     />
//                   ) : (
//                     <View
//                       style={[
//                         styles.posterImage,
//                         { backgroundColor: themeColors.buttonBg },
//                       ]}
//                     />
//                   )}

//                   <View style={styles.playOverlayIcon}>
//                     <Ionicons name="play" size={14} color="#FFF" />
//                   </View>
//                 </View>

//                 <View style={styles.completedDetails}>
//                   <Text
//                     style={[
//                       styles.completedTitle,
//                       { color: themeColors.text },
//                     ]}
//                     numberOfLines={2}
//                   >
//                     {item.title}
//                   </Text>

//                   <Text
//                     style={[
//                       styles.completedMeta,
//                       { color: themeColors.textMuted },
//                     ]}
//                   >
//                     {item.meta ||
//                       (item.mediaType === 'tv'
//                         ? `${item.resolution}p · Season ${item.season} · Episode ${item.episode}`
//                         : `${item.resolution || 360}p · Movie`)}
//                   </Text>

//                   <View style={styles.downloadedStatusRow}>
//                     <Ionicons
//                       name="checkmark-circle"
//                       size={13}
//                       color={themeColors.primary}
//                       style={{ marginRight: 4 }}
//                     />

//                     <Text
//                       style={[
//                         styles.downloadedDateText,
//                         { color: themeColors.textMuted },
//                       ]}
//                     >
//                       {item.downloadedDate || 'Downloaded'}
//                     </Text>
//                   </View>
//                 </View>

//                 <TouchableOpacity
//                   style={styles.moreButton}
//                   onPress={() => handleOpenItemMenu(item)}
//                 >
//                   <Ionicons
//                     name="ellipsis-vertical"
//                     size={18}
//                     color={themeColors.textMuted}
//                   />
//                 </TouchableOpacity>
//               </TouchableOpacity>
//             ))}
//           </View>
//         )}

//         {inProgressList.length === 0 && completedList.length === 0 && (
//           <View style={styles.emptyContainer}>
//             <Ionicons
//               name="download-outline"
//               size={64}
//               color={themeColors.textMuted}
//             />

//             <Text style={[styles.emptyTitle, { color: themeColors.text }]}>
//               No Downloads Yet
//             </Text>

//             <Text
//               style={[styles.emptySubtext, { color: themeColors.textMuted }]}
//             >
//               Movies and episodes you download will appear here.
//             </Text>
//           </View>
//         )}

//         <View
//           style={[
//             styles.storageCard,
//             {
//               backgroundColor: themeColors.cardBg,
//               borderColor: themeColors.cardBorder,
//             },
//           ]}
//         >
//           <View style={styles.storageHeader}>
//             <View style={styles.storageTitleRow}>
//               <MaterialCommunityIcons
//                 name="harddisk"
//                 size={18}
//                 color={themeColors.textMuted}
//                 style={{ marginRight: 8 }}
//               />

//               <Text
//                 style={[styles.storageLabel, { color: themeColors.subtext }]}
//               >
//                 Device storage (Folder: kevi)
//               </Text>
//             </View>

//             <Text
//               style={[styles.storageStats, { color: themeColors.textMuted }]}
//             >
//               {completedList.length} files saved
//             </Text>
//           </View>

//           <View
//             style={[
//               styles.storageProgressBarBg,
//               { backgroundColor: themeColors.progressBg },
//             ]}
//           >
//             <View
//               style={[
//                 styles.storageProgressBarFill,
//                 {
//                   width: completedList.length > 0 ? '40%' : '5%',
//                   backgroundColor: themeColors.primary,
//                 },
//               ]}
//             />
//           </View>
//         </View>
//       </ScrollView>

//       <Modal
//         visible={showMenuModal}
//         transparent
//         animationType="slide"
//         onRequestClose={() => setShowMenuModal(false)}
//       >
//         <TouchableOpacity
//           style={styles.modalOverlay}
//           activeOpacity={1}
//           onPress={() => setShowMenuModal(false)}
//         >
//           <View
//             style={[
//               styles.modalContent,
//               { backgroundColor: themeColors.cardBg },
//             ]}
//           >
//             <Text
//               style={[styles.modalTitle, { color: themeColors.text }]}
//               numberOfLines={1}
//             >
//               {selectedMovieForMenu?.title}
//             </Text>

//             <TouchableOpacity
//               style={styles.modalOption}
//               onPress={() => handlePlayOffline(selectedMovieForMenu)}
//             >
//               <Ionicons
//                 name="play-outline"
//                 size={20}
//                 color={themeColors.primary}
//               />

//               <Text
//                 style={[styles.modalOptionText, { color: themeColors.text }]}
//               >
//                 Play Offline
//               </Text>
//             </TouchableOpacity>

//             <TouchableOpacity
//               style={styles.modalOption}
//               onPress={handleOpenInPhoneStorage}
//             >
//               <Ionicons
//                 name="folder-open-outline"
//                 size={20}
//                 color={themeColors.primary}
//               />

//               <Text
//                 style={[styles.modalOptionText, { color: themeColors.text }]}
//               >
//                 Open in Phone Storage
//               </Text>
//             </TouchableOpacity>

//             <TouchableOpacity
//               style={styles.modalOption}
//               onPress={handleDeleteDownload}
//             >
//               <Ionicons name="trash-outline" size={20} color="#FF5252" />

//               <Text style={[styles.modalOptionText, { color: '#FF5252' }]}>
//                 Delete Download
//               </Text>
//             </TouchableOpacity>

//             <TouchableOpacity
//               style={[
//                 styles.modalCancelButton,
//                 { backgroundColor: themeColors.buttonBg },
//               ]}
//               onPress={() => setShowMenuModal(false)}
//             >
//               <Text
//                 style={[styles.modalCancelText, { color: themeColors.primary }]}
//               >
//                 Cancel
//               </Text>
//             </TouchableOpacity>
//           </View>
//         </TouchableOpacity>
//       </Modal>
//     </SafeAreaView>
//   );
// }

// const styles = StyleSheet.create({
//   container: { flex: 1 },
//   scrollContent: { paddingHorizontal: 16, paddingTop: 20, paddingBottom: 40 },
//   screenTitle: { fontSize: 28, fontWeight: 'bold', marginBottom: 24 },
//   section: { marginBottom: 28 },
//   sectionTitle: { fontSize: 18, fontWeight: '600', marginBottom: 14 },
//   sectionHeaderRow: {
//     flexDirection: 'row',
//     justifyContent: 'space-between',
//     alignItems: 'center',
//     marginBottom: 16,
//   },
//   titleBadgeRow: { flexDirection: 'row', alignItems: 'center' },
//   countBadge: {
//     paddingHorizontal: 8,
//     paddingVertical: 2,
//     borderRadius: 12,
//     marginLeft: 8,
//   },
//   countBadgeText: { fontSize: 12, fontWeight: 'bold' },
//   card: { borderRadius: 20, overflow: 'hidden', borderWidth: 1 },
//   backdropImage: {
//     height: 180,
//     width: '100%',
//     justifyContent: 'flex-end',
//     backgroundColor: '#211D36',
//   },
//   backdropOverlay: {
//     ...StyleSheet.absoluteFillObject,
//     backgroundColor: 'rgba(0,0,0,0.35)',
//     borderRadius: 16,
//     padding: 14,
//     justifyContent: 'space-between',
//   },
//   qualityBadge: {
//     alignSelf: 'flex-start',
//     backgroundColor: 'rgba(0,0,0,0.5)',
//     paddingHorizontal: 8,
//     paddingVertical: 3,
//     borderRadius: 6,
//     borderWidth: 0.5,
//     borderColor: 'rgba(255,255,255,0.2)',
//   },
//   qualityText: { fontSize: 10, fontWeight: 'bold' },
//   movieDetailsOverlay: {},
//   movieTitle: {
//     fontSize: 22,
//     fontWeight: 'bold',
//     marginBottom: 4,
//     color: '#FFFFFF',
//   },
//   movieSubtext: { fontSize: 12 },
//   cardBody: { padding: 16 },
//   statusRow: {
//     flexDirection: 'row',
//     justifyContent: 'space-between',
//     alignItems: 'center',
//     marginBottom: 10,
//   },
//   statusDotContainer: { flexDirection: 'row', alignItems: 'center' },
//   purpleDot: { width: 6, height: 6, borderRadius: 3, marginRight: 8 },
//   statusText: { fontSize: 13, fontWeight: '500' },
//   percentageText: { fontSize: 16, fontWeight: 'bold' },
//   progressBarBackground: {
//     height: 6,
//     borderRadius: 3,
//     overflow: 'hidden',
//     marginBottom: 10,
//   },
//   progressBarFill: { height: '100%', borderRadius: 3 },
//   statsRow: {
//     flexDirection: 'row',
//     justifyContent: 'space-between',
//     marginBottom: 16,
//   },
//   metaText: { fontSize: 12 },
//   controlsRow: {
//     flexDirection: 'row',
//     justifyContent: 'space-between',
//     alignItems: 'center',
//   },
//   speedText: { fontSize: 12 },
//   buttonGroup: { flexDirection: 'row', alignItems: 'center' },
//   pauseButton: {
//     flexDirection: 'row',
//     alignItems: 'center',
//     paddingHorizontal: 16,
//     paddingVertical: 10,
//     borderRadius: 12,
//     marginRight: 8,
//   },
//   pauseButtonText: { fontSize: 13, fontWeight: '600' },
//   cancelButton: { padding: 10, borderRadius: 12, borderWidth: 1 },
//   completedItem: {
//     flexDirection: 'row',
//     alignItems: 'center',
//     marginBottom: 16,
//   },
//   posterContainer: { position: 'relative', marginRight: 14 },
//   posterImage: { width: 60, height: 75, borderRadius: 10 },
//   playOverlayIcon: {
//     ...StyleSheet.absoluteFillObject,
//     backgroundColor: 'rgba(0,0,0,0.3)',
//     borderRadius: 10,
//     justifyContent: 'center',
//     alignItems: 'center',
//   },
//   completedDetails: { flex: 1 },
//   completedTitle: { fontSize: 15, fontWeight: 'bold', marginBottom: 4 },
//   completedMeta: { fontSize: 12, marginBottom: 6 },
//   downloadedStatusRow: { flexDirection: 'row', alignItems: 'center' },
//   downloadedDateText: { fontSize: 11 },
//   moreButton: { padding: 8 },
//   emptyContainer: { alignItems: 'center', marginVertical: 40 },
//   emptyTitle: { fontSize: 18, fontWeight: 'bold', marginTop: 16 },
//   emptySubtext: { fontSize: 13, marginTop: 6, textAlign: 'center' },
//   storageCard: {
//     borderRadius: 16,
//     padding: 16,
//     marginTop: 10,
//     borderWidth: 1,
//   },
//   storageHeader: {
//     flexDirection: 'row',
//     justifyContent: 'space-between',
//     alignItems: 'center',
//     marginBottom: 12,
//   },
//   storageTitleRow: { flexDirection: 'row', alignItems: 'center' },
//   storageLabel: { fontSize: 13 },
//   storageStats: { fontSize: 12 },
//   storageProgressBarBg: { height: 4, borderRadius: 2, overflow: 'hidden' },
//   storageProgressBarFill: { height: '100%' },
//   modalOverlay: {
//     flex: 1,
//     backgroundColor: 'rgba(0,0,0,0.6)',
//     justifyContent: 'flex-end',
//   },
//   modalContent: {
//     borderTopLeftRadius: 20,
//     borderTopRightRadius: 20,
//     padding: 20,
//     paddingBottom: 36,
//   },
//   modalTitle: { fontSize: 18, fontWeight: 'bold', marginBottom: 16 },
//   modalOption: {
//     flexDirection: 'row',
//     alignItems: 'center',
//     paddingVertical: 14,
//     gap: 12,
//     borderBottomWidth: 1,
//     borderBottomColor: 'rgba(128,128,128,0.15)',
//   },
//   modalOptionText: { fontSize: 15, fontWeight: '600' },
//   modalCancelButton: {
//     marginTop: 16,
//     paddingVertical: 14,
//     borderRadius: 12,
//     alignItems: 'center',
//   },
//   modalCancelText: { fontSize: 15, fontWeight: 'bold' },
// });

import React, { useState, useEffect, useRef } from 'react';
import {
  StyleSheet,
  Text,
  View,
  ImageBackground,
  Image,
  TouchableOpacity,
  ScrollView,
  StatusBar,
  Modal,
  Alert,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Ionicons, Feather, MaterialCommunityIcons } from '@expo/vector-icons';
import { useLocalSearchParams, useRouter } from 'expo-router';
import * as Sharing from 'expo-sharing';
import { onAuthStateChanged } from 'firebase/auth';
import { useTheme } from '../../context/ThemeContext';
import { auth } from '../../firebaseConfig';
import {
  getSavedDownloads,
  saveCompletedDownload,
  deleteDownloadFile,
  startVideoDownload,
  getDownloadKey,
} from '../services/downloadManager';
import { openAd } from '../services/ads';

const REQUIRED_AD_TIME = 20;

export default function DownloadsScreen() {
  const { colors, theme } = useTheme();
  const isDark = theme === 'dark';
  const params = useLocalSearchParams();
  const router = useRouter();

  const [userId, setUserId] = useState(null);
  const [inProgressList, setInProgressList] = useState([]);
  const [completedList, setCompletedList] = useState([]);
  const [selectedMovieForMenu, setSelectedMovieForMenu] = useState(null);
  const [showMenuModal, setShowMenuModal] = useState(false);

  const downloadInstancesRef = useRef({});
  const initiatedRef = useRef(null);
  const cancelledKeysRef = useRef(new Set());
  const activeUserIdRef = useRef(null);
  const handledShareRequestRef = useRef(null);

  const themeColors = {
    background: colors?.background || (isDark ? '#0B0914' : '#FFFFFF'),
    cardBg: colors?.surface || (isDark ? '#161424' : '#F4F2F8'),
    cardBorder: colors?.border || (isDark ? '#211D36' : '#E2DCEB'),
    primary: '#7F56D9',
    primaryLight: '#A294F9',
    text: colors?.textPrimary || (isDark ? '#FFFFFF' : '#1A102A'),
    textMuted: colors?.textSecondary || '#6E6B80',
    subtext: colors?.textSecondary || '#B0B0C0',
    buttonBg: isDark ? '#282142' : '#EAE3FB',
    progressBg: isDark ? '#27233D' : '#E0D8FA',
  };

  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, (user) => {
      const nextUserId = user?.uid || null;

      activeUserIdRef.current = nextUserId;
      setUserId(nextUserId);
      setCompletedList([]);
      setInProgressList([]);
      setSelectedMovieForMenu(null);
      setShowMenuModal(false);
    });

    return unsubscribe;
  }, []);

  useEffect(() => {
    if (!userId) {
      setCompletedList([]);
      return;
    }

    let active = true;

    getSavedDownloads(userId)
      .then((saved) => {
        if (active && activeUserIdRef.current === userId) {
          setCompletedList(saved);
        }
      })
      .catch((error) => {
        console.log('Could not load account downloads:', error?.message);
      });

    return () => {
      active = false;
    };
  }, [userId]);

  const getRequestKey = (downloadParams) =>
    [
      downloadParams?.id,
      downloadParams?.mediaType || 'movie',
      downloadParams?.season || 1,
      downloadParams?.episode || 1,
      downloadParams?.resolution || 360,
      downloadParams?.downloadRequest || '',
    ].join('_');

  const triggerNewDownload = (downloadParams, downloadUserId) => {
    if (
      !downloadUserId ||
      activeUserIdRef.current !== downloadUserId
    ) {
      return;
    }

    const id = String(downloadParams.id);
    const mediaType = downloadParams.mediaType === 'tv' ? 'tv' : 'movie';
    const season = Number(downloadParams.season || 1);
    const episode = Number(downloadParams.episode || 1);
    const resolution = Number(downloadParams.resolution || 360);

    const newItem = {
      id,
      mediaType,
      isTV: mediaType === 'tv',
      season,
      episode,
      title: String(downloadParams.title || 'Movie'),
      year: String(downloadParams.year || ''),
      genre: mediaType === 'tv' ? 'TV Series' : 'Movie',
      duration: 'Preparing download',
      progress: 0,
      downloadedSize: '0 MB',
      totalSize: 'Finding download...',
      timeLeft: 'Please wait',
      speed: '',
      isPaused: false,
      isResolving: true,
      backdrop: downloadParams.backdrop || '',
      poster: downloadParams.poster || downloadParams.backdrop || '',
      resolution,
      quality: `${resolution}p`,
    };

    const key = getDownloadKey(newItem);
    const instanceKey = `${downloadUserId}_${key}`;

    if (downloadInstancesRef.current[instanceKey]) return;

    cancelledKeysRef.current.delete(instanceKey);

    setInProgressList((previous) => {
      if (
        activeUserIdRef.current !== downloadUserId ||
        previous.some((item) => getDownloadKey(item) === key)
      ) {
        return previous;
      }

      return [newItem, ...previous];
    });

    const onProgress = (data) => {
      if (
        cancelledKeysRef.current.has(instanceKey) ||
        activeUserIdRef.current !== downloadUserId
      ) {
        return;
      }

      setInProgressList((previous) =>
        previous.map((item) =>
          getDownloadKey(item) === key
            ? {
                ...item,
                progress: data.progress ?? item.progress,
                downloadedSize: data.downloadedSize || item.downloadedSize,
                totalSize: data.totalSize || item.totalSize,
                isResolving: data.status === 'resolving',
                duration:
                  data.status === 'resolving'
                    ? 'Finding download'
                    : 'Downloading',
                timeLeft:
                  data.status === 'resolving'
                    ? 'Please wait'
                    : `${Math.max(
                        0,
                        Math.ceil((1 - (data.progress || 0)) * 100)
                      )}% left`,
              }
            : item
        )
      );
    };

    const onComplete = async (downloaded) => {
      if (cancelledKeysRef.current.has(instanceKey)) {
        if (downloaded?.fileUri) {
          try {
            const FileSystem = await import('expo-file-system/legacy');
            await FileSystem.deleteAsync(downloaded.fileUri, {
              idempotent: true,
            });
          } catch (error) {
            console.log('Clean up cancelled file:', error?.message);
          }
        }
        return;
      }

      delete downloadInstancesRef.current[instanceKey];

      try {
        const completedResolution = Number(
          downloaded.resolution || resolution
        );

        const itemToSave = {
          ...downloaded,
          id,
          mediaType,
          isTV: mediaType === 'tv',
          season,
          episode,
          resolution: completedResolution,
          quality: `${completedResolution}p`,
          title: newItem.title,
          poster: newItem.poster,
          backdrop: newItem.backdrop,
          meta:
            mediaType === 'tv'
              ? `${completedResolution}p · Season ${season} · Episode ${episode}`
              : `${completedResolution}p · Movie`,
          downloadedDate: `Downloaded ${new Date().toLocaleDateString()}`,
        };

        const updated = await saveCompletedDownload(
          itemToSave,
          downloadUserId
        );

        if (activeUserIdRef.current === downloadUserId) {
          setCompletedList(updated);
          setInProgressList((previous) =>
            previous.filter((item) => getDownloadKey(item) !== key)
          );
        }
      } catch (error) {
        console.log('Could not save completed download:', error?.message);

        if (activeUserIdRef.current === downloadUserId) {
          Alert.alert(
            'Save Error',
            'The video downloaded, but Kevi could not save its download information.'
          );
        }
      }
    };

    const onError = (error) => {
      if (cancelledKeysRef.current.has(instanceKey)) return;

      delete downloadInstancesRef.current[instanceKey];

      if (activeUserIdRef.current !== downloadUserId) return;

      setInProgressList((previous) =>
        previous.filter((item) => getDownloadKey(item) !== key)
      );

      Alert.alert(
        'Download Error',
        error?.message || 'Could not download this video. Please try again.'
      );
    };

    const controller = startVideoDownload(
      {
        id,
        title: newItem.title,
        year: downloadParams.year || '',
        mediaType,
        isTV: mediaType === 'tv',
        season,
        episode,
        poster: newItem.poster,
        backdrop: newItem.backdrop,
        resolution,
      },
      onProgress,
      onComplete,
      onError
    );

    downloadInstancesRef.current[instanceKey] = controller;
  };

  useEffect(() => {
    const requestToken = Array.isArray(params?.downloadRequest)
      ? params.downloadRequest[0]
      : params?.downloadRequest;

    const requestUserId = Array.isArray(params?.downloadUserId)
      ? params.downloadUserId[0]
      : params?.downloadUserId;

    if (
      !userId ||
      !params?.id ||
      !requestToken ||
      !requestUserId ||
      requestUserId !== userId ||
      activeUserIdRef.current !== userId
    ) {
      return;
    }

    const requestKey = `${requestUserId}_${getRequestKey(params)}`;

    if (initiatedRef.current === requestKey) return;

    initiatedRef.current = requestKey;

    triggerNewDownload(params, requestUserId);

    router.setParams({ downloadRequest: undefined });
  }, [
    userId,
    params?.id,
    params?.title,
    params?.year,
    params?.mediaType,
    params?.season,
    params?.episode,
    params?.resolution,
    params?.downloadRequest,
    params?.downloadUserId,
  ]);

  const shareDownloadedFile = async (fileUri, title) => {
    if (!fileUri) {
      Alert.alert(
        'File unavailable',
        'The downloaded video file could not be found.'
      );
      return;
    }

    try {
      const FileSystem = await import('expo-file-system/legacy');
      const fileInfo = await FileSystem.getInfoAsync(fileUri);

      if (!fileInfo.exists) {
        Alert.alert(
          'File unavailable',
          'This video no longer exists in Kevi storage.'
        );
        return;
      }

      const sharingAvailable = await Sharing.isAvailableAsync();

      if (!sharingAvailable) {
        Alert.alert(
          'Sharing unavailable',
          'Your device cannot share this file right now.'
        );
        return;
      }

      await Sharing.shareAsync(fileUri, {
        mimeType: 'video/mp4',
        dialogTitle: `Save or share ${title || 'downloaded video'}`,
      });
    } catch (error) {
      console.error('Could not export downloaded video:', error);

      Alert.alert(
        'Error',
        'Could not open the sharing menu for this video.'
      );
    }
  };

  const handleOpenInPhoneStorage = async () => {
    const item = selectedMovieForMenu;

    setShowMenuModal(false);

    if (!item?.fileUri) {
      Alert.alert(
        'File unavailable',
        'The downloaded video file could not be found.'
      );
      return;
    }

    const startTime = Date.now();

    try {
      await openAd();
    } catch (error) {
      console.log('PHONE STORAGE AD ERROR:', error);
    }

    const timeSpent = (Date.now() - startTime) / 1000;

    if (timeSpent >= REQUIRED_AD_TIME) {
      await shareDownloadedFile(item.fileUri, item.title);
    } else {
      router.push({
        pathname: '/ad-reward',
        params: {
          destination: '/(tabs)/downloads',
          shareFileUri: item.fileUri,
          shareTitle: item.title || 'Downloaded Video',
          shareRequest: String(Date.now()),
        },
      });
    }
  };

  useEffect(() => {
    const fileUri = Array.isArray(params.shareFileUri)
      ? params.shareFileUri[0]
      : params.shareFileUri;

    const title = Array.isArray(params.shareTitle)
      ? params.shareTitle[0]
      : params.shareTitle;

    const requestToken = Array.isArray(params.shareRequest)
      ? params.shareRequest[0]
      : params.shareRequest;

    if (
      !fileUri ||
      !requestToken ||
      handledShareRequestRef.current === requestToken
    ) {
      return;
    }

    handledShareRequestRef.current = requestToken;

    router.setParams({
      shareFileUri: undefined,
      shareTitle: undefined,
      shareRequest: undefined,
    });

    shareDownloadedFile(fileUri, title);
  }, [params.shareFileUri, params.shareTitle, params.shareRequest]);

  const togglePause = async (item) => {
    if (!userId) return;

    const key = getDownloadKey(item);
    const instanceKey = `${userId}_${key}`;
    const controller = downloadInstancesRef.current[instanceKey];

    if (!controller) {
      Alert.alert(
        'Download',
        'The download controller is unavailable. Please cancel and start the download again.'
      );
      return;
    }

    const wasPaused = item.isPaused;

    setInProgressList((previous) =>
      previous.map((current) =>
        getDownloadKey(current) === key
          ? { ...current, isPaused: !wasPaused }
          : current
      )
    );

    try {
      if (wasPaused) {
        await controller.resumeAsync();
      } else {
        await controller.pauseAsync();
      }
    } catch (error) {
      setInProgressList((previous) =>
        previous.map((current) =>
          getDownloadKey(current) === key
            ? { ...current, isPaused: wasPaused }
            : current
        )
      );

      Alert.alert(
        'Download',
        error?.message || 'Could not change the download state.'
      );
    }
  };

  const cancelDownload = async (item) => {
    if (!userId) return;

    const key = getDownloadKey(item);
    const instanceKey = `${userId}_${key}`;
    const controller = downloadInstancesRef.current[instanceKey];

    cancelledKeysRef.current.add(instanceKey);

    setInProgressList((previous) =>
      previous.filter((current) => getDownloadKey(current) !== key)
    );

    if (!controller) {
      delete downloadInstancesRef.current[instanceKey];
      return;
    }

    try {
      await controller.cancelAsync();
    } catch (error) {
      console.log('Cancel download:', error?.message);
    } finally {
      if (downloadInstancesRef.current[instanceKey] === controller) {
        delete downloadInstancesRef.current[instanceKey];
      }
    }
  };

  const handlePlayOffline = (item) => {
    if (!item?.fileUri) {
      Alert.alert(
        'File unavailable',
        'This downloaded video could not be found.'
      );
      return;
    }

    router.push({
      pathname: '/watch',
      params: {
        videoUri: item.fileUri,
        subtitleUri: item.subtitleUri || '',
        title: item.title || 'Downloaded Video',
        type: 'local',
        isTV: String(item.mediaType === 'tv' || item.isTV === true),
        season: String(item.season || 1),
        episode: String(item.episode || 1),
      },
    });
  };

  const handleOpenItemMenu = (item) => {
    setSelectedMovieForMenu(item);
    setShowMenuModal(true);
  };

  const handleDeleteDownload = async () => {
    setShowMenuModal(false);

    if (!selectedMovieForMenu || !userId) return;

    try {
      const updated = await deleteDownloadFile(
        selectedMovieForMenu,
        userId
      );

      if (activeUserIdRef.current === userId) {
        setCompletedList(updated);
      }

      setSelectedMovieForMenu(null);
    } catch {
      Alert.alert('Error', 'Could not delete this download.');
    }
  };

  const handleBannerPress = async () => {
    try {
      await openAd();
    } catch (error) {
      console.log('BANNER AD ERROR:', error);
    }
  };

  return (
    <SafeAreaView
      style={[styles.container, { backgroundColor: themeColors.background }]}
    >
      <StatusBar
        barStyle={isDark ? 'light-content' : 'dark-content'}
        backgroundColor={themeColors.background}
      />

      <ScrollView
        contentContainerStyle={styles.scrollContent}
        showsVerticalScrollIndicator={false}
      >
        <View style={styles.headerRow}>
          <Text style={[styles.screenTitle, { color: themeColors.text }]}>
            Downloads
          </Text>

          <TouchableOpacity
            style={{ marginTop: 10 }}
            onPress={() => router.push('/watchlist')}
          >
            <Image
              resizeMode="contain"
              source={require('../../../assets/images/watchlist.png')}
              style={{ width: 24, height: 24 }}
            />
          </TouchableOpacity>
        </View>

        <Text style={styles.downloadInstruction}>
          To share a downloaded file or open it with your phone player, tap the three dots.
        </Text>

        {inProgressList.length > 0 && (
          <View style={styles.section}>
            <Text style={[styles.sectionTitle, { color: themeColors.text }]}>
              In progress
            </Text>

            {inProgressList.map((item) => (
              <View
                key={getDownloadKey(item)}
                style={[
                  styles.card,
                  {
                    backgroundColor: themeColors.cardBg,
                    borderColor: themeColors.cardBorder,
                  },
                ]}
              >
                <ImageBackground
                  source={item.backdrop ? { uri: item.backdrop } : undefined}
                  style={styles.backdropImage}
                  imageStyle={{ borderRadius: 16 }}
                >
                  <View style={styles.backdropOverlay}>
                    <View style={styles.qualityBadge}>
                      <Text style={styles.qualityText}>
                        {item.quality || `${item.resolution || 360}p`}
                      </Text>
                    </View>

                    <View>
                      <Text style={styles.movieTitle} numberOfLines={2}>
                        {item.title}
                      </Text>

                      <Text style={styles.movieSubtext}>
                        {item.mediaType === 'tv'
                          ? `Season ${item.season} · Episode ${item.episode}`
                          : `${item.year} · Movie`}
                        {' · '}
                        {item.duration}
                      </Text>
                    </View>
                  </View>
                </ImageBackground>

                <View style={styles.cardBody}>
                  <View style={styles.statusRow}>
                    <View style={styles.statusDotContainer}>
                      <View
                        style={[
                          styles.purpleDot,
                          { backgroundColor: themeColors.primary },
                        ]}
                      />

                      <Text
                        style={[
                          styles.statusText,
                          { color: themeColors.primaryLight },
                        ]}
                      >
                        {item.isPaused
                          ? 'Paused'
                          : item.isResolving
                            ? 'Finding download...'
                            : 'Downloading...'}
                      </Text>
                    </View>

                    <Text
                      style={[
                        styles.percentageText,
                        { color: themeColors.text },
                      ]}
                    >
                      {Math.round((item.progress || 0) * 100)}%
                    </Text>
                  </View>

                  <View
                    style={[
                      styles.progressBarBackground,
                      { backgroundColor: themeColors.progressBg },
                    ]}
                  >
                    <View
                      style={[
                        styles.progressBarFill,
                        {
                          width: `${Math.max(2, (item.progress || 0) * 100)}%`,
                          backgroundColor: themeColors.primary,
                        },
                      ]}
                    />
                  </View>

                  <View style={styles.statsRow}>
                    <Text style={[styles.metaText, { color: themeColors.textMuted }]}>
                      {item.downloadedSize} of {item.totalSize}
                    </Text>

                    <Text style={[styles.metaText, { color: themeColors.textMuted }]}>
                      {item.timeLeft}
                    </Text>
                  </View>

                  <View style={styles.controlsRow}>
                    <Text style={[styles.speedText, { color: themeColors.textMuted }]}>
                      {item.isResolving ? 'Connecting...' : item.speed}
                    </Text>

                    <View style={styles.buttonGroup}>
                      <TouchableOpacity
                        style={[
                          styles.pauseButton,
                          { backgroundColor: themeColors.buttonBg },
                        ]}
                        onPress={() => togglePause(item)}
                        activeOpacity={0.7}
                      >
                        <Feather
                          name={item.isPaused ? 'play' : 'pause'}
                          size={16}
                          color={themeColors.primaryLight}
                          style={{ marginRight: 6 }}
                        />

                        <Text
                          style={[
                            styles.pauseButtonText,
                            { color: themeColors.primaryLight },
                          ]}
                        >
                          {item.isPaused ? 'Resume' : 'Pause'}
                        </Text>
                      </TouchableOpacity>

                      <TouchableOpacity
                        style={[
                          styles.cancelButton,
                          {
                            backgroundColor: themeColors.cardBg,
                            borderColor: themeColors.cardBorder,
                          },
                        ]}
                        onPress={() => cancelDownload(item)}
                        activeOpacity={0.7}
                      >
                        <Ionicons
                          name="close"
                          size={16}
                          color={themeColors.textMuted}
                        />
                      </TouchableOpacity>
                    </View>
                  </View>
                </View>
              </View>
            ))}
          </View>
        )}

        {completedList.length > 0 && (
          <View style={styles.section}>
            <View style={styles.sectionHeaderRow}>
              <View style={styles.titleBadgeRow}>
                <Text style={[styles.sectionTitle, { color: themeColors.text }]}>
                  Ready to watch
                </Text>

                <View
                  style={[
                    styles.countBadge,
                    { backgroundColor: themeColors.buttonBg },
                  ]}
                >
                  <Text
                    style={[
                      styles.countBadgeText,
                      { color: themeColors.primary },
                    ]}
                  >
                    {completedList.length}
                  </Text>
                </View>
              </View>
            </View>

            {completedList.map((item) => (
              <TouchableOpacity
                key={getDownloadKey(item)}
                style={styles.completedItem}
                onPress={() => handlePlayOffline(item)}
                activeOpacity={0.8}
              >
                <View style={styles.posterContainer}>
                  {item.poster ? (
                    <Image
                      source={{ uri: item.poster }}
                      style={styles.posterImage}
                    />
                  ) : (
                    <View
                      style={[
                        styles.posterImage,
                        { backgroundColor: themeColors.buttonBg },
                      ]}
                    />
                  )}

                  <View style={styles.playOverlayIcon}>
                    <Ionicons name="play" size={14} color="#FFF" />
                  </View>
                </View>

                <View style={styles.completedDetails}>
                  <Text
                    style={[
                      styles.completedTitle,
                      { color: themeColors.text },
                    ]}
                    numberOfLines={2}
                  >
                    {item.title}
                  </Text>

                  <Text
                    style={[
                      styles.completedMeta,
                      { color: themeColors.textMuted },
                    ]}
                  >
                    {item.meta ||
                      (item.mediaType === 'tv'
                        ? `${item.resolution}p · Season ${item.season} · Episode ${item.episode}`
                        : `${item.resolution || 360}p · Movie`)}
                  </Text>

                  <View style={styles.downloadedStatusRow}>
                    <Ionicons
                      name="checkmark-circle"
                      size={13}
                      color={themeColors.primary}
                      style={{ marginRight: 4 }}
                    />

                    <Text
                      style={[
                        styles.downloadedDateText,
                        { color: themeColors.textMuted },
                      ]}
                    >
                      {item.downloadedDate || 'Downloaded'}
                    </Text>
                  </View>
                </View>

                <TouchableOpacity
                  style={styles.moreButton}
                  onPress={() => handleOpenItemMenu(item)}
                >
                  <Ionicons
                    name="ellipsis-vertical"
                    size={18}
                    color={themeColors.textMuted}
                  />
                </TouchableOpacity>
              </TouchableOpacity>
            ))}
          </View>
        )}

        {inProgressList.length === 0 && completedList.length === 0 && (
          <View style={styles.emptyContainer}>
            <Ionicons
              name="download-outline"
              size={64}
              color={themeColors.textMuted}
            />

            <Text style={[styles.emptyTitle, { color: themeColors.text }]}>
              No Downloads Yet
            </Text>

            <Text style={[styles.emptySubtext, { color: themeColors.textMuted }]}>
              Movies and episodes you download will appear here.
            </Text>
          </View>
        )}

        <TouchableOpacity
          style={styles.bannerAd}
          activeOpacity={0.85}
          onPress={handleBannerPress}
        >
          <View style={styles.bannerAdTop}>
            <View style={styles.adLabel}>
              <Text style={styles.adLabelText}>ADVERTISEMENT</Text>
            </View>

            <Ionicons name="open-outline" size={18} color="#FFFFFF" />
          </View>

          <View style={styles.bannerAdContent}>
            <View style={styles.bannerAdIcon}>
              <MaterialCommunityIcons
                name="play-box-multiple"
                size={30}
                color="#FFFFFF"
              />
            </View>

            <View style={styles.bannerAdTextContainer}>
              <Text style={styles.bannerAdTitle}>Discover more</Text>
              <Text style={styles.bannerAdDescription}>
                Tap to explore
              </Text>
            </View>

            <View style={styles.bannerAdAction}>
              <Ionicons name="arrow-forward" size={18} color="#FFFFFF" />
            </View>
          </View>
        </TouchableOpacity>
      </ScrollView>

      <Modal
        visible={showMenuModal}
        transparent
        animationType="slide"
        onRequestClose={() => setShowMenuModal(false)}
      >
        <TouchableOpacity
          style={styles.modalOverlay}
          activeOpacity={1}
          onPress={() => setShowMenuModal(false)}
        >
          <View
            style={[
              styles.modalContent,
              { backgroundColor: themeColors.cardBg },
            ]}
          >
            <Text
              style={[styles.modalTitle, { color: themeColors.text }]}
              numberOfLines={1}
            >
              {selectedMovieForMenu?.title}
            </Text>

            <TouchableOpacity
              style={styles.modalOption}
              onPress={() => handlePlayOffline(selectedMovieForMenu)}
            >
              <Ionicons
                name="play-outline"
                size={20}
                color={themeColors.primary}
              />

              <Text style={[styles.modalOptionText, { color: themeColors.text }]}>
                Play Offline
              </Text>
            </TouchableOpacity>

            <TouchableOpacity
              style={styles.modalOption}
              onPress={handleOpenInPhoneStorage}
            >
              <Ionicons
                name="folder-open-outline"
                size={20}
                color={themeColors.primary}
              />

              <Text style={[styles.modalOptionText, { color: themeColors.text }]}>
                Open in Phone Storage
              </Text>
            </TouchableOpacity>

            <TouchableOpacity
              style={styles.modalOption}
              onPress={handleDeleteDownload}
            >
              <Ionicons name="trash-outline" size={20} color="#FF5252" />

              <Text style={[styles.modalOptionText, { color: '#FF5252' }]}>
                Delete Download
              </Text>
            </TouchableOpacity>

            <TouchableOpacity
              style={[
                styles.modalCancelButton,
                { backgroundColor: themeColors.buttonBg },
              ]}
              onPress={() => setShowMenuModal(false)}
            >
              <Text
                style={[styles.modalCancelText, { color: themeColors.primary }]}
              >
                Cancel
              </Text>
            </TouchableOpacity>
          </View>
        </TouchableOpacity>
      </Modal>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1 },
  scrollContent: {
    paddingHorizontal: 16,
    paddingTop: 20,
    paddingBottom: 40,
  },
  headerRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
  },
  screenTitle: {
    fontSize: 28,
    fontWeight: 'bold',
    marginBottom: 24,
  },
  downloadInstruction: {
    fontSize: 12,
    lineHeight: 18,
    color: '#8F899F',
    marginTop: -16,
    marginBottom: 20,
  },
  section: { marginBottom: 28 },
  sectionTitle: {
    fontSize: 18,
    fontWeight: '600',
    marginBottom: 14,
  },
  sectionHeaderRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 16,
  },
  titleBadgeRow: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  countBadge: {
    paddingHorizontal: 8,
    paddingVertical: 2,
    borderRadius: 12,
    marginLeft: 8,
  },
  countBadgeText: {
    fontSize: 12,
    fontWeight: 'bold',
  },
  card: {
    borderRadius: 20,
    overflow: 'hidden',
    borderWidth: 1,
  },
  backdropImage: {
    height: 180,
    width: '100%',
    justifyContent: 'flex-end',
    backgroundColor: '#211D36',
  },
  backdropOverlay: {
    ...StyleSheet.absoluteFillObject,
    backgroundColor: 'rgba(0,0,0,0.35)',
    borderRadius: 16,
    padding: 14,
    justifyContent: 'space-between',
  },
  qualityBadge: {
    alignSelf: 'flex-start',
    backgroundColor: 'rgba(0,0,0,0.5)',
    paddingHorizontal: 8,
    paddingVertical: 3,
    borderRadius: 6,
    borderWidth: 0.5,
    borderColor: 'rgba(255,255,255,0.2)',
  },
  qualityText: {
    fontSize: 10,
    fontWeight: 'bold',
    color: '#A294F9',
  },
  movieTitle: {
    fontSize: 22,
    fontWeight: 'bold',
    marginBottom: 4,
    color: '#FFFFFF',
  },
  movieSubtext: {
    fontSize: 12,
    color: '#B0B0C0',
  },
  cardBody: { padding: 16 },
  statusRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 10,
  },
  statusDotContainer: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  purpleDot: {
    width: 6,
    height: 6,
    borderRadius: 3,
    marginRight: 8,
  },
  statusText: {
    fontSize: 13,
    fontWeight: '500',
  },
  percentageText: {
    fontSize: 16,
    fontWeight: 'bold',
  },
  progressBarBackground: {
    height: 6,
    borderRadius: 3,
    overflow: 'hidden',
    marginBottom: 10,
  },
  progressBarFill: {
    height: '100%',
    borderRadius: 3,
  },
  statsRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginBottom: 16,
  },
  metaText: { fontSize: 12 },
  controlsRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  speedText: { fontSize: 12 },
  buttonGroup: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  pauseButton: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 16,
    paddingVertical: 10,
    borderRadius: 12,
    marginRight: 8,
  },
  pauseButtonText: {
    fontSize: 13,
    fontWeight: '600',
  },
  cancelButton: {
    padding: 10,
    borderRadius: 12,
    borderWidth: 1,
  },
  completedItem: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 16,
  },
  posterContainer: {
    position: 'relative',
    marginRight: 14,
  },
  posterImage: {
    width: 60,
    height: 75,
    borderRadius: 10,
  },
  playOverlayIcon: {
    ...StyleSheet.absoluteFillObject,
    backgroundColor: 'rgba(0,0,0,0.3)',
    borderRadius: 10,
    justifyContent: 'center',
    alignItems: 'center',
  },
  completedDetails: { flex: 1 },
  completedTitle: {
    fontSize: 15,
    fontWeight: 'bold',
    marginBottom: 4,
  },
  completedMeta: {
    fontSize: 12,
    marginBottom: 6,
  },
  downloadedStatusRow: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  downloadedDateText: { fontSize: 11 },
  moreButton: { padding: 8 },
  emptyContainer: {
    alignItems: 'center',
    marginVertical: 40,
  },
  emptyTitle: {
    fontSize: 18,
    fontWeight: 'bold',
    marginTop: 16,
  },
  emptySubtext: {
    fontSize: 13,
    marginTop: 6,
    textAlign: 'center',
  },
  bannerAd: {
    backgroundColor: '#302052',
    borderRadius: 16,
    padding: 15,
    marginTop: 10,
    marginBottom: 16,
    overflow: 'hidden',
  },
  bannerAdTop: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 14,
  },
  adLabel: {
    borderWidth: 1,
    borderColor: 'rgba(255,255,255,0.45)',
    paddingHorizontal: 7,
    paddingVertical: 3,
    borderRadius: 4,
  },
  adLabelText: {
    color: '#FFFFFF',
    fontSize: 9,
    fontWeight: '700',
    letterSpacing: 0.7,
  },
  bannerAdContent: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  bannerAdIcon: {
    width: 48,
    height: 48,
    borderRadius: 12,
    backgroundColor: '#7F56D9',
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: 12,
  },
  bannerAdTextContainer: { flex: 1 },
  bannerAdTitle: {
    color: '#FFFFFF',
    fontSize: 16,
    fontWeight: '700',
    marginBottom: 4,
  },
  bannerAdDescription: {
    color: '#D0C5E7',
    fontSize: 12,
  },
  bannerAdAction: {
    width: 34,
    height: 34,
    borderRadius: 17,
    backgroundColor: '#7F56D9',
    alignItems: 'center',
    justifyContent: 'center',
    marginLeft: 8,
  },
  modalOverlay: {
    flex: 1,
    backgroundColor: 'rgba(0,0,0,0.6)',
    justifyContent: 'flex-end',
  },
  modalContent: {
    borderTopLeftRadius: 20,
    borderTopRightRadius: 20,
    padding: 20,
    paddingBottom: 36,
  },
  modalTitle: {
    fontSize: 18,
    fontWeight: 'bold',
    marginBottom: 16,
  },
  modalOption: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: 14,
    gap: 12,
    borderBottomWidth: 1,
    borderBottomColor: 'rgba(128,128,128,0.15)',
  },
  modalOptionText: {
    fontSize: 15,
    fontWeight: '600',
  },
  modalCancelButton: {
    marginTop: 16,
    paddingVertical: 14,
    borderRadius: 12,
    alignItems: 'center',
  },
  modalCancelText: {
    fontSize: 15,
    fontWeight: 'bold',
  },
});
