
(() => {

    let playerInstance = null;
    let previousVolume = 70;
    let currentIndex = 0;

    // PLAYLIST DATA
    let playlist = [
        {
            id: "pyGU-UudvrM",
            title: "I Thought I Saw Your Face Today",
            artist: "She & Him"
        }
    ];

    // YOUTUBE API
    window.onYouTubeIframeAPIReady = function () {

        playerInstance = new YT.Player("player", {

            videoId: playlist[0].id,

            width: "100%",
            height: "100%",

            playerVars: {
                autoplay: 0,
                controls: 1,
                rel: 0,
                playsinline: 1,
                cc_load_policy: 0
            },

            events: {

                onReady: function (event) {

                    console.log("YouTube Player is ready!");

                    event.target.setVolume(70);

                    setupVolumeControls();
                    setupPlaylist();

                    renderPlaylist();
                },

                onStateChange: function (event) {

                    // Automatically play next song
                    if (event.data === YT.PlayerState.ENDED) {
                        playNext();
                    }

                },

                onError: function (event) {
                    console.error("YouTube error:", event.data);
                }

            }

        });

    };


    // VOLUME CONTROLS
    function setupVolumeControls() {

        const slider = document.getElementById("volume-slider");
        const value = document.getElementById("volume-value");
        const muteBtn = document.getElementById("mute-btn");

        slider.addEventListener("input", function () {

            const volume = Number(this.value);

            playerInstance.setVolume(volume);
            playerInstance.unMute();

            previousVolume = volume > 0 ? volume : previousVolume;

            value.textContent = volume + "%";
            muteBtn.textContent = volume === 0 ? "🔇" : "🔊";

        });

        muteBtn.addEventListener("click", function () {

            if (playerInstance.isMuted()) {

                playerInstance.unMute();
                playerInstance.setVolume(previousVolume);

                slider.value = previousVolume;
                value.textContent = previousVolume + "%";
                muteBtn.textContent = "🔊";

            } else {

                previousVolume = Number(slider.value) || 70;

                playerInstance.mute();

                slider.value = 0;
                value.textContent = "0%";
                muteBtn.textContent = "🔇";

            }

        });

    }


    // PLAYLIST
    function setupPlaylist() {

        document.getElementById("add-song-btn")
            .addEventListener("click", addSong);

    }


    // EXTRACT YOUTUBE VIDEO ID
    function extractVideoId(url) {

        try {

            const parsedUrl = new URL(url);

            if (parsedUrl.hostname === "youtu.be") {
                return parsedUrl.pathname.slice(1);
            }

            if (parsedUrl.hostname.includes("youtube.com")) {

                if (parsedUrl.pathname === "/watch") {
                    return parsedUrl.searchParams.get("v");
                }

                const match = parsedUrl.pathname.match(
                    /\/(embed|shorts|live)\/([^/?]+)/
                );

                if (match) return match[2];

            }

        } catch (error) {
            return null;
        }

        return null;
    }


    // ADD SONG
    function addSong() {

        const urlInput = document.getElementById("youtube-url");
        const titleInput = document.getElementById("song-title");

        const videoId = extractVideoId(urlInput.value.trim());
        const title = titleInput.value.trim();

        if (!videoId) {
            alert("Invalid YouTube URL!");
            return;
        }

        if (playlist.some(song => song.id === videoId)) {
            alert("This song is already in your playlist!");
            return;
        }

        playlist.push({
            id: videoId,
            title: title || "YouTube Video",
            artist: "YouTube"
        });

        urlInput.value = "";
        titleInput.value = "";

        renderPlaylist();

    }


    // RENDER PLAYLIST
    function renderPlaylist() {

        const container = document.getElementById("playlist");
        const songCount = document.getElementById("song-count");

        container.innerHTML = "";

        songCount.textContent =
            playlist.length + (playlist.length === 1 ? " song" : " songs");

        playlist.forEach((song, index) => {

            const item = document.createElement("div");

            item.className = "song-item";

            if (index === currentIndex) {
                item.classList.add("active");
            }

            const thumbnail = document.createElement("img");

            thumbnail.src =
                `https://img.youtube.com/vi/${song.id}/mqdefault.jpg`;

            thumbnail.alt = song.title;
            thumbnail.className = "song-thumbnail";

            const info = document.createElement("div");
            info.className = "song-info";

            const title = document.createElement("h3");
            title.textContent = song.title;

            const artist = document.createElement("p");
            artist.textContent = song.artist;

            info.append(title, artist);

            const playButton = document.createElement("button");
            playButton.className = "play-song-btn";
            playButton.textContent =
                index === currentIndex ? "▶" : "▷";

            playButton.addEventListener("click", () => {
                playSong(index);
            });

            const deleteButton = document.createElement("button");
            deleteButton.className = "delete-song-btn";
            deleteButton.textContent = "×";

            deleteButton.addEventListener("click", () => {
                removeSong(index);
            });

            item.append(
                thumbnail,
                info,
                playButton,
                deleteButton
            );

            container.appendChild(item);

        });

    }


    // PLAY SELECTED SONG
    function playSong(index) {

        if (!playlist[index]) return;

        currentIndex = index;

        playerInstance.loadVideoById(playlist[index].id);

        renderPlaylist();

    }


    // NEXT SONG
    function playNext() {

        if (playlist.length === 0) return;

        const nextIndex = (currentIndex + 1) % playlist.length;

        playSong(nextIndex);

    }


    // REMOVE SONG
    function removeSong(index) {

        playlist.splice(index, 1);

        if (playlist.length === 0) {
            currentIndex = 0;
            renderPlaylist();
            return;
        }

        if (index < currentIndex) {
            currentIndex--;
        } else if (index === currentIndex) {
            currentIndex = Math.min(index, playlist.length - 1);
            playSong(currentIndex);
        }

        renderPlaylist();

    }

})();
