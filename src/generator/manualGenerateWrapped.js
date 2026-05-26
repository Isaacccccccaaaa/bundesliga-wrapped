const clubs = require("../data/clubs.json");
const players = require("../data/players.json");
const matches = require("../data/matches.json");
const videos = require("../data/videos.json");
const users = require("../data/userMockData.json");

function pickArray(data) {
  return Array.isArray(data) ? data : Object.values(data);
}

const clubList = pickArray(clubs);
const playerList = pickArray(players);
const matchList = pickArray(matches);
const videoList = pickArray(videos);
const userList = pickArray(users);

function getClubId(club) {
  return club.clubId || club.ClubId || club.id;
}

function getPlayerId(player) {
  return player.personId || player.PersonId || player.objectId || player.ObjectId || player.id;
}

function getMatchId(match) {
  return match.matchId || match.MatchId || match.id;
}

function getVideoId(video) {
  return video.videoId || video.VideoId || video.id;
}

function findClub(clubId) {
  return clubList.find(club => getClubId(club) === clubId) || clubList[0];
}

function findPlayer(personId) {
  return playerList.find(player => getPlayerId(player) === personId) || playerList[0];
}

function findMatch(matchId) {
  return matchList.find(match => getMatchId(match) === matchId) || matchList[0];
}

function findVideosByClub(clubId) {
  return videoList.filter(video => video.clubId === clubId || video.ClubId === clubId);
}

function findVideosByPlayer(personId) {
  return videoList.filter(video => video.personId === personId || video.playerId === personId || video.ObjectId === personId);
}

function safeTheme(club) {
  return {
    primaryColor: club.primaryColor || club.ClubColorOneRGB || "#E2001A",
    secondaryColor: club.secondaryColor || club.ClubColorTwoRGB || "#FFFFFF",
    accentColor: club.accentColor || club.ClubColourThreeRGB || "#000000"
  };
}

function createCard(id, type, title, headline, description, club, stats, imageUrl, videoUrl, shareCaption) {
  return {
    id: id,
    type: type,
    title: title,
    headline: headline,
    description: description,
    imageUrl: imageUrl || "",
    videoUrl: videoUrl || "",
    theme: safeTheme(club),
    stats: stats || [],
    shareCaption: shareCaption || ""
  };
}

function extractId(value) {
  if (!value) {
    return "";
  }

  if (typeof value === "string") {
    return value;
  }

  return value.clubId || value.ClubId || value.personId || value.PersonId || value.objectId || value.ObjectId || value.matchId || value.MatchId || value.videoId || value.VideoId || "";
}

function getTopClub(user) {
  const favouriteClubId =
    extractId(user.favouriteClub) ||
    extractId(user.favoriteClub) ||
    extractId(user.favouriteClubId) ||
    extractId(user.favoriteClubId) ||
    extractId(user.favouriteClubs && user.favouriteClubs[0]) ||
    extractId(user.favoriteClubs && user.favoriteClubs[0]) ||
    extractId(user.favouriteClubIds && user.favouriteClubIds[0]) ||
    extractId(user.favoriteClubIds && user.favoriteClubIds[0]);

  return findClub(favouriteClubId);
}

function getTopPlayer(user) {
  const playerId =
    extractId(user.followedPlayers && user.followedPlayers[0]) ||
    extractId(user.favouritePlayers && user.favouritePlayers[0]) ||
    extractId(user.favoritePlayers && user.favoritePlayers[0]) ||
    extractId(user.favouritePlayerIds && user.favouritePlayerIds[0]) ||
    extractId(user.favoritePlayerIds && user.favoritePlayerIds[0]);

  return findPlayer(playerId);
}

function getTopVideo(user) {
  const watchedVideo =
    (user.watchedVideos && user.watchedVideos[0]) ||
    (user.videoViews && user.videoViews[0]) ||
    "";

  const videoId = extractId(watchedVideo);

  return videoList.find(video => getVideoId(video) === videoId) || videoList[0];
}

function getTopMatch(user) {
  const watchedMatch =
    (user.watchedMatches && user.watchedMatches[0]) ||
    (user.matchCentreViews && user.matchCentreViews[0]) ||
    "";

  const matchId = extractId(watchedMatch);

  return findMatch(matchId);
}

function getClubName(club) {
  return club.name || club.clubName || club.ClubName || club.shortName || club.ShortName || "Bundesliga Club";
}

function getPlayerName(player) {
  return player.name || player.Name || player.shortName || player.ShortName || "Bundesliga Player";
}

function getStadiumName(club, match) {
  return club.stadiumName || club.StadiumName || match.stadiumName || match.StadiumName || "Bundesliga Stadium";
}

