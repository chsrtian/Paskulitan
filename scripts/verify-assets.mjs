import {readdirSync,readFileSync} from 'node:fs'
import assert from 'node:assert/strict'
import {Buffer} from 'node:buffer'

const read=file=>readFileSync(file,'utf8')
const references=read('src/services/feedback.ts')+read('src/services/audio.ts')
const provenance=read('assets/ATTRIBUTION.md')
const clips=readdirSync('assets/sounds').filter(f=>f.endsWith('.wav'))
const built=new Set()
for(const clip of clips){
 const bytes=readFileSync('assets/sounds/'+clip)
 assert.equal(bytes.toString('ascii',0,4),'RIFF')
 assert.equal(bytes.readUInt32LE(4),bytes.length-8)
 assert.equal(bytes.toString('ascii',8,12),'WAVE')
 assert.equal(bytes.readUInt16LE(20),1)
 assert.equal(bytes.readUInt16LE(34),16)
 const start=bytes.indexOf(Buffer.from('data'))+8
 assert.equal(bytes.length-start,bytes.readUInt32LE(start-4))
 let peak=0
 for(let offset=start;offset<bytes.length;offset+=2)peak=Math.max(peak,Math.abs(bytes.readInt16LE(offset)))
 assert(peak<32767&&peak>1000,clip+' peak '+peak)
 assert(references.includes('sounds/'+clip),clip+' is not linked')
 assert(provenance.includes(clip.split('.')[0]),clip+' attribution missing')
 built.add(clip)
}
for(const ref of references.matchAll(/sounds\/([\w-]+\.wav)/g))assert(built.has(ref[1]),ref[1])
console.log(clips.length+' local PCM assets present, referenced, credited, audible sample peaks below clipping')
