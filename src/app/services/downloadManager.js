

// import * as FileSystem from 'expo-file-system/legacy';
// import AsyncStorage from '@react-native-async-storage/async-storage';

// const API_BASE_URL = process.env.EXPO_PUBLIC_MOVIEBOX_API_URL;
// const DOWNLOADS_FOLDER = `${FileSystem.documentDirectory}kevi/`;

// const getDownloadsStorageKey = (userId) => {
//   `@kevi_completed_downloads_${userId}`;
//   if (!userId) {
//     throw new Error('A signed-in user is required to access downloads.');
//   }

//   return `@kevi_completed_downloads_${userId}`;
// };

// export const getDownloadKey = (item) => {
//   const id = String(item.id);
//   const resolution = Number(item.resolution || 360);

//   if (item.mediaType === 'tv' || item.isTV) {
//     return `${id}_s${item.season || 1}_e${item.episode || 1}_${resolution}p`;
//   }

//   return `${id}_movie_${resolution}p`;
// };

// const ensureDownloadFolder = async () => {
//   const info = await FileSystem.getInfoAsync(DOWNLOADS_FOLDER);

//   if (!info.exists) {
//     await FileSystem.makeDirectoryAsync(DOWNLOADS_FOLDER, {
//       intermediates: true,
//     });
//   }
// };


// export const getSavedDownloads = async (userId) => {
//   const storageKey = getDownloadsStorageKey(userId);

//   try {
//     const stored = await AsyncStorage.getItem(storageKey);
//     const downloads = stored ? JSON.parse(stored) : [];

//     console.log('DOWNLOADS STORAGE KEY:', storageKey);
//     console.log(
//       'SAVED TITLES FOR UID:',
//       userId,
//       downloads.map((item) => item.title)
//     );

//     const validDownloads = [];

//     for (const item of downloads) {
//       if (!item.fileUri) continue;

//       const info = await FileSystem.getInfoAsync(item.fileUri);

//       if (info.exists && info.size > 0) {
//         validDownloads.push(item);
//       }
//     }

//     if (validDownloads.length !== downloads.length) {
//       await AsyncStorage.setItem(
//         storageKey,
//         JSON.stringify(validDownloads)
//       );
//     }

//     return validDownloads;
//   } catch (error) {
//     console.error('Could not load downloads:', error);
//     return [];
//   }
// };



// export const saveCompletedDownload = async (item, userId) => {
//     const storageKey = getDownloadsStorageKey(userId);
//     const current = await getSavedDownloads(userId);
//     const key = getDownloadKey(item);

//     const ownedItem = {
//         ...item,
//         ownerUid: userId,
//     };

//     const updated = [
//         ownedItem,
//         ...current.filter(
//             (saved) => getDownloadKey(saved) !== key
//         ),
//     ];

//     await AsyncStorage.setItem(
//         storageKey,
//         JSON.stringify(updated)
//     );

//     return updated;
// };


// export const deleteDownloadFile = async (item, userId) => {
//   const storageKey = getDownloadsStorageKey(userId);

//   if (item.fileUri) {
//     await FileSystem.deleteAsync(item.fileUri, {
//       idempotent: true,
//     });
//   }

//   const stored = await AsyncStorage.getItem(storageKey);
//   const current = stored ? JSON.parse(stored) : [];
//   const key = getDownloadKey(item);

//   const updated = current.filter(
//     (saved) => getDownloadKey(saved) !== key
//   );

//   await AsyncStorage.setItem(storageKey, JSON.stringify(updated));

//   return updated;
// };

// export const getAvailableDownloadQualities = async ({
//   title,
//   year,
//   mediaType = 'movie',
//   season = 1,
//   episode = 1,
// }) => {
//   if (!String(title || '').trim()) {
//     throw new Error('A title is required.');
//   }

//   const query = new URLSearchParams({
//     title: String(title).trim(),
//     media_type: mediaType,
//     season: String(season),
//     episode: String(episode),
//   });

//   if (year) query.set('year', String(year));

//   let response;

