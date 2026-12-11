const test = require('node:test');
const assert = require('node:assert/strict');
const levels = require('../zip-levels.js');

test('each original puzzle has a valid route covering every playable tile', () => {
  for (const [mode, puzzles] of Object.entries(levels)) {
    assert.equal(puzzles.length, 3, `${mode} should offer three levels`);
    for (const puzzle of puzzles) {
      const { size, walls, route, checkpoints } = puzzle;
      const open = Array.from({ length: size * size }, (_, n) => n).filter(n => !walls.includes(n));
      assert.equal(new Set(route).size, route.length, `${puzzle.name}: route has no repeats`);
      assert.deepEqual([...route].sort((a,b)=>a-b), open, `${puzzle.name}: route covers each open tile exactly once`);
      for (let i = 1; i < route.length; i++) {
        const [r1,c1]=[Math.floor(route[i-1]/size),route[i-1]%size];
        const [r2,c2]=[Math.floor(route[i]/size),route[i]%size];
        assert.equal(Math.abs(r1-r2)+Math.abs(c1-c2),1,`${puzzle.name}: route step ${i} is adjacent`);
      }
      assert.equal(new Set(checkpoints).size, checkpoints.length, `${puzzle.name}: checkpoints are unique`);
      assert.deepEqual(checkpoints.map(c=>route.indexOf(c)), [...checkpoints].map(c=>route.indexOf(c)).sort((a,b)=>a-b), `${puzzle.name}: checkpoints occur in numbered order`);
    }
  }
});
