(function(root){
  const levels = {
    trail: [
      { name:"First Steps", size:4, walls:[], route:[0,1,2,3,7,6,5,4,8,9,10,11,15,14,13,12], checkpoints:[3,8,12] },
      { name:"Long Turn", size:4, walls:[], route:[12,8,4,0,1,5,9,13,14,10,6,2,3,7,11,15], checkpoints:[4,9,14] },
      { name:"Switchback", size:4, walls:[], route:[3,2,1,0,4,5,6,7,11,10,9,8,12,13,14,15], checkpoints:[5,10,13] }
    ],
    maze: [
      { name:"Corner Cut", size:4, walls:[1,10], route:[0,4,8,12,13,9,5,6,2,3,7,11,15,14], checkpoints:[8,5,11] },
      { name:"Twin Blocks", size:4, walls:[5,6], route:[0,4,8,12,13,9,10,14,15,11,7,3,2,1], checkpoints:[12,10,3] },
      { name:"Side Passage", size:4, walls:[2,9], route:[0,1,5,4,8,12,13,14,15,11,10,6,7,3], checkpoints:[4,14,6] }
    ]
  };
  if (typeof module !== "undefined" && module.exports) module.exports=levels;
  else root.ZIP_LEVELS=levels;
})(typeof globalThis !== "undefined" ? globalThis : this);