function generateWrapped(userId) {
  const user = userList.find(item => item.userId === userId);

  if (!user) {
    return {
      error: true,
      message: "User not found: " + userId,
      cards: []
    };
  }

  const topClub = getTopClub(user);
  const topPlayer = getTopPlayer(user);
  const topVideo = getTopVideo(user);
  const topMatch = getTopMatch(user);

  const clubName = getClubName(topClub);
  const playerName = getPlayerName(topPlayer);
  const jerseyNumber = topPlayer.jerseyNumber || topPlayer.ShirtNumber || "10";
  const stadiumName = getStadiumName(topClub, topMatch);

  const fanAuraCard = createCard(
    "card-1",
    "fan-aura",
    "Fan Aura + Signature Moments",
    "Your Fan Aura: Highlight Hunter",
    "You spent your season watching goals, skills, and unforgettable Bundesliga moments.",
    topClub,
    [
      { label: "Top club", value: clubName },
      { label: "Top content", value: topVideo.contentType || topVideo.category || "highlights" }
    ],
    topVideo.imageUrl,
    topVideo.videoUrl,
    "My Bundesliga Fan Aura is Highlight Hunter."
  );

  const jerseyStoryCard = createCard(
    "card-2",
    "jersey-number-story",
    "Jersey Number Player Story",
    jerseyNumber + " moments that defined " + playerName + "'s season",
    "This card mixes player stats, clips, celebrations, interviews, and match moments into one personalised story.",
    topClub,
    [
      { label: "Player", value: playerName },
      { label: "Shirt number", value: String(jerseyNumber) },
      { label: "Goals", value: String(topPlayer.goals || 0) },
      { label: "Assists", value: String(topPlayer.assists || 0) }
    ],
    topPlayer.imageUrl || topVideo.imageUrl,
    topVideo.videoUrl,
    "My Bundesliga player story was all about " + playerName + "."
  );

  const playerTwinCard = createCard(
    "card-3",
    "player-twin",
    "Bundesliga Player Twin",
    "Your Bundesliga Player Twin: " + playerName,
    "Your viewing habits matched this player's profile, position, and style of football.",
    topClub,
    [
      { label: "Position", value: topPlayer.position || topPlayer.PlayingPositionEnglish || "footballer" },
      { label: "Club", value: clubName }
    ],
    topPlayer.imageUrl,
    "",
    "My Bundesliga Player Twin is " + playerName + "."
  );

  const clubDnaCard = createCard(
    "card-4",
    "club-dna",
    "Your Club DNA",
    "Your Bundesliga identity was shaped by " + clubName,
    "Your Club DNA combines club colours, stadium history, founding year, and your app behaviour into a personal fan identity.",
    topClub,
    [
      { label: "Primary club", value: clubName },
      { label: "Stadium", value: stadiumName },
      { label: "Founded", value: String(topClub.foundingYear || topClub.Founded || "N/A") }
    ],
    topClub.logoUrl || "",
    "",
    "My Bundesliga Club DNA is " + clubName + "."
  );

  const stadiumCard = createCard(
    "card-5",
    "stadium-atmosphere",
    "Stadium Atmosphere Moment",
    "Your loudest Bundesliga moment was at " + stadiumName,
    "This card uses attendance, stadium capacity, sold-out status, match data, and user engagement to find the biggest atmosphere moment.",
    topClub,
    [
      { label: "Stadium", value: stadiumName },
      { label: "Attendance", value: String(topMatch.attendance || topMatch.NumberOfSpectators || "N/A") },
      { label: "Capacity", value: String(topMatch.stadiumCapacity || topMatch.StadiumCapacity || "N/A") }
    ],
    topVideo.imageUrl,
    topVideo.videoUrl,
    "My loudest Bundesliga moment was at " + stadiumName + "."
  );

  const leavingPlayer = playerList.find(player => player.isLeaving === true || player.LeaveDate);
  const farewellPlayer = leavingPlayer || topPlayer;
  const farewellClub = findClub(farewellPlayer.clubId || farewellPlayer.ClubId);
  const farewellPlayerName = getPlayerName(farewellPlayer);
  const farewellClubName = getClubName(farewellClub);

  const oneLastDanceCard = createCard(
    "card-6",
    "one-last-dance",
    "One Last Dance",
    "Danke, " + farewellPlayerName,
    "A shareable farewell card for a player leaving, retiring, or having one final memorable Bundesliga chapter.",
    farewellClub,
    [
      { label: "Player", value: farewellPlayerName },
      { label: "Club", value: farewellClubName }
    ],
    farewellPlayer.imageUrl || "",
    "",
    "Danke, " + farewellPlayerName + ". One last dance."
  );

  return {
    userId: user.userId,
    season: "2024/2025",
    cards: [
      fanAuraCard,
      jerseyStoryCard,
      playerTwinCard,
      clubDnaCard,
      stadiumCard,
      oneLastDanceCard
    ]
  };
}

module.exports = {
  generateWrapped
};