//   try {
//     response = await fetch(
//       `${API_BASE_URL}/api/v1/download/qualities?${query.toString()}`
//     );
//   } catch {
//     throw new Error(
//       'Could not connect to the download server. Check your internet connection.'
//     );
//   }

//   const responseText = await response.text();
//   let data;

//   try {
//     data = JSON.parse(responseText);
//   } catch {
//     throw new Error(
//       `The download server returned an invalid response (HTTP ${response.status}).`
//     );
//   }

//   if (!response.ok) {
//     throw new Error(
//       typeof data.detail === 'string'
//         ? data.detail
//         : `Could not find available qualities (HTTP ${response.status}).`
//     );
//   }

//   const qualities = [
//     ...new Set(
//       (Array.isArray(data.qualities) ? data.qualities : [])
//         .map(Number)
//         .filter((quality) => Number.isInteger(quality) && quality > 0)
//     ),
//   ].sort((a, b) => a - b);

//   if (!qualities.length) {
//     throw new Error('No downloadable qualities are available.');
//   }

//   return qualities;
// };

// export const resolveDownloadUrl = async ({
//   title,
//   year,
//   resolution = 360,
//   mediaType = 'movie',
//   season = 1,
//   episode = 1,
// }) => {
//   if (!String(title || '').trim()) {
//     throw new Error('A title is required.');
//   }

//   const query = new URLSearchParams({
//     title: String(title).trim(),
//     resolution: String(resolution),
//     media_type: mediaType,
//     season: String(season),
//     episode: String(episode),
//   });

//   if (year) query.set('year', String(year));

//   let response;

//   try {
//     response = await fetch(
//       `${API_BASE_URL}/api/v1/download/resolve?${query.toString()}`
//     );
//   } catch {
//     throw new Error(
//       'Could not connect to the download server. Check your internet connection.'
//     );
//   }

//   const responseText = await response.text();
//   let data;

//   try {
//     data = JSON.parse(responseText);
//   } catch {
//     throw new Error(
//       `The download server returned an invalid response (HTTP ${response.status}).`
//     );
//   }

//   if (!response.ok) {
//     throw new Error(
//       typeof data.detail === 'string'
//         ? data.detail
//         : `Could not find a download (HTTP ${response.status}).`
//     );
//   }

//   const downloadUrl = data.download_url || data.url;

//   if (
//     typeof downloadUrl !== 'string' ||
//     !/^https:\/\//i.test(downloadUrl)
//   ) {
//     throw new Error('The server did not return a valid HTTPS video URL.');
//   }

//   return {
//     ...data,
//     download_url: downloadUrl,
//   };
// };

// export const startVideoDownload = (
//   movieData,
//   onProgress,
//   onComplete,
//   onError
// ) => {
//   let resumable = null;
//   let targetUri = null;
//   let cancelled = false;
//   let paused = false;
//   let resolving = true;
//   let settled = false;
//   let hasStarted = false;
//   let pauseRequested = false;
//   let transferGeneration = 0;
//   let activePromise = null;
//   let cancelPromise = null;

//   const resolution = Number(movieData.resolution || 360);
//   const mediaType =
//     movieData.mediaType === 'tv' || movieData.isTV ? 'tv' : 'movie';

//   const reportError = (error) => {
//     if (cancelled || settled) return;

//     settled = true;

//     onError?.(
//       error instanceof Error ? error : new Error('The download failed.')
//     );
//   };

//   const finishDownload = async (result, generation) => {
//     if (
//       cancelled ||
//       settled ||
//       paused ||
//       generation !== transferGeneration
//     ) {
//       return;
//     }

//     if (!result?.uri) {
//       reportError(new Error('The download did not produce a local file.'));
//       return;
//     }

//     try {
//       const info = await FileSystem.getInfoAsync(result.uri);

//       if (
//         cancelled ||
//         settled ||
//         paused ||
//         generation !== transferGeneration
//       ) {
//         return;
//       }

//       if (!info.exists || !info.size || info.size < 1024) {
//         console.log('Incomplete download diagnostics:', {
//           mediaType,
//           apiVersion: result.apiVersion || 'check resolved metadata',
//           httpStatus: result.status ?? 'unknown',
//           downloadedBytes: info.size || 0,
//           fileUri: result.uri,
//         });

