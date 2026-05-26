const fs = require('fs');
const path = require('path');
const root = path.join(__dirname, '..');
const src = fs.readFileSync(path.join(root, 'src/generator/manualGenerateWrapped.js'), 'utf8');

const patched = src
  .replace(
    'return findClub(favouriteClubId);',
    'process.stdout.write("getTopClub(" + user.userId + ") -> favouriteClubId=" + JSON.stringify(favouriteClubId) + "\\n"); return findClub(favouriteClubId);'
  )
  .replace(
    'return clubList.find(club => getClubId(club) === clubId) || clubList[0];',
    'const _r = clubList.find(club => getClubId(club) === clubId); process.stdout.write("findClub(" + JSON.stringify(clubId) + ") -> " + (_r ? _r.name : "NOT FOUND, falling back to " + clubList[0].name) + "\\n"); return _r || clubList[0];'
  );

const tmpPath = path.join(root, 'src/generator/_dbg_patched.cjs');
fs.writeFileSync(tmpPath, patched);
const m = require(tmpPath);
m.generateWrapped('user-001');
m.generateWrapped('user-002');
fs.unlinkSync(tmpPath);
