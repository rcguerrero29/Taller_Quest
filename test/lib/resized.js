/* A RESIZE MADE ON PURPOSE, GIVEN TO THE ENGINE BEFORE IT — for the checks that hold this engine's frames to an older one's, point by
   point (test/lib/bike-3d.js, bike-boot.js, diagonal.js, structures-3d.js). A step that means to change a few sizes would turn every
   frame that shows them red, and letting those frames off would stop holding everything else in them. So the older engine is drawn
   with the new sizes in place of its own, and the frames are still held to the pixel.
   Each row is the older engine's own text and this engine's, every one written out here: a size changed and not named here is still
   red. A row's old text stands once in an engine from before the step and nowhere in one from after it, so once the step is in the
   base a row does nothing by itself. All of a step's rows for a file are there, or none: some of them is a base this file does not
   know, handed back as it is, and its frames say so.
     mq-v398 · everybody's shorter neck took 3.7% off a person, and the same off every animal and the hummingbird, so each still
               stands at its height beside one (test/engine.smoke.js asks those heights, "an animal's height"). */
'use strict';
const ROWS = Object.freeze({ 'mq-v398': {
  'engine.js': [['ANIMALCARDCM=Object.freeze({beagle:49.0,lab:53.5,chi:34.3,aussie:53.3,gato:43.3})', 'ANIMALCARDCM=Object.freeze({beagle:50.9,lab:55.6,chi:35.6,aussie:55.4,gato:45.0})'],
    ['BIRDLONGAT=Object.freeze({colibri:73.8})', 'BIRDLONGAT=Object.freeze({colibri:76.0})']],
  'engine3d.js': [['size:1.144,length:0.85', 'size:1.101,length:0.85'], ['size:1.443,length:0.87', 'size:1.389,length:0.87'], ['size:0.613,length:1,', 'size:0.59,length:1,'],
    ['size:1.299,length:0.87', 'size:1.251,length:0.87'], ['size:0.667,length:0.8', 'size:0.642,length:0.8'],
    /* and two small things of his kept as big as they were, or they stop showing on him from afar: the freckles across the beagle's back, and the note over a dog that howls */
    ['g.ellipse(u*w,v*h,w*0.013,h*0.018,a,0,7)', 'g.ellipse(u*w,v*h,w*0.0145,h*0.02,a,0,7)'], ['sp.scale.setScalar(r*1.5*(b.fore', 'sp.scale.setScalar(r*1.65*(b.fore']] } });
/* `src`, the older engine's `file` ("engine.js" or "engine3d.js"), with every step's sizes in it that `now`, this tree's own, has */
function resized(file, src, now) {
  const once = (s, t) => s.split(t).length === 2;
  return Object.keys(ROWS).reduce((s, v) => { const rows = ROWS[v][file.replace(/^.*\//, '')] || [];
    return rows.length && rows.every(([a, b]) => once(s, a) && !s.includes(b) && once(now, b)) ? rows.reduce((t, [a, b]) => t.replace(a, () => b), s) : s; }, src);
}
/* THE OTHER WAY ROUND, for what cannot be given to the older engine: a shape it does not know. Everybody's neck starts shorter and thicker since
   mq-v398 (NECKSTART); an engine from before it draws only the neck of then, which this one draws at a length of 1 and no thickening. So
   beside an engine that has no NECKSTART this engine's own file is drawn with everybody started there, and held to the pixel. `was` is the
   older engine's engine.js; the row is this engine's own text, so a start changed again and not written here is red */
const START = Object.freeze(['const NECKSTART=Object.freeze({neckl:0.3,neckf:0.7});', 'const NECKSTART=Object.freeze({neckl:1,neckf:0});']);
function asBefore(now, was) { return was.includes('NECKSTART') || now.split(START[0]).length !== 2 ? now : now.replace(START[0], () => START[1]); }
module.exports = { resized, asBefore, ROWS };
