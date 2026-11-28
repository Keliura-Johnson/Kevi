

// import { Ionicons } from "@expo/vector-icons";
// import { LinearGradient } from "expo-linear-gradient";
// import { router, useLocalSearchParams } from "expo-router";
// import {
//     arrayRemove,
//     arrayUnion,
//     doc,
//     getDoc,
//     updateDoc,
// } from "firebase/firestore";
// import { useEffect, useState } from "react";
// import {
//     ActivityIndicator,
//     Alert,
//     Image,
//     Modal,
//     ScrollView,
//     StyleSheet,
//     Text,
//     TouchableOpacity,
//     View,
// } from "react-native";
// import { SafeAreaView } from "react-native-safe-area-context";
// import { useTheme } from "../../context/ThemeContext";
// import { auth, db } from "../../firebaseConfig";
// import {
//     getBackdropUrl,
//     getImageUrl,
//     getMovieDetails,
//     getTVDetails,
// } from "../services/tmbd";
// import { getAvailableDownloadQualities } from "../services/downloadManager";

// export default function MovieDetails() {
//     const { colors, theme } = useTheme();
//     const isDark = theme === "dark";

//     const { id, mediaType } = useLocalSearchParams();
//     const isTV = mediaType === "tv";

//     const [movie, setMovie] = useState(null);
//     const [loading, setLoading] = useState(true);
//     const [isDownloading, setIsDownloading] = useState(false);
//     const [isFavorite, setIsFavorite] = useState(false);
//     const [inWatchlist, setInWatchlist] = useState(false);
//     const [watched, setWatched] = useState(false);

//     const [showQualityModal, setShowQualityModal] = useState(false);
//     const [availableQualities, setAvailableQualities] = useState([]);

//     const [selectedSeason, setSelectedSeason] = useState(1);
//     const [selectedEpisode, setSelectedEpisode] = useState(1);
//     const [showSeasonModal, setShowSeasonModal] = useState(false);
//     const [showEpisodeModal, setShowEpisodeModal] = useState(false);

//     useEffect(() => {
//         fetchMovie();
//         checkStatus();
//     }, [id, mediaType]);

//     const fetchMovie = async () => {
//         setLoading(true);

//         try {
//             const data = isTV
//                 ? await getTVDetails(id)
//                 : await getMovieDetails(id);

//             setMovie(data);
//         } catch {
//             Alert.alert("Error", "Could not load movie details.");
//         } finally {
//             setLoading(false);
//         }
//     };

//     const checkStatus = async () => {
//         const user = auth.currentUser;
//         if (!user) return;

//         try {
//             const userDoc = await getDoc(doc(db, "users", user.uid));

//             if (userDoc.exists()) {
//                 const data = userDoc.data();

//                 setIsFavorite((data.favorites || []).includes(Number(id)));
//                 setInWatchlist((data.watchlist || []).includes(Number(id)));
//                 setWatched((data.watched || []).includes(Number(id)));
//             }
//         } catch (error) {
//             console.log("Could not load movie status:", error?.message);
//         }
//     };

//     const handleAddToWatchlist = async () => {
//         const user = auth.currentUser;

//         if (!user) {
//             Alert.alert("Error", "You must be logged in.");
//             return;
//         }

//         try {
//             if (inWatchlist) {
//                 await updateDoc(doc(db, "users", user.uid), {
//                     watchlist: arrayRemove(Number(id)),
//                 });

//                 setInWatchlist(false);
//                 Alert.alert("Removed", "Removed from your watchlist.");
//             } else {
//                 await updateDoc(doc(db, "users", user.uid), {
//                     watchlist: arrayUnion(Number(id)),
//                 });

//                 setInWatchlist(true);
//                 Alert.alert("Added", "Added to your watchlist.");
//             }
//         } catch {
//             Alert.alert("Error", "Could not update watchlist.");
//         }
//     };

//     const handleMarkWatched = async () => {
//         const user = auth.currentUser;

//         if (!user) {
//             Alert.alert("Error", "You must be logged in.");
//             return;
//         }

//         try {
//             if (watched) {
//                 await updateDoc(doc(db, "users", user.uid), {
//                     watched: arrayRemove(Number(id)),
//                 });

//                 setWatched(false);
//                 Alert.alert("Removed", "Removed from watched list.");
//             } else {
//                 await updateDoc(doc(db, "users", user.uid), {
//                     watched: arrayUnion(Number(id)),
//                 });

//                 setWatched(true);
//                 Alert.alert("Marked", "Marked as watched.");
//             }
//         } catch {
//             Alert.alert("Error", "Could not update watched list.");
//         }
//     };

//     const handleToggleFavorite = async () => {
//         const user = auth.currentUser;

//         if (!user) {
//             Alert.alert("Error", "You must be logged in.");
//             return;
//         }

//         try {
//             if (isFavorite) {
//                 await updateDoc(doc(db, "users", user.uid), {
//                     favorites: arrayRemove(Number(id)),
//                 });

//                 setIsFavorite(false);
//                 Alert.alert("Removed", "Removed from favorites.");
//             } else {
//                 await updateDoc(doc(db, "users", user.uid), {
//                     favorites: arrayUnion(Number(id)),
//                 });

//                 setIsFavorite(true);
//                 Alert.alert("Added", "Added to your favorites.");
//             }
//         } catch {
//             Alert.alert("Error", "Could not update favorites.");
//         }
//     };

//     const handleWatchNow = () => {
//         const titleName = movie?.title || movie?.name || "Watch";
//         const imdbId = movie?.external_ids?.imdb_id || movie?.imdb_id;

//         const genreIds =
//             movie?.genres?.map((g) => g.id) || movie?.genre_ids || [];

//         const isAnimation = genreIds.includes(16);
//         const isJapanese = movie?.original_language === "ja";

//         router.push({
//             pathname: "/watch",
//             params: {
//                 id: movie?.id || id,
//                 imdbId: imdbId || "",
//                 isTV: String(
//                     Boolean(
//                         isTV ||
//                         movie?.first_air_date ||
//                         movie?.number_of_seasons
//                     )
//                 ),
//                 isAnime: String(isAnimation && isJapanese),
//                 season: String(isTV ? selectedSeason || 1 : 1),
//                 episode: String(isTV ? selectedEpisode || 1 : 1),
//                 title: titleName,
//             },
//         });
//     };

//     const handleDownload = async () => {
//         if (isDownloading) return;

//         const titleName = movie?.title || movie?.name || "Movie";
//         const releaseDate =
//             movie?.release_date || movie?.first_air_date || "";
//         const releaseYear = releaseDate ? releaseDate.slice(0, 4) : "";

//         setIsDownloading(true);

//         try {
//             const qualities = await getAvailableDownloadQualities({
//                 title: titleName,
//                 year: releaseYear,
//                 mediaType: isTV ? "tv" : "movie",
//                 season: selectedSeason,
//                 episode: selectedEpisode,
//             });

//             if (!qualities.length) {
//                 throw new Error("No downloadable qualities are available.");
//             }

//             setAvailableQualities(qualities);
//             setShowQualityModal(true);
//         } catch (error) {
//             Alert.alert(
//                 "Download Unavailable",
//                 error?.message ||
//                     "Could not retrieve available download qualities."
//             );
//         } finally {
//             setIsDownloading(false);
//         }
//     };

//     const handleSelectQuality = (resolution) => {
//         setShowQualityModal(false);

//         const titleName = movie?.title || movie?.name || "Movie";
//         const targetId = String(movie?.id || id);
//         const releaseDate =
//             movie?.release_date || movie?.first_air_date || "";
//         const releaseYear = releaseDate ? releaseDate.slice(0, 4) : "";
        
// router.push({
//     pathname: "/downloads",
//     params: {
//         id: targetId,
//         title: titleName,
//         year: releaseYear,
//         mediaType: isTV ? "tv" : "movie",
//         season: String(isTV ? selectedSeason : 1),
//         episode: String(isTV ? selectedEpisode : 1),
//         resolution: String(resolution),
//         poster: movie?.poster_path
//             ? getImageUrl(movie.poster_path)
//             : "",
//         backdrop: movie?.backdrop_path
//             ? getBackdropUrl(movie.backdrop_path)
//             : "",
//         downloadUserId: auth.currentUser?.uid || "",
//         downloadRequest: String(Date.now()),
//     },
// });

//         // router.push({
//         //     pathname: "/downloads",
//         //     params: {
//         //         id: targetId,
//         //         title: titleName,
//         //         year: releaseYear,
//         //         mediaType: isTV ? "tv" : "movie",
//         //         season: String(isTV ? selectedSeason : 1),
//         //         episode: String(isTV ? selectedEpisode : 1),
//         //         resolution: String(resolution),
//         //         poster: movie?.poster_path
//         //             ? getImageUrl(movie.poster_path)
//         //             : "",
//         //         backdrop: movie?.backdrop_path
//         //             ? getBackdropUrl(movie.backdrop_path)
//         //             : "",
//         //         downloadRequest: `${targetId}_${isTV ? selectedSeason : 1}_${isTV ? selectedEpisode : 1}_${resolution}_${Date.now()}`,
//         //     },
//         // });
//     };