//         await FileSystem.deleteAsync(result.uri, {
//           idempotent: true,
//         });

//         reportError(
//           new Error(
//             `The downloaded file is incomplete (${info.size || 0} bytes, HTTP ${result.status ?? 'unknown'}). The source may have returned an error response instead of the video. Please try again.`
//           )
//         );
//         return;
//       }

//       settled = true;

//       onComplete?.({
//         ...movieData,
//         mediaType,
//         isTV: mediaType === 'tv',
//         fileUri: result.uri,
//         fileSize: info.size,
//         resolution,
//         quality: `${resolution}p`,
//         downloadedDate: new Date().toLocaleDateString(),
//         meta:
//           mediaType === 'tv'
//             ? `${resolution}p · S${movieData.season} E${movieData.episode}`
//             : `${resolution}p · Movie`,
//       });
//     } catch (error) {
//       reportError(error);
//     }
//   };

//   const startTransfer = () => {
//     if (!resumable || cancelled || settled || paused || activePromise) {
//       return;
//     }

//     const generation = ++transferGeneration;
//     const shouldResume = hasStarted;

//     hasStarted = true;

//     onProgress?.({ status: 'downloading' });

//     let promise;

//     try {
//       promise = shouldResume
//         ? resumable.resumeAsync()
//         : resumable.downloadAsync();
//     } catch (error) {
//       reportError(error);
//       return;
//     }

//     activePromise = promise;

//     Promise.resolve(promise)
//       .then((result) => finishDownload(result, generation))
//       .catch((error) => {
//         if (
//           cancelled ||
//           settled ||
//           paused ||
//           generation !== transferGeneration
//         ) {
//           return;
//         }

//         reportError(error);
//       })
//       .finally(() => {
//         if (activePromise === promise) activePromise = null;
//       });
//   };

//   const controller = {
//     get isPaused() {
//       return paused;
//     },

//     get isResolving() {
//       return resolving;
//     },

//     async pauseAsync() {
//       if (cancelled || settled || paused) return;

//       if (resolving || !resumable) {
//         paused = true;
//         pauseRequested = true;
//         return;
//       }

//       paused = true;
//       pauseRequested = true;
//       transferGeneration += 1;

//       try {
//         await resumable.pauseAsync();
//       } catch (error) {
//         paused = false;
//         pauseRequested = false;
//         throw new Error(error?.message || 'Could not pause this download.');
//       }
//     },

//     async resumeAsync() {
//       if (cancelled || settled || !paused) return;

//       paused = false;

//       if (resolving || !resumable) {
//         pauseRequested = false;
//         return;
//       }

//       pauseRequested = false;
//       startTransfer();
//     },

//     async cancelAsync() {
//       if (cancelPromise) return cancelPromise;
//       if (cancelled || settled) return;

//       cancelled = true;
//       paused = false;
//       pauseRequested = false;
//       transferGeneration += 1;

//       cancelPromise = (async () => {
//         if (resumable && hasStarted && !resolving) {
//           try {
//             await resumable.pauseAsync();
//           } catch (error) {
//             console.log('Stop download before cleanup:', error?.message);
//           }
//         }

//         if (targetUri) {
//           try {
//             await FileSystem.deleteAsync(targetUri, {
//               idempotent: true,
//             });
//           } catch (error) {
//             console.log('Remove partial download:', error?.message);
//           }
//         }
//       })();

//       return cancelPromise;
//     },
//   };

//   const prepareAndStart = async () => {
//     try {
//       onProgress?.({
//         progress: 0,
//         downloadedSize: '0 MB',
//         totalSize: 'Finding download...',
//         status: 'resolving',
//       });

//       const resolved = await resolveDownloadUrl({
//         title: movieData.title,
//         year: movieData.year,
//         resolution,
//         mediaType,
//         season: movieData.season || 1,
//         episode: movieData.episode || 1,
//       });

//       if (cancelled) return;

//       await ensureDownloadFolder();

