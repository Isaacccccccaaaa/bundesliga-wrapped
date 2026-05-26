const clubs = require('../src/data/clubs.json');
const users = require('../src/data/userMockData.json');

function pickArray(d) { return Array.isArray(d) ? d : Object.values(d); }
const clubList = pickArray(clubs);
const userList = pickArray(users);

function getClubId(c) { return c.clubId || c.ClubId || c.id; }
function findClub(id) {
  const r = clubList.find(c => getClubId(c) === id) || clubList[0];
  console.log('findClub(' + JSON.stringify(id) + ') =>', r.name);
  return r;
}
function extractId(v) {
  if (!v) return '';
  if (typeof v === 'string') return v;
  return v.clubId || v.ClubId || v.personId || v.PersonId || v.objectId || v.ObjectId || v.matchId || v.MatchId || v.videoId || v.VideoId || '';
}

for (const user of userList) {
  const a = extractId(user.favouriteClub);
  const b = extractId(user.favoriteClub);
  const c = extractId(user.favouriteClubId);
  const d = extractId(user.favoriteClubId);
  const e = extractId(user.favouriteClubs && user.favouriteClubs[0]);
  const f = extractId(user.favoriteClubs && user.favoriteClubs[0]);
  const g = extractId(user.favouriteClubIds && user.favouriteClubIds[0]);
  const h = extractId(user.favoriteClubIds && user.favoriteClubIds[0]);
  const id = a || b || c || d || e || f || g || h;
  console.log(user.userId, '-> steps:', [a,b,c,d,e,f,g,h], '-> final:', id);
  findClub(id);
}