//     const styles = getStyles(colors, isDark);

//     if (loading || !movie) {
//         return (
//             <SafeAreaView style={styles.container}>
//                 <ActivityIndicator
//                     size="large"
//                     color="#7F56D9"
//                     style={{ marginTop: 60 }}
//                 />
//             </SafeAreaView>
//         );
//     }

//     const title = movie.title || movie.name;
//     const dateField = movie.release_date || movie.first_air_date;

//     const trailer =
//         movie.videos?.results?.find(
//             (v) => v.type === "Trailer" && v.site === "YouTube"
//         ) ||
//         movie.videos?.results?.find((v) => v.site === "YouTube");

//     const runtimeText = isTV
//         ? movie.number_of_seasons
//             ? `${movie.number_of_seasons} Season${
//                   movie.number_of_seasons > 1 ? "s" : ""
//               }`
//             : ""
//         : movie.runtime
//           ? `${Math.floor(movie.runtime / 60)}h ${movie.runtime % 60}m`
//           : "";

//     const cast = (movie.credits?.cast || []).filter(
//         (actor) => actor && actor.id
//     );

//     const director = movie.credits?.crew?.find(
//         (c) => c.job === "Director"
//     );

//     const seasonsList = Array.from(
//         { length: movie.number_of_seasons || 1 },
//         (_, i) => i + 1
//     );

//     const currentSeasonObj = movie.seasons?.find(
//         (s) => s.season_number === selectedSeason
//     );

//     const maxEpisodes = currentSeasonObj?.episode_count || 24;

//     const episodesList = Array.from(
//         { length: maxEpisodes },
//         (_, i) => i + 1
//     );

//     const backButtonPress = () => {
//         if (router.canGoBack()) {
//             router.back();
//         } else {
//             router.push("/home");
//         }
//     };

//     return (
//         <SafeAreaView style={styles.container}>
//             <ScrollView showsVerticalScrollIndicator={false}>
//                 <View style={styles.posterWrapper}>
//                     <Image
//                         source={{
//                             uri: getBackdropUrl(
//                                 movie.backdrop_path || movie.poster_path
//                             ),
//                         }}
//                         style={styles.posterImage}
//                     />

//                     <LinearGradient
//                         colors={[
//                             "transparent",
//                             isDark
//                                 ? "rgba(9,3,21,0.5)"
//                                 : "rgba(255,255,255,0.5)",
//                             colors.background ||
//                                 (isDark ? "#090315" : "#FFFFFF"),
//                         ]}
//                         style={styles.posterOverlay}
//                     />

//                     <TouchableOpacity
//                         style={styles.backButton}
//                         onPress={backButtonPress}
//                     >
//                         <Ionicons
//                             name="arrow-back"
//                             size={22}
//                             color={isDark ? "#FFFFFF" : "#1A102A"}
//                         />
//                     </TouchableOpacity>

//                     <View style={styles.posterTextWrapper}>
//                         <Text style={styles.movieTitle}>{title}</Text>

//                         <View style={styles.metaRow}>
//                             <Text style={styles.metaText}>
//                                 {dateField?.slice(0, 4)} · {runtimeText}
//                             </Text>

//                             <View style={styles.ratingRow}>
//                                 <Ionicons
//                                     name="star"
//                                     size={14}
//                                     color="#F5C518"
//                                 />
//                                 <Text style={styles.ratingText}>
//                                     {movie.vote_average?.toFixed(1)}
//                                 </Text>
//                             </View>
//                         </View>
//                     </View>
//                 </View>

//                 <View style={styles.genreRow}>
//                     {movie.genres?.map((g) => (
//                         <View key={g.id} style={styles.genreChip}>
//                             <Text style={styles.genreChipText}>
//                                 {g.name}
//                             </Text>
//                         </View>
//                     ))}
//                 </View>

//                 <View
//                     style={{
//                         paddingHorizontal: 20,
//                         marginTop: 16,
//                         gap: 10,
//                     }}
//                 >
//                     <TouchableOpacity
//                         style={styles.watchNowButton}
//                         onPress={handleWatchNow}
//                     >
//                         <Ionicons name="play" size={20} color="#FFFFFF" />
//                         <Text style={styles.watchNowButtonText}>
//                             {isTV
//                                 ? `Watch Season ${selectedSeason} Ep ${selectedEpisode}`
//                                 : "Watch Movie"}
//                         </Text>
//                     </TouchableOpacity>

//                     <TouchableOpacity
//                         style={styles.downloadButton}
//                         onPress={handleDownload}
//                         disabled={isDownloading}
//                     >
//                         {isDownloading ? (
//                             <ActivityIndicator
//                                 size="small"
//                                 color="#7F56D9"
//                             />
//                         ) : (
//                             <>
//                                 <Ionicons
//                                     name="download-outline"
//                                     size={20}
//                                     color={
//                                         colors.textPrimary ||
//                                         (isDark ? "#FFFFFF" : "#1A102A")
//                                     }
//                                 />
//                                 <Text style={styles.downloadButtonText}>
//                                     {isTV
//                                         ? `Download Season ${selectedSeason} Ep ${selectedEpisode}`
//                                         : "Download Movie"}
//                                 </Text>
//                             </>
//                         )}
//                     </TouchableOpacity>
//                 </View>

//                 {isTV && movie.number_of_seasons > 0 && (
//                     <View style={styles.tvSelectorSection}>
//                         <Text style={styles.sectionTitle}>
//                             Select Episode
//                         </Text>

//                         <View style={styles.selectorRow}>
//                             <TouchableOpacity
//                                 style={styles.selectorChip}
//                                 onPress={() => setShowSeasonModal(true)}
//                             >
//                                 <Text style={styles.selectorChipText}>
//                                     Season {selectedSeason}
//                                 </Text>
//                                 <Ionicons
//                                     name="chevron-down"
//                                     size={14}
//                                     color={colors.textSecondary || "#C1B9F9"}
//                                 />
//                             </TouchableOpacity>

//                             <TouchableOpacity
//                                 style={styles.selectorChip}
//                                 onPress={() => setShowEpisodeModal(true)}
//                             >
//                                 <Text style={styles.selectorChipText}>
//                                     Episode {selectedEpisode}
//                                 </Text>
//                                 <Ionicons
//                                     name="chevron-down"
//                                     size={14}
//                                     color={colors.textSecondary || "#C1B9F9"}
//                                 />
//                             </TouchableOpacity>
//                         </View>
//                     </View>
//                 )}

//                 <View style={styles.actionRow}>
//                     <TouchableOpacity
//                         style={[
//                             styles.actionButton,
//                             inWatchlist && styles.actionButtonActive,
//                         ]}
//                         onPress={handleAddToWatchlist}
//                     >
//                         <Ionicons
//                             name={inWatchlist ? "bookmark" : "bookmark-outline"}
//                             size={18}
//                             color="#FFFFFF"
//                         />
//                         <Text style={styles.actionButtonText}>
//                             {inWatchlist ? "In Watchlist" : "Watchlist"}
//                         </Text>
//                     </TouchableOpacity>

//                     <TouchableOpacity
//                         style={[
//                             styles.actionButtonOutline,
//                             watched && styles.actionButtonActive,
//                         ]}
//                         onPress={handleMarkWatched}
//                     >
//                         <Ionicons
//                             name={
//                                 watched
//                                     ? "checkmark-circle"
//                                     : "checkmark-circle-outline"
//                             }
//                             size={18}
//                             color={
//                                 watched
//                                     ? "#FFFFFF"
//                                     : colors.textPrimary ||
//                                       (isDark ? "#FFFFFF" : "#1A102A")
//                             }
//                         />
//                         <Text
//                             style={[
//                                 styles.actionButtonText,
//                                 !watched && {
//                                     color:
//                                         colors.textPrimary ||
//                                         (isDark ? "#FFFFFF" : "#1A102A"),
//                                 },
//                             ]}
//                         >
//                             {watched ? "Watched" : "Mark Watched"}
//                         </Text>
//                     </TouchableOpacity>

//                     <TouchableOpacity
//                         style={styles.favoriteButton}
//                         onPress={handleToggleFavorite}
//                     >
//                         <Ionicons
//                             name={isFavorite ? "heart" : "heart-outline"}
//                             size={20}
//                             color={
//                                 isFavorite
//                                     ? "#7F56D9"
//                                     : colors.textPrimary ||
//                                       (isDark ? "#FFFFFF" : "#1A102A")
//                             }
//                         />
//                     </TouchableOpacity>
//                 </View>

//                 <View style={styles.section}>
//                     <Text style={styles.sectionTitle}>Plot Summary</Text>
//                     <Text style={styles.plotText}>{movie.overview}</Text>
//                 </View>

//                 <View style={styles.section}>
//                     <Text style={styles.sectionTitle}>Cast & Crew</Text>