//       if (cancelled) return;

//       const safeTitle = String(movieData.title || 'video')
//         .replace(/[^a-z0-9_-]/gi, '_')
//         .slice(0, 50);

//       const episodeSuffix =
//         mediaType === 'tv'
//           ? `_S${movieData.season || 1}_E${movieData.episode || 1}`
//           : '';

//       targetUri =
//         `${DOWNLOADS_FOLDER}${safeTitle}_${movieData.id}${episodeSuffix}_${resolution}p_${Date.now()}.mp4`;

//       const downloadHeaders =
//         mediaType === 'tv' &&
//         String(resolved.api_version || '').toLowerCase() === 'v2'
//           ? {
//               Accept: '*/*',
//               'User-Agent':
//                 'Mozilla/5.0 (X11; Linux x86_64; rv:137.0) Gecko/20100101 Firefox/137.0',
//               Origin: 'https://videodownloader.site/',
//               Referer: 'https://videodownloader.site/',
//             }
//           : {};

//       console.log('Starting video download:', {
//         mediaType,
//         apiVersion: resolved.api_version || 'not specified',
//         resolution,
//         hasCustomHeaders: Object.keys(downloadHeaders).length > 0,
//         reportedSizeBytes: resolved.size_bytes || null,
//       });

//       resumable = FileSystem.createDownloadResumable(
//         resolved.download_url,
//         targetUri,
//         {
//           headers: downloadHeaders,
//         },
//         (progress) => {
//           if (cancelled || settled || paused) return;

//           const total = progress.totalBytesExpectedToWrite;
//           const written = progress.totalBytesWritten;

//           onProgress?.({
//             progress: total > 0 ? written / total : 0,
//             downloadedSize: `${(written / (1024 * 1024)).toFixed(1)} MB`,
//             totalSize:
//               total > 0
//                 ? `${(total / (1024 * 1024)).toFixed(1)} MB`
//                 : 'Calculating...',
//             status: 'downloading',
//           });
//         }
//       );

//       resolving = false;

//       if (cancelled) return;

//       onProgress?.({
//         progress: 0,
//         downloadedSize: '0 MB',
//         totalSize: 'Calculating...',
//         status: paused ? 'paused' : 'downloading',
//       });

//       if (pauseRequested || paused) {
//         paused = true;
//         return;
//       }

//       startTransfer();
//     } catch (error) {
//       resolving = false;
//       if (!cancelled) reportError(error);
//     }
//   };

//   prepareAndStart();

//   return controller;
// };
import * as FileSystem from 'expo-file-system/legacy';
import AsyncStorage from '@react-native-async-storage/async-storage';

const API_BASE_URL = process.env.EXPO_PUBLIC_MOVIEBOX_API_URL;
const DOWNLOADS_FOLDER = `${FileSystem.documentDirectory}kevi/`;

const getDownloadsStorageKey = (userId) => {
  if (!userId) {
    throw new Error('A signed-in user is required to access downloads.');
  }

  return `@kevi_completed_downloads_${userId}`;
};

export const getDownloadKey = (item) => {
  const id = String(item.id);
  const resolution = Number(item.resolution || 360);

  if (item.mediaType === 'tv' || item.isTV) {
    return `${id}_s${item.season || 1}_e${item.episode || 1}_${resolution}p`;
  }

  return `${id}_movie_${resolution}p`;
};

const ensureDownloadFolder = async () => {
  const info = await FileSystem.getInfoAsync(DOWNLOADS_FOLDER);

  if (!info.exists) {
    await FileSystem.makeDirectoryAsync(DOWNLOADS_FOLDER, {
      intermediates: true,
    });
  }
};


