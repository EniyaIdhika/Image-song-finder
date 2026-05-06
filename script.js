// 🔑 ADD YOUR IMAGGA API KEYS
const apiKey = "acc_a1b9df16c261837";
const apiSecret = "ed4157868091b231be2e2dc82dd74ba4";

async function analyzeImage(file) {
    const formData = new FormData();
    formData.append("image", file);

    const response = await fetch(
        "https://cors-anywhere.herokuapp.com/https://api.imagga.com/v2/tags",
        {
            method: "POST",
            headers: {
                "Authorization": "Basic " + btoa(apiKey + ":" + apiSecret)
            },
            body: formData
        }
    );

    const data = await response.json();
    console.log("API RESPONSE:", data);

    if (!data.result || !data.result.tags) {
        throw new Error("Invalid API response");
    }

    return data.result.tags;
}

// 🔹 MOOD DETECTION
function detectMood(labels) {
    let words = labels.map(l => l.toLowerCase());

    if (words.includes("smile") || words.includes("fun") || words.includes("party"))
        return "happy";

    if (words.includes("dark") || words.includes("sad") || words.includes("alone"))
        return "sad";

    if (words.includes("love") || words.includes("couple") || words.includes("romance"))
        return "romantic";

    return "happy";
}

// 🔹 EXTRACT YOUTUBE VIDEO ID
function getYouTubeID(url) {
    let regExp = /(?:youtube\.com\/watch\?v=|youtu\.be\/)([^&]+)/;
    let match = url.match(regExp);
    return match ? match[1] : null;
}

// 🔹 SONG DATABASE
let songs = {
    happy: {
        tamil: {
            name: "Arabic Kuthu",
            link: "https://youtu.be/KUN5Uf9mObQ?si=GsFoYt7-WbOjtFXp"
        },
        english: {
            name: "Happy - Pharrell Williams",
            link: "https://www.youtube.com/watch?v=ZbZSe6N_BXs"
        }
    },
    sad: {
        tamil: {
            name: "Why This Kolaveri Di",
            link: "https://www.youtube.com/watch?v=YR12Z8f1Dh8"
        },
        english: {
            name: "Someone Like You - Adele",
            link: "https://www.youtube.com/watch?v=hLQl3WQQoQ0"
        }
    },
    romantic: {
        tamil: {
            name: "Munbe Vaa",
            link: "https://www.youtube.com/watch?v=yourlink"
        },
        english: {
            name: "Perfect - Ed Sheeran",
            link: "https://www.youtube.com/watch?v=2Vv-BfVoq4g"
        }
    }
};

// 🔹 MAIN LOGIC
document.getElementById("imageInput").addEventListener("change", async function(event) {
    let file = event.target.files[0];
    if (!file) return;

    // preview image
    document.getElementById("preview").src = URL.createObjectURL(file);

    // loading
    document.getElementById("result").innerHTML = "🎧 Finding your vibe...";

    try {
        let tags = await analyzeImage(file);
        console.log("TAGS:", tags);

        if (!tags || tags.length === 0) {
            throw new Error("No tags found");
        }

        let labels = tags.map(t => t.tag.en);
        let mood = detectMood(labels);
        let lang = document.getElementById("language").value;
        let song = songs[mood][lang];

        let videoId = getYouTubeID(song.link);

        // 🔥 EMBED PLAYER (NO REDIRECT)
        document.getElementById("result").innerHTML =
            `<p>🤖 Mood: <b>${mood}</b></p>
             <p>🎶 Now Playing</p>
             <h5>${song.name}</h5>

             <iframe width="100%" height="220"
                src="https://www.youtube.com/embed/${videoId}?autoplay=1"
                frameborder="0"
                allow="autoplay; encrypted-media"
                allowfullscreen>
             </iframe>`;

    } catch (error) {
        console.error(error);
        document.getElementById("result").innerText =
            "Error ❌ (Enable proxy first)";
    }
});