//                     <ScrollView
//                         horizontal
//                         showsHorizontalScrollIndicator={false}
//                     >
//                         {cast.map((actor, index) => (
//                             <TouchableOpacity
//                                 key={`${actor.id}-${index}`}
//                                 style={styles.castItem}
//                                 onPress={() =>
//                                     router.push({
//                                         pathname: "/castprofile",
//                                         params: {
//                                             id: actor.id,
//                                             character: actor.character,
//                                         },
//                                     })
//                                 }
//                             >
//                                 <Image
//                                     source={
//                                         actor.profile_path
//                                             ? {
//                                                   uri: getImageUrl(
//                                                       actor.profile_path
//                                                   ),
//                                               }
//                                             : require("../../../assets/images/avatar.png")
//                                     }
//                                     style={styles.castImage}
//                                 />

//                                 <Text style={styles.castName} numberOfLines={1}>
//                                     {actor.name}
//                                 </Text>

//                                 <Text style={styles.castRole} numberOfLines={1}>
//                                     {actor.character}
//                                 </Text>
//                             </TouchableOpacity>
//                         ))}

//                         {director && (
//                             <View style={styles.castItem}>
//                                 <Image
//                                     source={
//                                         director.profile_path
//                                             ? {
//                                                   uri: getImageUrl(
//                                                       director.profile_path
//                                                   ),
//                                               }
//                                             : require("../../../assets/images/avatar.png")
//                                     }
//                                     style={styles.castImage}
//                                 />

//                                 <Text style={styles.castName} numberOfLines={1}>
//                                     {director.name}
//                                 </Text>

//                                 <Text style={styles.castRole} numberOfLines={1}>
//                                     Director
//                                 </Text>
//                             </View>
//                         )}
//                     </ScrollView>
//                 </View>

//                 {trailer && (
//                     <View style={styles.section}>
//                         <Text style={styles.sectionTitle}>Official Trailer</Text>

//                         <TouchableOpacity
//                             style={styles.trailerWrapper}
//                             onPress={() =>
//                                 router.push({
//                                     pathname: "/trailer",
//                                     params: {
//                                         videoKey: trailer.key,
//                                         title,
//                                     },
//                                 })
//                             }
//                         >
//                             <Image
//                                 source={{
//                                     uri: getImageUrl(movie.backdrop_path),
//                                 }}
//                                 style={styles.trailerImage}
//                             />

//                             <View style={styles.playButton}>
//                                 <Ionicons
//                                     name="play"
//                                     size={28}
//                                     color="#FFFFFF"
//                                 />
//                             </View>
//                         </TouchableOpacity>
//                     </View>
//                 )}

//                 <View style={{ height: 40 }} />
//             </ScrollView>

//             <Modal
//                 visible={showQualityModal}
//                 transparent
//                 animationType="slide"
//                 onRequestClose={() => setShowQualityModal(false)}
//             >
//                 <TouchableOpacity
//                     style={styles.modalOverlay}
//                     activeOpacity={1}
//                     onPress={() => setShowQualityModal(false)}
//                 >
//                     <View
//                         style={styles.dropdownBox}
//                         onStartShouldSetResponder={() => true}
//                     >
//                         <Text style={styles.dropdownTitle}>
//                             Select Download Quality
//                         </Text>

//                         <Text
//                             style={{
//                                 color: colors.textSecondary || "#8B859B",
//                                 fontSize: 13,
//                                 marginBottom: 12,
//                             }}
//                         >
//                             {isTV
//                                 ? `Choose quality for Season ${selectedSeason}, Episode ${selectedEpisode}.`
//                                 : "Choose the video quality you want to download."}
//                         </Text>

//                         <ScrollView
//                             style={{ maxHeight: 300 }}
//                             showsVerticalScrollIndicator={false}
//                         >
//                             {availableQualities.map((quality) => (
//                                 <TouchableOpacity
//                                     key={quality}
//                                     style={styles.dropdownItem}
//                                     onPress={() => handleSelectQuality(quality)}
//                                 >
//                                     <View style={{ flex: 1 }}>
//                                         <Text style={styles.dropdownItemText}>
//                                             {quality}p
//                                         </Text>

//                                         <Text
//                                             style={{
//                                                 color:
//                                                     colors.textSecondary ||
//                                                     "#8B859B",
//                                                 fontSize: 12,
//                                                 marginTop: 3,
//                                             }}
//                                         >
//                                             {quality <= 480
//                                                 ? "Lower data usage"
//                                                 : quality <= 720
//                                                   ? "HD quality"
//                                                   : quality <= 1080
//                                                     ? "Full HD quality"
//                                                     : "Ultra HD quality"}
//                                         </Text>
//                                     </View>

//                                     <Ionicons
//                                         name="download-outline"
//                                         size={20}
//                                         color="#7F56D9"
//                                     />
//                                 </TouchableOpacity>
//                             ))}
//                         </ScrollView>

//                         <TouchableOpacity
//                             style={styles.qualityCancelButton}
//                             onPress={() => setShowQualityModal(false)}
//                         >
//                             <Text style={styles.qualityCancelText}>Cancel</Text>
//                         </TouchableOpacity>
//                     </View>
//                 </TouchableOpacity>
//             </Modal>

//             <Modal
//                 visible={showSeasonModal}
//                 transparent
//                 animationType="slide"
//                 onRequestClose={() => setShowSeasonModal(false)}
//             >
//                 <TouchableOpacity
//                     style={styles.modalOverlay}
//                     activeOpacity={1}
//                     onPress={() => setShowSeasonModal(false)}
//                 >
//                     <View style={styles.dropdownBox}>
//                         <Text style={styles.dropdownTitle}>Select Season</Text>

//                         <ScrollView style={{ maxHeight: 300 }}>
//                             {seasonsList.map((sNum) => (
//                                 <TouchableOpacity
//                                     key={`season-${sNum}`}
//                                     style={[
//                                         styles.dropdownItem,
//                                         selectedSeason === sNum &&
//                                             styles.dropdownItemActive,
//                                     ]}
//                                     onPress={() => {
//                                         setSelectedSeason(sNum);
//                                         setSelectedEpisode(1);
//                                         setShowSeasonModal(false);
//                                     }}
//                                 >
//                                     <Text
//                                         style={[
//                                             styles.dropdownItemText,
//                                             selectedSeason === sNum &&
//                                                 styles.dropdownItemTextActive,
//                                         ]}
//                                     >
//                                         Season {sNum}
//                                     </Text>

//                                     {selectedSeason === sNum && (
//                                         <Ionicons
//                                             name="checkmark"
//                                             size={18}
//                                             color="#7F56D9"
//                                         />
//                                     )}
//                                 </TouchableOpacity>
//                             ))}
//                         </ScrollView>
//                     </View>
//                 </TouchableOpacity>
//             </Modal>

//             <Modal
//                 visible={showEpisodeModal}
//                 transparent
//                 animationType="slide"
//                 onRequestClose={() => setShowEpisodeModal(false)}
//             >
//                 <TouchableOpacity
//                     style={styles.modalOverlay}
//                     activeOpacity={1}
//                     onPress={() => setShowEpisodeModal(false)}
//                 >
//                     <View style={styles.dropdownBox}>
//                         <Text style={styles.dropdownTitle}>
//                             Select Episode (Season {selectedSeason})
//                         </Text>

//                         <ScrollView style={{ maxHeight: 300 }}>
//                             {episodesList.map((eNum) => (
//                                 <TouchableOpacity
//                                     key={`episode-${eNum}`}
//                                     style={[
//                                         styles.dropdownItem,
//                                         selectedEpisode === eNum &&
//                                             styles.dropdownItemActive,
//                                     ]}
//                                     onPress={() => {
//                                         setSelectedEpisode(eNum);
//                                         setShowEpisodeModal(false);
//                                     }}
//                                 >
//                                     <Text
//                                         style={[
//                                             styles.dropdownItemText,
//                                             selectedEpisode === eNum &&
//                                                 styles.dropdownItemTextActive,
//                                         ]}
//                                     >
//                                         Episode {eNum}
//                                     </Text>

