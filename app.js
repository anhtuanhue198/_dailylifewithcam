
/* =====================================
   HUE MUOI MUSIC PLAYER
   OWNER-MANAGED PLAYLIST
===================================== */


/* 1. PLAYLIST
   CHI CHU SO HUU SUA DANH SACH NAY
*/

const playlist = [
    {
        id: "XmTLFtbv0Oo",
        title: "Để tôi ôm Em bằng giai điệu này",
       
    },
    {
        id: "pyGU-UudvrM",
        title: "I Thought I Saw Your Face Today",
        
    },

    // ADD MORE SONGS HERE

    // {
    //     id: "YOUTUBE_VIDEO_ID",
    //     title: "Song Name",
    //      "Artist Name"
    // },
    {
    id: "q4Y9OZp9TlU",
    title: "Một ngày nào đó",
    
},
];


/* 2. PLAYER SETTINGS */

let player = null;

let currentIndex = 0;

let isReady = false;

let isShuffle = false;

let isRepeat = false;

let previousVolume = 70;


/* 3. INITIALIZE YOUTUBE PLAYER */

window.onYouTubeIframeAPIReady = function () {

    player = new YT.Player("player", {

        width: "100%",
        height: "100%",

        videoId: playlist[currentIndex]?.id || "",

        playerVars: {
            autoplay: 0,
            controls: 1,
            rel: 0,
            playsinline: 1,
            cc_load_policy: 0
        },

        events: {

            onReady: function (event) {

                isReady = true;

                player.setVolume(70);

                initializeControls();

                renderPlaylist();

                updateNowPlaying();

                console.log("Music Player Ready!");

            },

            onStateChange: function (event) {

                handlePlayerState(event);

            },

            onError: function (event) {

                console.error("YouTube Error:", event.data);

                document.getElementById("playback-status")
                    .textContent = "Unable to play this video";

            }

        }

    });

};


/* 4. RENDER PLAYLIST */

function renderPlaylist() {

    const container = document.getElementById("playlist");

    container.innerHTML = "";

    document.getElementById("song-count").textContent =
        `${playlist.length} songs · Personal Playlist`;

    playlist.forEach((song, index) => {

        const item = document.createElement("div");

        item.className = "song-item";

        if (index === currentIndex) {
            item.classList.add("active");
        }

        // Thumbnail

        const thumbnail = document.createElement("img");

        thumbnail.className = "song-thumbnail";

        thumbnail.src =
            `https://img.youtube.com/vi/${song.id}/mqdefault.jpg`;

        thumbnail.alt = song.title;

        // Song information

        const info = document.createElement("div");

        info.className = "song-info";

        const title = document.createElement("h3");

        title.textContent = song.title;

        const artist = document.createElement("p");

        artist.textContent = song.artist;

        info.append(title, artist);

        // Playing indicator

        const indicator = document.createElement("span");

        indicator.className = "song-indicator";

        indicator.textContent =
            index === currentIndex ? "♫" : "";

        // Click to play

        item.addEventListener("click", () => {

            playSong(index);

        });

        item.append(thumbnail, info, indicator);

        container.appendChild(item);

    });

}


/* 5. PLAY SELECTED SONG */

function playSong(index) {

    if (!isReady || !playlist[index]) return;

    currentIndex = index;

    player.loadVideoById(playlist[currentIndex].id);

    updateNowPlaying();

    renderPlaylist();

    document.getElementById("play-btn").textContent = "Ⅱ";

    document.getElementById("playback-status")
        .textContent = "Loading song...";

}


/* 6. NEXT SONG */

function nextSong() {

    if (!isReady || playlist.length === 0) return;

    if (isShuffle && playlist.length > 1) {

        let nextIndex;

        do {
            nextIndex = Math.floor(Math.random() * playlist.length);
        } while (nextIndex === currentIndex);

        playSong(nextIndex);

        return;

    }

    if (currentIndex < playlist.length - 1) {

        playSong(currentIndex + 1);

    } else if (isRepeat) {

        playSong(0);

    } else {

        player.pauseVideo();

        document.getElementById("playback-status")
            .textContent = "Playlist finished";

    }

}


/* 7. PREVIOUS SONG */

function previousSong() {

    if (!isReady || playlist.length === 0) return;

    if (currentIndex > 0) {

        playSong(currentIndex - 1);

    } else if (isRepeat) {

        playSong(playlist.length - 1);

    }

}


/* 8. PLAYER STATE */

function handlePlayerState(event) {

    const playButton = document.getElementById("play-btn");

    const status = document.getElementById("playback-status");

    if (event.data === YT.PlayerState.PLAYING) {

        playButton.textContent = "Ⅱ";

        status.textContent = "Now playing";

    }

    else if (event.data === YT.PlayerState.PAUSED) {

        playButton.textContent = "▶";

        status.textContent = "Paused";

    }

    else if (event.data === YT.PlayerState.ENDED) {

        nextSong();

    }

    else if (event.data === YT.PlayerState.BUFFERING) {

        status.textContent = "Buffering...";

    }

}


/* 9. UPDATE CURRENT SONG */

function updateNowPlaying() {

    const song = playlist[currentIndex];

    if (!song) return;

    document.getElementById("current-title")
        .textContent = song.title;

    document.getElementById("current-artist")
        .textContent = song.artist;

}


/* 10. INITIALIZE CONTROLS */

function initializeControls() {

    // Play / Pause

    document.getElementById("play-btn")
        .addEventListener("click", () => {

            const state = player.getPlayerState();

            if (state === YT.PlayerState.PLAYING) {

                player.pauseVideo();

            } else {

                player.playVideo();

            }

        });


    // Next

    document.getElementById("next-btn")
        .addEventListener("click", nextSong);


    // Previous

    document.getElementById("previous-btn")
        .addEventListener("click", previousSong);


    // Shuffle

    document.getElementById("shuffle-btn")
        .addEventListener("click", function () {

            isShuffle = !isShuffle;

            this.classList.toggle("selected", isShuffle);

        });


    // Repeat all

    document.getElementById("repeat-btn")
        .addEventListener("click", function () {

            isRepeat = !isRepeat;

            this.classList.toggle("selected", isRepeat);

        });


    // Volume

    const slider = document.getElementById("volume-slider");

    const muteButton = document.getElementById("mute-btn");

    slider.addEventListener("input", function () {

        const volume = Number(this.value);

        player.setVolume(volume);

        if (volume > 0) {

            player.unMute();

            previousVolume = volume;

        } else {

            player.mute();

        }

        muteButton.textContent = volume === 0 ? "🔇" : "🔊";

    });


    // Mute / Unmute

    muteButton.addEventListener("click", function () {

        if (player.isMuted()) {

            player.unMute();

            player.setVolume(previousVolume);

            slider.value = previousVolume;

            this.textContent = "🔊";

        } else {

            previousVolume = Number(slider.value) || 70;

            player.mute();

            slider.value = 0;

            this.textContent = "🔇";

        }

    });

}


/* 11. INITIAL RENDER */

renderPlaylist();