export const getSavedDownloads = async (userId) => {
  const storageKey = getDownloadsStorageKey(userId);

  try {
    const stored = await AsyncStorage.getItem(storageKey);
    const downloads = stored ? JSON.parse(stored) : [];

    console.log('DOWNLOADS STORAGE KEY:', storageKey);
    console.log(
      'SAVED TITLES FOR UID:',
      userId,
      downloads.map((item) => item.title)
    );

    const validDownloads = [];

    for (const item of downloads) {
      if (!item.fileUri) continue;

      const info = await FileSystem.getInfoAsync(item.fileUri);

      if (info.exists && info.size > 0) {
        validDownloads.push(item);
      }
    }

    if (validDownloads.length !== downloads.length) {
      await AsyncStorage.setItem(
        storageKey,
        JSON.stringify(validDownloads)
      );
    }

    return validDownloads;
  } catch (error) {
    console.error('Could not load downloads:', error);
    return [];
  }
};



export const saveCompletedDownload = async (item, userId) => {
    const storageKey = getDownloadsStorageKey(userId);
    const current = await getSavedDownloads(userId);
    const key = getDownloadKey(item);

    const ownedItem = {
        ...item,
        ownerUid: userId,
    };

    const updated = [
        ownedItem,
        ...current.filter(
            (saved) => getDownloadKey(saved) !== key
        ),
    ];

    await AsyncStorage.setItem(
        storageKey,
        JSON.stringify(updated)
    );

    return updated;
};


export const deleteDownloadFile = async (item, userId) => {
  const storageKey = getDownloadsStorageKey(userId);

  if (item.fileUri) {
    await FileSystem.deleteAsync(item.fileUri, {
      idempotent: true,
    });
  }

  const stored = await AsyncStorage.getItem(storageKey);
  const current = stored ? JSON.parse(stored) : [];
  const key = getDownloadKey(item);

  const updated = current.filter(
    (saved) => getDownloadKey(saved) !== key
  );

  await AsyncStorage.setItem(storageKey, JSON.stringify(updated));

  return updated;
};

export const getAvailableDownloadQualities = async ({
  title,
  year,
  mediaType = 'movie',
  season = 1,
  episode = 1,
}) => {
  if (!String(title || '').trim()) {
    throw new Error('A title is required.');
  }

  const query = new URLSearchParams({
    title: String(title).trim(),
    media_type: mediaType,
    season: String(season),
    episode: String(episode),
  });

  if (year) query.set('year', String(year));

  let response;

  try {
    response = await fetch(
      `${API_BASE_URL}/api/v1/download/qualities?${query.toString()}`
    );
  } catch {
    throw new Error(
      'Could not connect to the download server. Check your internet connection.'
    );
  }

  const responseText = await response.text();
  let data;

  try {
    data = JSON.parse(responseText);
  } catch {
    throw new Error(
      `The download server returned an invalid response (HTTP ${response.status}).`
    );
  }

  if (!response.ok) {
    throw new Error(
      typeof data.detail === 'string'
        ? data.detail
        : `Could not find available qualities (HTTP ${response.status}).`
    );
  }

  const qualities = [
    ...new Set(
      (Array.isArray(data.qualities) ? data.qualities : [])
        .map(Number)
        .filter((quality) => Number.isInteger(quality) && quality > 0)
    ),
  ].sort((a, b) => a - b);

  if (!qualities.length) {
    throw new Error('No downloadable qualities are available.');
  }

  return qualities;
};

export const resolveDownloadUrl = async ({
  title,
  year,
  resolution = 360,
  mediaType = 'movie',
  season = 1,
  episode = 1,
}) => {
  if (!String(title || '').trim()) {
    throw new Error('A title is required.');
  }

  const query = new URLSearchParams({
    title: String(title).trim(),
    resolution: String(resolution),
    media_type: mediaType,
    season: String(season),
    episode: String(episode),
  });

  if (year) query.set('year', String(year));

  let response;

  try {
    response = await fetch(
      `${API_BASE_URL}/api/v1/download/resolve?${query.toString()}`
    );
  } catch {
    throw new Error(
      'Could not connect to the download server. Check your internet connection.'
    );
  }

  const responseText = await response.text();
  let data;

  try {
    data = JSON.parse(responseText);
  } catch {
    throw new Error(
      `The download server returned an invalid response (HTTP ${response.status}).`
    );
  }

  if (!response.ok) {
    throw new Error(
      typeof data.detail === 'string'
        ? data.detail
        : `Could not find a download (HTTP ${response.status}).`
    );
  }

  const downloadUrl = data.download_url || data.url;

  if (
    typeof downloadUrl !== 'string' ||
    !/^https:\/\//i.test(downloadUrl)
  ) {
    throw new Error('The server did not return a valid HTTPS video URL.');
  }

  return {
    ...data,
    download_url: downloadUrl,
  };
};