//                                     {selectedEpisode === eNum && (
//                                         <Ionicons
//                                             name="checkmark"
//                                             size={18}
//                                             color="#7F56D9"
//                                         />
//                                     )}
//                                 </TouchableOpacity>
//                             ))}
//                         </ScrollView>
//                     </View>
//                 </TouchableOpacity>
//             </Modal>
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
//         posterWrapper: {
//             width: "100%",
//             height: 380,
//             position: "relative",
//         },
//         posterImage: {
//             width: "100%",
//             height: "100%",
//         },
//         posterOverlay: {
//             position: "absolute",
//             bottom: 0,
//             left: 0,
//             right: 0,
//             height: 45,
//         },
//         backButton: {
//             position: "absolute",
//             top: 16,
//             left: 16,
//             width: 40,
//             height: 40,
//             borderRadius: 20,
//             backgroundColor: isDark
//                 ? "rgba(0,0,0,0.5)"
//                 : "rgba(255,255,255,0.7)",
//             justifyContent: "center",
//             alignItems: "center",
//         },
//         posterTextWrapper: {
//             position: "absolute",
//             bottom: 16,
//             left: 20,
//             right: 20,
//         },
//         movieTitle: {
//             color: colors.textPrimary || (isDark ? "#FFFFFF" : "#1A102A"),
//             fontSize: 26,
//             fontFamily: "Outfit_700Bold",
//         },
//         metaRow: {
//             flexDirection: "row",
//             justifyContent: "space-between",
//             alignItems: "center",
//             marginTop: 8,
//         },
//         metaText: {
//             color: colors.textSecondary || "#C1B9F9",
//             fontSize: 13,
//             fontFamily: "Geist_400Regular",
//         },
//         ratingRow: {
//             flexDirection: "row",
//             alignItems: "center",
//             gap: 4,
//         },
//         ratingText: {
//             color: colors.textPrimary || (isDark ? "#FFFFFF" : "#1A102A"),
//             fontSize: 13,
//             fontFamily: "Outfit_700Bold",
//         },
//         genreRow: {
//             flexDirection: "row",
//             flexWrap: "wrap",
//             gap: 8,
//             paddingHorizontal: 20,
//             marginTop: 16,
//         },
//         genreChip: {
//             borderWidth: 1,
//             borderColor: colors.border || (isDark ? "#412A6F" : "#E2DCEB"),
//             backgroundColor: colors.surface || (isDark ? "transparent" : "#F4F2F8"),
//             borderRadius: 16,
//             paddingHorizontal: 14,
//             paddingVertical: 6,
//         },
//         genreChipText: {
//             color: colors.textSecondary || "#C1B9F9",
//             fontSize: 12,
//             fontFamily: "Geist_400Regular",
//         },
//         watchNowButton: {
//             flexDirection: "row",
//             alignItems: "center",
//             justifyContent: "center",
//             gap: 8,
//             height: 52,
//             borderRadius: 14,
//             backgroundColor: "#7F56D9",
//         },
//         watchNowButtonText: {
//             color: "#FFFFFF",
//             fontSize: 16,
//             fontFamily: "Outfit_700Bold",
//         },
//         downloadButton: {
//             flexDirection: "row",
//             alignItems: "center",
//             justifyContent: "center",
//             gap: 8,
//             height: 52,
//             borderRadius: 14,
//             borderWidth: 1,
//             borderColor: colors.border || (isDark ? "#412A6F" : "#E2DCEB"),
//             backgroundColor: colors.surface || (isDark ? "#180D2B" : "#F4F2F8"),
//         },
//         downloadButtonText: {
//             color: colors.textPrimary || (isDark ? "#FFFFFF" : "#1A102A"),
//             fontSize: 15,
//             fontFamily: "Outfit_700Bold",
//         },
//         tvSelectorSection: {
//             paddingHorizontal: 20,
//             marginTop: 18,
//         },
//         selectorRow: {
//             flexDirection: "row",
//             gap: 12,
//         },
//         selectorChip: {
//             flexDirection: "row",
//             alignItems: "center",
//             gap: 6,
//             paddingHorizontal: 16,
//             paddingVertical: 10,
//             borderRadius: 12,
//             borderWidth: 1,
//             borderColor: colors.border || (isDark ? "#412A6F" : "#E2DCEB"),
//             backgroundColor: colors.surface || (isDark ? "transparent" : "#F4F2F8"),
//         },
//         selectorChipText: {
//             color: colors.textPrimary || (isDark ? "#FFFFFF" : "#1A102A"),
//             fontSize: 13,
//             fontFamily: "Outfit_700Bold",
//         },
//         actionRow: {
//             flexDirection: "row",
//             gap: 12,
//             paddingHorizontal: 20,
//             marginTop: 16,
//         },
//         actionButton: {
//             flex: 1,
//             flexDirection: "row",
//             gap: 8,
//             height: 50,
//             borderRadius: 14,
//             backgroundColor: "#7F56D9",
//             justifyContent: "center",
//             alignItems: "center",
//         },
//         actionButtonOutline: {
//             flex: 1,
//             flexDirection: "row",
//             gap: 8,
//             height: 50,
//             borderRadius: 14,
//             borderWidth: 1,
//             borderColor: "#7F56D9",
//             backgroundColor: colors.surface || (isDark ? "transparent" : "#F4F2F8"),
//             justifyContent: "center",
//             alignItems: "center",
//         },
//         actionButtonActive: {
//             backgroundColor: "#5C3EA6",
//             borderColor: "#5C3EA6",
//         },
//         actionButtonText: {
//             color: "#FFFFFF",
//             fontSize: 14,
//             fontFamily: "Outfit_700Bold",
//         },
//         section: {
//             paddingHorizontal: 20,
//             marginTop: 28,
//         },
//         sectionTitle: {
//             color: colors.textPrimary || (isDark ? "#FFFFFF" : "#1A102A"),
//             fontSize: 17,
//             fontFamily: "Outfit_700Bold",
//             marginBottom: 12,
//         },
//         plotText: {
//             color: colors.textSecondary || "#B5AFC7",
//             fontSize: 14,
//             lineHeight: 22,
//             fontFamily: "Geist_400Regular",
//         },
//         castItem: {
//             width: 80,
//             marginRight: 16,
//             alignItems: "center",
//         },
//         castImage: {
//             width: 60,
//             height: 60,
//             borderRadius: 30,
//             marginBottom: 6,
//         },
//         castName: {
//             color: colors.textPrimary || (isDark ? "#FFFFFF" : "#1A102A"),
//             fontSize: 12,
//             fontFamily: "Outfit_700Bold",
//             textAlign: "center",
//         },
//         castRole: {
//             color: colors.textSecondary || "#8B859B",
//             fontSize: 11,
//             textAlign: "center",
//             fontFamily: "Geist_400Regular",
//         },
//         trailerWrapper: {
//             width: "100%",
//             height: 180,
//             borderRadius: 14,
//             overflow: "hidden",
//             position: "relative",
//         },
//         trailerImage: {
//             width: "100%",
//             height: "100%",
//         },
//         playButton: {
//             position: "absolute",
//             top: "50%",
//             left: "50%",
//             marginTop: -28,
//             marginLeft: -28,
//             width: 56,
//             height: 56,
//             borderRadius: 28,
//             backgroundColor: "rgba(127,86,217,0.85)",
//             justifyContent: "center",
//             alignItems: "center",
//         },
//         favoriteButton: {
//             width: 50,
//             height: 50,
//             borderRadius: 14,
//             borderWidth: 1,
//             borderColor: colors.border || (isDark ? "#412A6F" : "#E2DCEB"),
//             backgroundColor: colors.surface || (isDark ? "transparent" : "#F4F2F8"),
//             justifyContent: "center",
//             alignItems: "center",
//         },
//         modalOverlay: {
//             flex: 1,
//             backgroundColor: "rgba(0,0,0,0.6)",
//             justifyContent: "flex-end",
//         },
//         dropdownBox: {
//             backgroundColor: colors.card || (isDark ? "#160626" : "#FFFFFF"),
//             borderTopLeftRadius: 20,
//             borderTopRightRadius: 20,
//             padding: 20,
//             paddingBottom: 32,
//             maxHeight: "65%",
//         },
//         dropdownTitle: {
//             color: colors.textPrimary || (isDark ? "#FFFFFF" : "#1A102A"),
//             fontSize: 18,
//             fontFamily: "Outfit_700Bold",
//             marginBottom: 14,
//         },
//         dropdownItem: {
//             flexDirection: "row",
//             justifyContent: "space-between",
//             alignItems: "center",
//             paddingVertical: 14,
//             borderBottomWidth: 1,
//             borderBottomColor: colors.border || (isDark ? "#291E3B" : "#F4F2F8"),
//         },
//         dropdownItemActive: {
//             backgroundColor: isDark ? "rgba(127,86,217,0.15)" : "#F4F2F8",
//             borderRadius: 8,
//             paddingHorizontal: 8,
//         },
//         dropdownItemText: {
//             color: colors.textPrimary || (isDark ? "#FFFFFF" : "#1A102A"),
//             fontSize: 14,
//             fontFamily: "Geist_400Regular",
//         },
//         dropdownItemTextActive: {
//             color: "#7F56D9",
//             fontFamily: "Outfit_700Bold",
//         },
//         qualityCancelButton: {
//             marginTop: 14,
//             alignItems: "center",
//             paddingVertical: 14,
//             borderRadius: 12,
//             backgroundColor: isDark ? "#282142" : "#F0EBFA",
//         },
//         qualityCancelText: {
//             color: "#7F56D9",
//             fontSize: 15,
//             fontFamily: "Outfit_700Bold",
//         },
//     });

import { Ionicons } from "@expo/vector-icons";
import { LinearGradient } from "expo-linear-gradient";
import { router, useLocalSearchParams } from "expo-router";
import {
    arrayRemove,
    arrayUnion,
    doc,
    getDoc,
    updateDoc,
} from "firebase/firestore";
import { useEffect, useRef, useState } from "react";
import {
    ActivityIndicator,
    Alert,
    Image,
    Modal,
    ScrollView,
    StyleSheet,
    Text,
    TouchableOpacity,
    View,
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { useTheme } from "../../context/ThemeContext";
import { auth, db } from "../../firebaseConfig";
import {
    getBackdropUrl,
    getImageUrl,
    getMovieDetails,
    getTVDetails,
} from "../services/tmbd";
import { getAvailableDownloadQualities } from "../services/downloadManager";
import { openAd } from "../services/ads";

const REQUIRED_AD_TIME = 20;

export default function MovieDetails() {
    const { colors, theme } = useTheme();
    const isDark = theme === "dark";

    const { id, mediaType, resumeDownload } = useLocalSearchParams();
    const isTV = mediaType === "tv";

    const [movie, setMovie] = useState(null);
    const [loading, setLoading] = useState(true);
    const [isDownloading, setIsDownloading] = useState(false);
    const [adGateLoading, setAdGateLoading] = useState(false);
    const [isFavorite, setIsFavorite] = useState(false);
    const [inWatchlist, setInWatchlist] = useState(false);
    const [watched, setWatched] = useState(false);

    const [showQualityModal, setShowQualityModal] = useState(false);
    const [availableQualities, setAvailableQualities] = useState([]);

    const [selectedSeason, setSelectedSeason] = useState(1);
    const [selectedEpisode, setSelectedEpisode] = useState(1);
    const [showSeasonModal, setShowSeasonModal] = useState(false);
    const [showEpisodeModal, setShowEpisodeModal] = useState(false);

    const processedResumeToken = useRef(null);

    useEffect(() => {
        fetchMovie();
        checkStatus();
    }, [id, mediaType]);

    const fetchMovie = async () => {
        setLoading(true);

        try {
            const data = isTV
                ? await getTVDetails(id)
                : await getMovieDetails(id);

            setMovie(data);
        } catch (error) {
            console.log("FETCH MOVIE ERROR:", error?.message);
            Alert.alert("Error", "Could not load movie details.");
        } finally {
            setLoading(false);
        }
    };

    const checkStatus = async () => {
        const user = auth.currentUser;

        if (!user) return;

        try {
            const userDoc = await getDoc(doc(db, "users", user.uid));

            if (userDoc.exists()) {
                const data = userDoc.data();

                setIsFavorite(
                    (data.favorites || []).includes(Number(id))
                );

                setInWatchlist(
                    (data.watchlist || []).includes(Number(id))
                );

                setWatched(
                    (data.watched || []).includes(Number(id))
                );
            }
        } catch (error) {
            console.log(
                "Could not load movie status:",
                error?.message
            );
        }
    };

    const handleAddToWatchlist = async () => {
        const user = auth.currentUser;

        if (!user) {
            Alert.alert("Error", "You must be logged in.");
            return;
        }

        try {
            if (inWatchlist) {
                await updateDoc(doc(db, "users", user.uid), {
                    watchlist: arrayRemove(Number(id)),
                });

                setInWatchlist(false);
                Alert.alert("Removed", "Removed from your watchlist.");
            } else {
                await updateDoc(doc(db, "users", user.uid), {
                    watchlist: arrayUnion(Number(id)),
                });

                setInWatchlist(true);
                Alert.alert("Added", "Added to your watchlist.");
            }
        } catch (error) {
            console.log("WATCHLIST ERROR:", error);
            Alert.alert("Error", "Could not update watchlist.");
        }
    };

    const handleMarkWatched = async () => {
        const user = auth.currentUser;

        if (!user) {
            Alert.alert("Error", "You must be logged in.");
            return;
        }

        try {
            if (watched) {
                await updateDoc(doc(db, "users", user.uid), {
                    watched: arrayRemove(Number(id)),
                });

                setWatched(false);
                Alert.alert("Removed", "Removed from watched list.");
            } else {
                await updateDoc(doc(db, "users", user.uid), {
                    watched: arrayUnion(Number(id)),
                });

                setWatched(true);
                Alert.alert("Marked", "Marked as watched.");
            }
        } catch (error) {
            console.log("MARK WATCHED ERROR:", error);
            Alert.alert("Error", "Could not update watched list.");
        }
    };

    const handleToggleFavorite = async () => {
        const user = auth.currentUser;

        if (!user) {
            Alert.alert("Error", "You must be logged in.");
            return;
        }

        try {
            if (isFavorite) {
                await updateDoc(doc(db, "users", user.uid), {
                    favorites: arrayRemove(Number(id)),
                });

                setIsFavorite(false);
                Alert.alert("Removed", "Removed from favorites.");
            } else {
                await updateDoc(doc(db, "users", user.uid), {
                    favorites: arrayUnion(Number(id)),
                });

                setIsFavorite(true);
                Alert.alert("Added", "Added to your favorites.");
            }
        } catch (error) {
            console.log("FAVORITE ERROR:", error);
            Alert.alert("Error", "Could not update favorites.");
        }
    };

    const handleWatchNow = async () => {
        const titleName = movie?.title || movie?.name || "Watch";
        const imdbId =
            movie?.external_ids?.imdb_id || movie?.imdb_id;

        const genreIds =
            movie?.genres?.map((g) => g.id) ||
            movie?.genre_ids ||
            [];

        const isAnimation = genreIds.includes(16);
        const isJapanese = movie?.original_language === "ja";

        const dateField = movie?.release_date || movie?.first_air_date;
        const year = dateField ? dateField.slice(0, 4) : "";

        const watchParams = {
            id: String(movie?.id || id),
            imdbId: imdbId || "",
            isTV: String(Boolean(isTV)),
            isAnime: String(isAnimation && isJapanese),
            season: String(isTV ? selectedSeason || 1 : 1),
            episode: String(isTV ? selectedEpisode || 1 : 1),
            title: titleName,
            year,
        };

        await runActionAdGate("watch", "/watch", watchParams);
    };


    const runActionAdGate = async (
        action,
        destination,
        extraParams = {}
    ) => {
        if (adGateLoading) return;

        setAdGateLoading(true);

        const rewardParams = {
            destination,
            action,
            id: String(id),
            mediaType: String(mediaType || "movie"),
            ...extraParams,
        };

        try {
            console.log("========== ACTION GATE START ==========");
            console.log("Action:", action);
            console.log("Destination:", destination);
            console.log("openAd type:", typeof openAd);

            if (typeof openAd !== "function") {
                throw new Error(
                    `openAd is not a function. Received: ${typeof openAd}`
                );
            }

            const startTime = Date.now();

            console.log("Calling openAd()...");

            await openAd();

            console.log("openAd() completed.");

            const timeSpent = (Date.now() - startTime) / 1000;

            console.log(`${action} ad time spent:`, timeSpent);

            if (timeSpent >= REQUIRED_AD_TIME) {
                if (action === "download") {
                    console.log("Starting download quality lookup...");
                    await handleDownload();
                } else {
                    console.log("Navigating to:", destination);

                    router.push({
                        pathname: destination,
                        params: extraParams,
                    });
                }
            } else {
                console.log("Ad time below required duration.");

                router.push({
                    pathname: "/ad-reward",
                    params: rewardParams,
                });
            }
        } catch (error) {
            console.log("========== ACTION ERROR ==========");
            console.log("Action:", action);
            console.log("Error message:", error?.message);
            console.log("Error name:", error?.name);
            console.log("Error stack:", error?.stack);
            console.log("Full error:", error);

            Alert.alert(
                "Debug Error",
                `${action}: ${error?.message || String(error)}`
            );
        } finally {
            setAdGateLoading(false);
            console.log("========== ACTION GATE END ==========");
        }
    };

    const handleDownload = async () => {
        if (isDownloading) return;

        const titleName = movie?.title || movie?.name || "Movie";
        const releaseDate =
            movie?.release_date || movie?.first_air_date || "";
        const releaseYear = releaseDate
            ? releaseDate.slice(0, 4)
            : "";

        setIsDownloading(true);

        try {
            console.log("========== DOWNLOAD LOOKUP START ==========");
            console.log("Title:", titleName);
            console.log("Year:", releaseYear);
            console.log("Media type:", isTV ? "tv" : "movie");
            console.log("Season:", selectedSeason);
            console.log("Episode:", selectedEpisode);
            console.log(
                "getAvailableDownloadQualities type:",
                typeof getAvailableDownloadQualities
            );

            if (typeof getAvailableDownloadQualities !== "function") {
                throw new Error(
                    "getAvailableDownloadQualities is not a function."
                );
            }

            const qualities = await getAvailableDownloadQualities({
                title: titleName,
                year: releaseYear,
                mediaType: isTV ? "tv" : "movie",
                season: selectedSeason,
                episode: selectedEpisode,
            });

            console.log("Download qualities received:", qualities);

            if (!qualities.length) {
                throw new Error(
                    "No downloadable qualities are available."
                );
            }

            setAvailableQualities(qualities);
            setShowQualityModal(true);
        } catch (error) {
            console.log("========== DOWNLOAD ERROR ==========");
            console.log("Error message:", error?.message);
            console.log("Error stack:", error?.stack);
            console.log("Full error:", error);

            Alert.alert(
                "Download Unavailable",
                error?.message ||
                    "Could not retrieve available download qualities."
            );
        } finally {
            setIsDownloading(false);
            console.log("========== DOWNLOAD LOOKUP END ==========");
        }
    };

    useEffect(() => {
        const resumeToken = Array.isArray(resumeDownload)
            ? resumeDownload[0]
            : resumeDownload;

        if (
            !resumeToken ||
            loading ||
            !movie ||
            processedResumeToken.current === resumeToken
        ) {
            return;
        }

        processedResumeToken.current = resumeToken;

        handleDownload();
    }, [resumeDownload, loading, movie]);

    const handleSelectQuality = (resolution) => {
        setShowQualityModal(false);

        const titleName = movie?.title || movie?.name || "Movie";
        const targetId = String(movie?.id || id);

        const releaseDate =
            movie?.release_date || movie?.first_air_date || "";

        const releaseYear = releaseDate
            ? releaseDate.slice(0, 4)
            : "";

        router.push({
            pathname: "/downloads",
            params: {
                id: targetId,
                title: titleName,
                year: releaseYear,
                mediaType: isTV ? "tv" : "movie",
                season: String(isTV ? selectedSeason : 1),
                episode: String(isTV ? selectedEpisode : 1),
                resolution: String(resolution),
                poster: movie?.poster_path
                    ? getImageUrl(movie.poster_path)
                    : "",
                backdrop: movie?.backdrop_path
                    ? getBackdropUrl(movie.backdrop_path)
                    : "",
                downloadUserId: auth.currentUser?.uid || "",
                downloadRequest: String(Date.now()),
            },
        });
    };

    const styles = getStyles(colors, isDark);

    if (loading || !movie) {
        return (
            <SafeAreaView style={styles.container}>
                <ActivityIndicator
                    size="large"
                    color="#7F56D9"
                    style={{ marginTop: 60 }}
                />
            </SafeAreaView>
        );
    }

    const title = movie.title || movie.name;
    const dateField = movie.release_date || movie.first_air_date;

    const trailer =
        movie.videos?.results?.find(
            (v) => v.type === "Trailer" && v.site === "YouTube"
        ) ||
        movie.videos?.results?.find((v) => v.site === "YouTube");

    const runtimeText = isTV
        ? movie.number_of_seasons
            ? `${movie.number_of_seasons} Season${
                  movie.number_of_seasons > 1 ? "s" : ""
              }`
            : ""
        : movie.runtime
          ? `${Math.floor(movie.runtime / 60)}h ${movie.runtime % 60}m`
          : "";

    const cast = (movie.credits?.cast || []).filter(
        (actor) => actor && actor.id
    );

    const director = movie.credits?.crew?.find(
        (c) => c.job === "Director"
    );

    const seasonsList = Array.from(
        { length: movie.number_of_seasons || 1 },
        (_, i) => i + 1
    );

    const currentSeasonObj = movie.seasons?.find(
        (s) => s.season_number === selectedSeason
    );

    const maxEpisodes = currentSeasonObj?.episode_count || 24;

    const episodesList = Array.from(
        { length: maxEpisodes },
        (_, i) => i + 1
    );

    const backButtonPress = () => {
        if (router.canGoBack()) {
            router.back();
        } else {
            router.push("/(tabs)/home");
        }
    };

    const handleTrailerPress = () => {
        if (!trailer?.key) {
            Alert.alert("Trailer Unavailable", "No trailer is available.");
            return;
        }

        runActionAdGate("trailer", "/trailer", {
            videoKey: trailer.key,
            title,
        });
    };

    const handleDownloadPress = () => {
        runActionAdGate("download", "/downloads");
    };

    return (
        <SafeAreaView style={styles.container}>
            <ScrollView showsVerticalScrollIndicator={false}>
                <View style={styles.posterWrapper}>
                    <Image
                        source={{
                            uri: getBackdropUrl(
                                movie.backdrop_path || movie.poster_path
                            ),
                        }}
                        style={styles.posterImage}
                    />

                    <LinearGradient
                        colors={[
                            "transparent",
                            isDark
                                ? "rgba(9,3,21,0.5)"
                                : "rgba(255,255,255,0.5)",
                            colors.background ||
                                (isDark ? "#090315" : "#FFFFFF"),
                        ]}
                        style={styles.posterOverlay}
                    />

                    <TouchableOpacity
                        style={styles.backButton}
                        onPress={backButtonPress}
                    >
                        <Ionicons
                            name="arrow-back"
                            size={22}
                            color={isDark ? "#FFFFFF" : "#1A102A"}
                        />
                    </TouchableOpacity>

                    <View style={styles.posterTextWrapper}>
                        <Text style={styles.movieTitle}>{title}</Text>

                        <View style={styles.metaRow}>
                            <Text style={styles.metaText}>
                                {dateField?.slice(0, 4)} · {runtimeText}
                            </Text>

                            <View style={styles.ratingRow}>
                                <Ionicons
                                    name="star"
                                    size={14}
                                    color="#F5C518"
                                />
                                <Text style={styles.ratingText}>
                                    {movie.vote_average?.toFixed(1)}
                                </Text>
                            </View>
                        </View>
                    </View>
                </View>

                <View style={styles.genreRow}>
                    {movie.genres?.map((g) => (
                        <View key={g.id} style={styles.genreChip}>
                            <Text style={styles.genreChipText}>
                                {g.name}
                            </Text>
                        </View>
                    ))}
                </View>

                <View
                    style={{
                        paddingHorizontal: 20,
                        marginTop: 16,
                        gap: 10,
                    }}
                >
                    <TouchableOpacity
                        style={styles.watchNowButton}
                        onPress={handleWatchNow}
                        disabled={adGateLoading}
                    >
                        {adGateLoading ? (
                            <ActivityIndicator color="#FFFFFF" />
                        ) : (
                            <>
                                <Ionicons
                                    name="play"
                                    size={20}
                                    color="#FFFFFF"
                                />
                                <Text style={styles.watchNowButtonText}>
                                    {isTV
                                        ? `Watch Season ${selectedSeason} Ep ${selectedEpisode}`
                                        : "Watch Movie"}
                                </Text>
                            </>
                        )}
                    </TouchableOpacity>

                    <TouchableOpacity
                        style={styles.downloadButton}
                        onPress={handleDownloadPress}
                        disabled={isDownloading || adGateLoading}
                    >
                        {isDownloading || adGateLoading ? (
                            <ActivityIndicator
                                size="small"
                                color="#7F56D9"
                            />
                        ) : (
                            <>
                                <Ionicons
                                    name="download-outline"
                                    size={20}
                                    color={
                                        colors.textPrimary ||
                                        (isDark ? "#FFFFFF" : "#1A102A")
                                    }
                                />
                                <Text style={styles.downloadButtonText}>
                                    {isTV
                                        ? `Download Season ${selectedSeason} Ep ${selectedEpisode}`
                                        : "Download Movie"}
                                </Text>
                            </>
                        )}
                    </TouchableOpacity>
                </View>

                {isTV && movie.number_of_seasons > 0 && (
                    <View style={styles.tvSelectorSection}>
                        <Text style={styles.sectionTitle}>
                            Select Episode
                        </Text>

                        <View style={styles.selectorRow}>
                            <TouchableOpacity
                                style={styles.selectorChip}
                                onPress={() => setShowSeasonModal(true)}
                            >
                                <Text style={styles.selectorChipText}>
                                    Season {selectedSeason}
                                </Text>
                                <Ionicons
                                    name="chevron-down"
                                    size={14}
                                    color={colors.textSecondary || "#C1B9F9"}
                                />
                            </TouchableOpacity>

                            <TouchableOpacity
                                style={styles.selectorChip}
                                onPress={() => setShowEpisodeModal(true)}
                            >
                                <Text style={styles.selectorChipText}>
                                    Episode {selectedEpisode}
                                </Text>
                                <Ionicons
                                    name="chevron-down"
                                    size={14}
                                    color={colors.textSecondary || "#C1B9F9"}
                                />
                            </TouchableOpacity>
                        </View>
                    </View>
                )}

                <View style={styles.actionRow}>
                    <TouchableOpacity
                        style={[
                            styles.actionButton,
                            inWatchlist && styles.actionButtonActive,
                        ]}
                        onPress={handleAddToWatchlist}
                    >
                        <Ionicons
                            name={inWatchlist ? "bookmark" : "bookmark-outline"}
                            size={18}
                            color="#FFFFFF"
                        />
                        <Text style={styles.actionButtonText}>
                            {inWatchlist ? "In Watchlist" : "Watchlist"}
                        </Text>
                    </TouchableOpacity>

                    <TouchableOpacity
                        style={[
                            styles.actionButtonOutline,
                            watched && styles.actionButtonActive,
                        ]}
                        onPress={handleMarkWatched}
                    >
                        <Ionicons
                            name={
                                watched
                                    ? "checkmark-circle"
                                    : "checkmark-circle-outline"
                            }
                            size={18}
                            color={
                                watched
                                    ? "#FFFFFF"
                                    : colors.textPrimary ||
                                      (isDark ? "#FFFFFF" : "#1A102A")
                            }
                        />
                        <Text
                            style={[
                                styles.actionButtonText,
                                !watched && {
                                    color:
                                        colors.textPrimary ||
                                        (isDark ? "#FFFFFF" : "#1A102A"),
                                },
                            ]}
                        >
                            {watched ? "Watched" : "Mark Watched"}
                        </Text>
                    </TouchableOpacity>

                    <TouchableOpacity
                        style={styles.favoriteButton}
                        onPress={handleToggleFavorite}
                    >
                        <Ionicons
                            name={isFavorite ? "heart" : "heart-outline"}
                            size={20}
                            color={
                                isFavorite
                                    ? "#7F56D9"
                                    : colors.textPrimary ||
                                      (isDark ? "#FFFFFF" : "#1A102A")
                            }
                        />
                    </TouchableOpacity>
                </View>

                <View style={styles.section}>
                    <Text style={styles.sectionTitle}>Plot Summary</Text>
                    <Text style={styles.plotText}>{movie.overview}</Text>
                </View>

                <View style={styles.section}>
                    <Text style={styles.sectionTitle}>Cast & Crew</Text>

                    <ScrollView
                        horizontal
                        showsHorizontalScrollIndicator={false}
                    >
                        {cast.map((actor, index) => (
                            <TouchableOpacity
                                key={`${actor.id}-${index}`}
                                style={styles.castItem}
                                onPress={() =>
                                    router.push({
                                        pathname: "/castprofile",
                                        params: {
                                            id: actor.id,
                                            character: actor.character,
                                        },
                                    })
                                }
                            >
                                <Image
                                    source={
                                        actor.profile_path
                                            ? {
                                                  uri: getImageUrl(
                                                      actor.profile_path
                                                  ),
                                              }
                                            : require("../../../assets/images/avatar.png")
                                    }
                                    style={styles.castImage}
                                />

                                <Text style={styles.castName} numberOfLines={1}>
                                    {actor.name}
                                </Text>

                                <Text style={styles.castRole} numberOfLines={1}>
                                    {actor.character}
                                </Text>
                            </TouchableOpacity>
                        ))}

                        {director && (
                            <View style={styles.castItem}>
                                <Image
                                    source={
                                        director.profile_path
                                            ? {
                                                  uri: getImageUrl(
                                                      director.profile_path
                                                  ),
                                              }
                                            : require("../../../assets/images/avatar.png")
                                    }
                                    style={styles.castImage}
                                />

                                <Text style={styles.castName} numberOfLines={1}>
                                    {director.name}
                                </Text>

                                <Text style={styles.castRole} numberOfLines={1}>
                                    Director
                                </Text>
                            </View>
                        )}
                    </ScrollView>
                </View>

                {trailer && (
                    <View style={styles.section}>
                        <Text style={styles.sectionTitle}>
                            Official Trailer
                        </Text>

                        <TouchableOpacity
                            style={styles.trailerWrapper}
                            onPress={handleTrailerPress}
                            disabled={adGateLoading}
                        >
                            <Image
                                source={{
                                    uri: getImageUrl(movie.backdrop_path),
                                }}
                                style={styles.trailerImage}
                            />

                            <View style={styles.playButton}>
                                <Ionicons
                                    name="play"
                                    size={28}
                                    color="#FFFFFF"
                                />
                            </View>
                        </TouchableOpacity>
                    </View>
                )}

                <View style={{ height: 40 }} />
            </ScrollView>

            <Modal
                visible={showQualityModal}
                transparent
                animationType="slide"
                onRequestClose={() => setShowQualityModal(false)}
            >
                <TouchableOpacity
                    style={styles.modalOverlay}
                    activeOpacity={1}
                    onPress={() => setShowQualityModal(false)}
                >
                    <View
                        style={styles.dropdownBox}
                        onStartShouldSetResponder={() => true}
                    >
                        <Text style={styles.dropdownTitle}>
                            Select Download Quality
                        </Text>

                        <Text
                            style={{
                                color: colors.textSecondary || "#8B859B",
                                fontSize: 13,
                                marginBottom: 12,
                            }}
                        >
                            {isTV
                                ? `Choose quality for Season ${selectedSeason}, Episode ${selectedEpisode}.`
                                : "Choose the video quality you want to download."}
                        </Text>

                        <ScrollView
                            style={{ maxHeight: 300 }}
                            showsVerticalScrollIndicator={false}
                        >
                            {availableQualities.map((quality) => (
                                <TouchableOpacity
                                    key={quality}
                                    style={styles.dropdownItem}
                                    onPress={() => handleSelectQuality(quality)}
                                >
                                    <View style={{ flex: 1 }}>
                                        <Text style={styles.dropdownItemText}>
                                            {quality}p
                                        </Text>

                                        <Text
                                            style={{
                                                color:
                                                    colors.textSecondary ||
                                                    "#8B859B",
                                                fontSize: 12,
                                                marginTop: 3,
                                            }}
                                        >
                                            {quality <= 480
                                                ? "Lower data usage"
                                                : quality <= 720
                                                  ? "HD quality"
                                                  : quality <= 1080
                                                    ? "Full HD quality"
                                                    : "Ultra HD quality"}
                                        </Text>
                                    </View>

                                    <Ionicons
                                        name="download-outline"
                                        size={20}
                                        color="#7F56D9"
                                    />
                                </TouchableOpacity>
                            ))}
                        </ScrollView>

                        <TouchableOpacity
                            style={styles.qualityCancelButton}
                            onPress={() => setShowQualityModal(false)}
                        >
                            <Text style={styles.qualityCancelText}>
                                Cancel
                            </Text>
                        </TouchableOpacity>
                    </View>
                </TouchableOpacity>
            </Modal>

            <Modal
                visible={showSeasonModal}
                transparent
                animationType="slide"
                onRequestClose={() => setShowSeasonModal(false)}
            >
                <TouchableOpacity
                    style={styles.modalOverlay}
                    activeOpacity={1}
                    onPress={() => setShowSeasonModal(false)}
                >
                    <View style={styles.dropdownBox}>
                        <Text style={styles.dropdownTitle}>
                            Select Season
                        </Text>

                        <ScrollView style={{ maxHeight: 300 }}>
                            {seasonsList.map((sNum) => (
                                <TouchableOpacity
                                    key={`season-${sNum}`}
                                    style={[
                                        styles.dropdownItem,
                                        selectedSeason === sNum &&
                                            styles.dropdownItemActive,
                                    ]}
                                    onPress={() => {
                                        setSelectedSeason(sNum);
                                        setSelectedEpisode(1);
                                        setShowSeasonModal(false);
                                    }}
                                >
                                    <Text
                                        style={[
                                            styles.dropdownItemText,
                                            selectedSeason === sNum &&
                                                styles.dropdownItemTextActive,
                                        ]}
                                    >
                                        Season {sNum}
                                    </Text>

                                    {selectedSeason === sNum && (
                                        <Ionicons
                                            name="checkmark"
                                            size={18}
                                            color="#7F56D9"
                                        />
                                    )}
                                </TouchableOpacity>
                            ))}
                        </ScrollView>
                    </View>
                </TouchableOpacity>
            </Modal>

            <Modal
                visible={showEpisodeModal}
                transparent
                animationType="slide"
                onRequestClose={() => setShowEpisodeModal(false)}
            >
                <TouchableOpacity
                    style={styles.modalOverlay}
                    activeOpacity={1}
                    onPress={() => setShowEpisodeModal(false)}
                >
                    <View style={styles.dropdownBox}>
                        <Text style={styles.dropdownTitle}>
                            Select Episode (Season {selectedSeason})
                        </Text>

                        <ScrollView style={{ maxHeight: 300 }}>
                            {episodesList.map((eNum) => (
                                <TouchableOpacity
                                    key={`episode-${eNum}`}
                                    style={[
                                        styles.dropdownItem,
                                        selectedEpisode === eNum &&
                                            styles.dropdownItemActive,
                                    ]}
                                    onPress={() => {
                                        setSelectedEpisode(eNum);
                                        setShowEpisodeModal(false);
                                    }}
                                >
                                    <Text
                                        style={[
                                            styles.dropdownItemText,
                                            selectedEpisode === eNum &&
                                                styles.dropdownItemTextActive,
                                        ]}
                                    >
                                        Episode {eNum}
                                    </Text>

                                    {selectedEpisode === eNum && (
                                        <Ionicons
                                            name="checkmark"
                                            size={18}
                                            color="#7F56D9"
                                        />
                                    )}
                                </TouchableOpacity>
                            ))}
                        </ScrollView>
                    </View>
                </TouchableOpacity>
            </Modal>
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
        posterWrapper: {
            width: "100%",
            height: 380,
            position: "relative",
        },
        posterImage: {
            width: "100%",
            height: "100%",
        },
        posterOverlay: {
            position: "absolute",
            bottom: 0,
            left: 0,
            right: 0,
            height: 45,
        },
        backButton: {
            position: "absolute",
            top: 16,
            left: 16,
            width: 40,
            height: 40,
            borderRadius: 20,
            backgroundColor: isDark
                ? "rgba(0,0,0,0.5)"
                : "rgba(255,255,255,0.7)",
            justifyContent: "center",
            alignItems: "center",
        },
        posterTextWrapper: {
            position: "absolute",
            bottom: 16,
            left: 20,
            right: 20,
        },
        movieTitle: {
            color: colors.textPrimary || (isDark ? "#FFFFFF" : "#1A102A"),
            fontSize: 26,
            fontFamily: "Outfit_700Bold",
        },
        metaRow: {
            flexDirection: "row",
            justifyContent: "space-between",
            alignItems: "center",
            marginTop: 8,
        },
        metaText: {
            color: colors.textSecondary || "#C1B9F9",
            fontSize: 13,
            fontFamily: "Geist_400Regular",
        },
        ratingRow: {
            flexDirection: "row",
            alignItems: "center",
            gap: 4,
        },
        ratingText: {
            color: colors.textPrimary || (isDark ? "#FFFFFF" : "#1A102A"),
            fontSize: 13,
            fontFamily: "Outfit_700Bold",
        },
        genreRow: {
            flexDirection: "row",
            flexWrap: "wrap",
            gap: 8,
            paddingHorizontal: 20,
            marginTop: 16,
        },
        genreChip: {
            borderWidth: 1,
            borderColor: colors.border || (isDark ? "#412A6F" : "#E2DCEB"),
            backgroundColor:
                colors.surface || (isDark ? "transparent" : "#F4F2F8"),
            borderRadius: 16,
            paddingHorizontal: 14,
            paddingVertical: 6,
        },
        genreChipText: {
            color: colors.textSecondary || "#C1B9F9",
            fontSize: 12,
            fontFamily: "Geist_400Regular",
        },
        watchNowButton: {
            flexDirection: "row",
            alignItems: "center",
            justifyContent: "center",
            gap: 8,
            height: 52,
            borderRadius: 14,
            backgroundColor: "#7F56D9",
        },
        watchNowButtonText: {
            color: "#FFFFFF",
            fontSize: 16,
            fontFamily: "Outfit_700Bold",
        },
        downloadButton: {
            flexDirection: "row",
            alignItems: "center",
            justifyContent: "center",
            gap: 8,
            height: 52,
            borderRadius: 14,
            borderWidth: 1,
            borderColor: colors.border || (isDark ? "#412A6F" : "#E2DCEB"),
            backgroundColor:
                colors.surface || (isDark ? "#180D2B" : "#F4F2F8"),
        },
        downloadButtonText: {
            color: colors.textPrimary || (isDark ? "#FFFFFF" : "#1A102A"),
            fontSize: 15,
            fontFamily: "Outfit_700Bold",
        },
        tvSelectorSection: {
            paddingHorizontal: 20,
            marginTop: 18,
        },
        selectorRow: {
            flexDirection: "row",
            gap: 12,
        },
        selectorChip: {
            flexDirection: "row",
            alignItems: "center",
            gap: 6,
            paddingHorizontal: 16,
            paddingVertical: 10,
            borderRadius: 12,
            borderWidth: 1,
            borderColor: colors.border || (isDark ? "#412A6F" : "#E2DCEB"),
            backgroundColor:
                colors.surface || (isDark ? "transparent" : "#F4F2F8"),
        },
        selectorChipText: {
            color: colors.textPrimary || (isDark ? "#FFFFFF" : "#1A102A"),
            fontSize: 13,
            fontFamily: "Outfit_700Bold",
        },
        actionRow: {
            flexDirection: "row",
            gap: 12,
            paddingHorizontal: 20,
            marginTop: 16,
        },
        actionButton: {
            flex: 1,
            flexDirection: "row",
            gap: 8,
            height: 50,
            borderRadius: 14,
            backgroundColor: "#7F56D9",
            justifyContent: "center",
            alignItems: "center",
        },
        actionButtonOutline: {
            flex: 1,
            flexDirection: "row",
            gap: 8,
            height: 50,
            borderRadius: 14,
            borderWidth: 1,
            borderColor: "#7F56D9",
            backgroundColor:
                colors.surface || (isDark ? "transparent" : "#F4F2F8"),
            justifyContent: "center",
            alignItems: "center",
        },
        actionButtonActive: {
            backgroundColor: "#5C3EA6",
            borderColor: "#5C3EA6",
        },
        actionButtonText: {
            color: "#FFFFFF",
            fontSize: 14,
            fontFamily: "Outfit_700Bold",
        },
        section: {
            paddingHorizontal: 20,
            marginTop: 28,
        },
        sectionTitle: {
            color: colors.textPrimary || (isDark ? "#FFFFFF" : "#1A102A"),
            fontSize: 17,
            fontFamily: "Outfit_700Bold",
            marginBottom: 12,
        },
        plotText: {
            color: colors.textSecondary || "#B5AFC7",
            fontSize: 14,
            lineHeight: 22,
            fontFamily: "Geist_400Regular",
        },
        castItem: {
            width: 80,
            marginRight: 16,
            alignItems: "center",
        },
        castImage: {
            width: 60,
            height: 60,
            borderRadius: 30,
            marginBottom: 6,
        },
        castName: {
            color: colors.textPrimary || (isDark ? "#FFFFFF" : "#1A102A"),
            fontSize: 12,
            fontFamily: "Outfit_700Bold",
            textAlign: "center",
        },
        castRole: {
            color: colors.textSecondary || "#8B859B",
            fontSize: 11,
            textAlign: "center",
            fontFamily: "Geist_400Regular",
        },
        trailerWrapper: {
            width: "100%",
            height: 180,
            borderRadius: 14,
            overflow: "hidden",
            position: "relative",
        },
        trailerImage: {
            width: "100%",
            height: "100%",
        },
        playButton: {
            position: "absolute",
            top: "50%",
            left: "50%",
            marginTop: -28,
            marginLeft: -28,
            width: 56,
            height: 56,
            borderRadius: 28,
            backgroundColor: "rgba(127,86,217,0.85)",
            justifyContent: "center",
            alignItems: "center",
        },
        favoriteButton: {
            width: 50,
            height: 50,
            borderRadius: 14,
            borderWidth: 1,
            borderColor: colors.border || (isDark ? "#412A6F" : "#E2DCEB"),
            backgroundColor:
                colors.surface || (isDark ? "transparent" : "#F4F2F8"),
            justifyContent: "center",
            alignItems: "center",
        },
        modalOverlay: {
            flex: 1,
            backgroundColor: "rgba(0,0,0,0.6)",
            justifyContent: "flex-end",
        },
        dropdownBox: {
            backgroundColor: colors.card || (isDark ? "#160626" : "#FFFFFF"),
            borderTopLeftRadius: 20,
            borderTopRightRadius: 20,
            padding: 20,
            paddingBottom: 32,
            maxHeight: "65%",
        },
        dropdownTitle: {
            color: colors.textPrimary || (isDark ? "#FFFFFF" : "#1A102A"),
            fontSize: 18,
            fontFamily: "Outfit_700Bold",
            marginBottom: 14,
        },
        dropdownItem: {
            flexDirection: "row",
            justifyContent: "space-between",
            alignItems: "center",
            paddingVertical: 14,
            borderBottomWidth: 1,
            borderBottomColor:
                colors.border || (isDark ? "#291E3B" : "#F4F2F8"),
        },
        dropdownItemActive: {
            backgroundColor: isDark
                ? "rgba(127,86,217,0.15)"
                : "#F4F2F8",
            borderRadius: 8,
            paddingHorizontal: 8,
        },
        dropdownItemText: {
            color: colors.textPrimary || (isDark ? "#FFFFFF" : "#1A102A"),
            fontSize: 14,
            fontFamily: "Geist_400Regular",
        },
        dropdownItemTextActive: {
            color: "#7F56D9",
            fontFamily: "Outfit_700Bold",
        },
        qualityCancelButton: {
            marginTop: 14,
            alignItems: "center",
            paddingVertical: 14,
            borderRadius: 12,
            backgroundColor: isDark ? "#282142" : "#F0EBFA",
        },
        qualityCancelText: {
            color: "#7F56D9",
            fontSize: 15,
            fontFamily: "Outfit_700Bold",
        },
    });