// ==========================================
// NEW: Streaming Resolver for the WatchScreen
// ==========================================
export const resolveStreamingUrl = async ({
  title,
  year,
  resolution = 360,
  mediaType = 'movie',
  season = 1,
  episode = 1,
}) => {
  const resolved = await resolveDownloadUrl({
    title,
    year,
    resolution,
    mediaType,
    season,
    episode,
  });

  return resolved.download_url;
};

export const startVideoDownload = (
  movieData,
  onProgress,
  onComplete,
  onError
) => {
  let resumable = null;
  let targetUri = null;
  let cancelled = false;
  let paused = false;
  let resolving = true;
  let settled = false;
  let hasStarted = false;
  let pauseRequested = false;
  let transferGeneration = 0;
  let activePromise = null;
  let cancelPromise = null;

  const resolution = Number(movieData.resolution || 360);
  const mediaType =
    movieData.mediaType === 'tv' || movieData.isTV ? 'tv' : 'movie';

  const reportError = (error) => {
    if (cancelled || settled) return;

    settled = true;

    onError?.(
      error instanceof Error ? error : new Error('The download failed.')
    );
  };

  const finishDownload = async (result, generation) => {
    if (
      cancelled ||
      settled ||
      paused ||
      generation !== transferGeneration
    ) {
      return;
    }

    if (!result?.uri) {
      reportError(new Error('The download did not produce a local file.'));
      return;
    }

    try {
      const info = await FileSystem.getInfoAsync(result.uri);

      if (
        cancelled ||
        settled ||
        paused ||
        generation !== transferGeneration
      ) {
        return;
      }

      if (!info.exists || !info.size || info.size < 1024) {
        console.log('Incomplete download diagnostics:', {
          mediaType,
          apiVersion: result.apiVersion || 'check resolved metadata',
          httpStatus: result.status ?? 'unknown',
          downloadedBytes: info.size || 0,
          fileUri: result.uri,
        });

        await FileSystem.deleteAsync(result.uri, {
          idempotent: true,
        });

        reportError(
          new Error(
            `The downloaded file is incomplete (${info.size || 0} bytes, HTTP ${result.status ?? 'unknown'}). The source may have returned an error response instead of the video. Please try again.`
          )
        );
        return;
      }

      settled = true;

      onComplete?.({
        ...movieData,
        mediaType,
        isTV: mediaType === 'tv',
        fileUri: result.uri,
        fileSize: info.size,
        resolution,
        quality: `${resolution}p`,
        downloadedDate: new Date().toLocaleDateString(),
        meta:
          mediaType === 'tv'
            ? `${resolution}p · S${movieData.season} E${movieData.episode}`
            : `${resolution}p · Movie`,
      });
    } catch (error) {
      reportError(error);
    }
  };

  const startTransfer = () => {
    if (!resumable || cancelled || settled || paused || activePromise) {
      return;
    }

    const generation = ++transferGeneration;
    const shouldResume = hasStarted;

    hasStarted = true;

    onProgress?.({ status: 'downloading' });

    let promise;

    try {
      promise = shouldResume
        ? resumable.resumeAsync()
        : resumable.downloadAsync();
    } catch (error) {
      reportError(error);
      return;
    }

    activePromise = promise;

    Promise.resolve(promise)
      .then((result) => finishDownload(result, generation))
      .catch((error) => {
        if (
          cancelled ||
          settled ||
          paused ||
          generation !== transferGeneration
        ) {
          return;
        }

        reportError(error);
      })
      .finally(() => {
        if (activePromise === promise) activePromise = null;
      });
  };

  const controller = {
    get isPaused() {
      return paused;
    },

    get isResolving() {
      return resolving;
    },

    async pauseAsync() {
      if (cancelled || settled || paused) return;

      if (resolving || !resumable) {
        paused = true;
        pauseRequested = true;
        return;
      }

      paused = true;
      pauseRequested = true;
      transferGeneration += 1;

      try {
        await resumable.pauseAsync();
      } catch (error) {
        paused = false;
        pauseRequested = false;
        throw new Error(error?.message || 'Could not pause this download.');
      }
    },

    async resumeAsync() {
      if (cancelled || settled || !paused) return;

      paused = false;

      if (resolving || !resumable) {
        pauseRequested = false;
        return;
      }

      pauseRequested = false;
      startTransfer();
    },

    async cancelAsync() {
      if (cancelPromise) return cancelPromise;
      if (cancelled || settled) return;

      cancelled = true;
      paused = false;
      pauseRequested = false;
      transferGeneration += 1;

      cancelPromise = (async () => {
        if (resumable && hasStarted && !resolving) {
          try {
            await resumable.pauseAsync();
          } catch (error) {
            console.log('Stop download before cleanup:', error?.message);
          }
        }

        if (targetUri) {
          try {
            await FileSystem.deleteAsync(targetUri, {
              idempotent: true,
            });
          } catch (error) {
            console.log('Remove partial download:', error?.message);
          }
        }
      })();

      return cancelPromise;
    },
  };

  const prepareAndStart = async () => {
    try {
      onProgress?.({
        progress: 0,
        downloadedSize: '0 MB',
        totalSize: 'Finding download...',
        status: 'resolving',
      });

      const resolved = await resolveDownloadUrl({
        title: movieData.title,
        year: movieData.year,
        resolution,
        mediaType,
        season: movieData.season || 1,
        episode: movieData.episode || 1,
      });

      if (cancelled) return;

      await ensureDownloadFolder();

      if (cancelled) return;

      const safeTitle = String(movieData.title || 'video')
        .replace(/[^a-z0-9_-]/gi, '_')
        .slice(0, 50);

      const episodeSuffix =
        mediaType === 'tv'
          ? `_S${movieData.season || 1}_E${movieData.episode || 1}`
          : '';

      targetUri =
        `${DOWNLOADS_FOLDER}${safeTitle}_${movieData.id}${episodeSuffix}_${resolution}p_${Date.now()}.mp4`;

      const downloadHeaders =
        mediaType === 'tv' &&
        String(resolved.api_version || '').toLowerCase() === 'v2'
          ? {
              Accept: '*/*',
              'User-Agent':
                'Mozilla/5.0 (X11; Linux x86_64; rv:137.0) Gecko/20100101 Firefox/137.0',
              Origin: 'https://videodownloader.site/',
              Referer: 'https://videodownloader.site/',
            }
          : {};

      console.log('Starting video download:', {
        mediaType,
        apiVersion: resolved.api_version || 'not specified',
        resolution,
        hasCustomHeaders: Object.keys(downloadHeaders).length > 0,
        reportedSizeBytes: resolved.size_bytes || null,
      });

      resumable = FileSystem.createDownloadResumable(
        resolved.download_url,
        targetUri,
        {
          headers: downloadHeaders,
        },
        (progress) => {
          if (cancelled || settled || paused) return;

          const total = progress.totalBytesExpectedToWrite;
          const written = progress.totalBytesWritten;

          onProgress?.({
            progress: total > 0 ? written / total : 0,
            downloadedSize: `${(written / (1024 * 1024)).toFixed(1)} MB`,
            totalSize:
              total > 0
                ? `${(total / (1024 * 1024)).toFixed(1)} MB`
                : 'Calculating...',
            status: 'downloading',
          });
        }
      );

      resolving = false;

      if (cancelled) return;

      onProgress?.({
        progress: 0,
        downloadedSize: '0 MB',
        totalSize: 'Calculating...',
        status: paused ? 'paused' : 'downloading',
      });

      if (pauseRequested || paused) {
        paused = true;
        return;
      }

      startTransfer();
    } catch (error) {
      resolving = false;
      if (!cancelled) reportError(error);
    }
  };

  prepareAndStart();

  return controller;
};